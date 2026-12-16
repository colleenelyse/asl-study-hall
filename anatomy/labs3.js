/* 2026-12-15 activities from Colleen's anatomy-unified-18 package (ChatGPT, Dec 14), checked, reworded in class words, and fitted to this site:
     layers         Layer Explorer (u1 regions): six matching body pictures, skin to muscle to bone, front and back, then "What's underneath?"
     cases-<sec>    Case Files: short stories with 3 or 4 questions, on the topic page each one belongs to
   Left out of the package on purpose: see the 2026-12-15 entry in FIX-CHECKLIST.html. */
(function () {
  var AN = window.AN = window.AN || {};
  var L = AN.labs = AN.labs || {};
  function $(h, s) { return h.querySelector(s); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function plain(s) { return s.replace(/<[^>]+>/g, '').replace(/[✅❌📝]/g, ''); }

  /* ---------- Layer Explorer ----------
     [id, view, place, skin name, muscle, bone, skin spot, muscle spot, bone spot, how they connect, names not to offer as wrong answers]; spots are percents of one body panel. */
  var REG = [
    ["fs", "f", "shoulder", "shoulder", "deltoid", "humerus (its head)", [31, 22], [29.5, 23.5], [28.6, 20.7], "The deltoid wraps over the shoulder joint and attaches lower down on the humerus. It lifts the arm out to the side.", ["scapula", "latissimus dorsi", "humerus"]],
    ["fc", "f", "chest", "thoracic region", "pectoralis major", "ribs", [41, 24.5], [41, 24.6], [35.8, 25.4], "The pectoralis major lies over the rib cage. The rib cage protects the heart and lungs.", ["vertebral column", "scapula"]],
    ["fa", "f", "front of the upper arm", "brachial region", "biceps brachii", "humerus", [28, 29.6], [28.2, 29.1], [25.5, 27.9], "The biceps brachii runs in front of the humerus and crosses the elbow, so it bends the elbow.", ["triceps brachii", "deltoid", "humerus (its head)"]],
    ["ff", "f", "forearm", "antebrachial region", "forearm flexors", "radius", [20, 36.6], [23.6, 36.9], [17.9, 37.4], "The forearm flexors bend the wrist and fingers. The radius (thumb side) and ulna (little-finger side) are the bones underneath.", []],
    ["ft", "f", "front of the thigh", "femoral region", "quadriceps", "femur", [40.3, 54.8], [40, 54.2], [36.8, 55.1], "The quadriceps cover the front of the femur. They pull on the patella to straighten the knee.", ["hamstrings", "quadriceps tendon"]],
    ["fk", "f", "front of the knee", "patellar region", "quadriceps tendon", "patella", [40, 63.5], [39, 60.9], [37.4, 64.1], "The patella sits inside the tendon of the quadriceps, so it is a sesamoid bone.", ["quadriceps", "hamstrings", "femur", "tibia"]],
    ["fl", "f", "shin", "front of the lower leg", "tibialis anterior", "tibia", [35.8, 73.4], [34.8, 73.5], [36.7, 74.4], "The tibialis anterior lies beside the tibia. It pulls the toes up toward the shin (dorsiflexion).", ["gastrocnemius", "calcaneal tendon"]],
    ["bs", "b", "back of the shoulder", "shoulder", "deltoid", "scapula", [31.5, 21], [29.4, 22.3], [36.7, 22.6], "The deltoid starts partly on the scapula and the clavicle, and it attaches to the humerus.", ["humerus", "humerus (its head)", "trapezius"]],
    ["bu", "b", "upper back", "dorsal region", "trapezius", "vertebral column", [47, 20], [46.5, 19.7], [50.2, 22.3], "The trapezius runs from the skull and the vertebral column out to the shoulder.", ["deltoid", "latissimus dorsi", "scapula", "ribs"]],
    ["ba", "b", "back of the upper arm", "brachial region", "triceps brachii", "humerus", [27.4, 29], [26.5, 29.3], [25.5, 27.8], "The triceps brachii runs behind the humerus. It straightens the elbow, the opposite of the biceps brachii.", ["biceps brachii", "deltoid", "humerus (its head)"]],
    ["bm", "b", "middle of the back", "dorsal region", "latissimus dorsi", "ribs", [39, 31], [40.2, 30.4], [40, 29.6], "The latissimus dorsi spreads across the back and attaches to the humerus, so it pulls the arm down and in. Part of it lies over the lower ribs.", ["trapezius", "vertebral column", "scapula"]],
    ["bh", "b", "buttock", "buttock", "gluteus maximus", "hip bone", [40, 45], [40.1, 44.6], [39.8, 42], "The gluteus maximus starts on the back of the pelvis. It extends the hip, as in standing up or climbing stairs.", ["femur", "vertebral column"]],
    ["bt", "b", "back of the thigh", "femoral region", "hamstrings", "femur", [40, 54.4], [39.9, 55.1], [38.7, 54.6], "The hamstrings run behind the femur. They bend the knee, the opposite of the quadriceps.", ["quadriceps", "quadriceps tendon"]],
    ["bc", "b", "calf", "sural region", "gastrocnemius", "tibia", [37.5, 73], [37.8, 73.2], [38.5, 74.2], "The gastrocnemius is the big calf muscle behind the tibia and fibula. It points the toes (plantar flexion).", ["tibialis anterior", "calcaneal tendon"]],
    ["bk", "b", "heel", "calcaneal region", "calcaneal tendon", "calcaneus", [35.5, 89.4], [36.6, 85.7], [37.3, 90.3], "The calcaneal (Achilles) tendon joins the calf muscles to the calcaneus, so the calf can lift the heel.", ["gastrocnemius", "tibia"]]
  ];
  var LAY = ['Skin', 'Muscles', 'Bones'], IMG = { f: 'img/c/layers-front.jpg', b: 'img/c/layers-back.jpg' };
  function body(view) {
    var s = '<svg class="labsvg lyr" viewBox="0 20 512 935" role="group" aria-label="' + (view === 'f' ? 'Front' : 'Back') + ' of the body. Tap a dot to pick a place.">';
    for (var i = 0; i < 3; i++) s += '<svg class="ly" x="0" y="0" width="512" height="1024" viewBox="' + (i * 512) + ' 0 512 1024"><image href="' + IMG[view] + '" width="1536" height="1024"/></svg>';
    return s + '<g class="lydots"></g></svg>';
  }
  function fade(host, v) {       // 0 = skin, 100 = muscle, 200 = bone; each deeper picture covers the one before it
    var ls = host.querySelectorAll('.ly');
    ls[1].style.opacity = Math.min(1, v / 100); ls[2].style.opacity = Math.max(0, (v - 100) / 100);
  }
  function at(r, lay) { var p = r[6 + lay]; return [p[0] * 5.12, p[1] * 10.24]; }
  L.layers = {
    name: 'Layer Explorer', emoji: '🧅', sec: 'regions', sub: 'Slide from skin to muscle to bone, front and back',
    lead: 'Slide from <b>skin</b> to <b>muscles</b> to <b>bones</b>. Tap a dot to see what is in that place in all three layers. When you are ready, try <b>What\'s underneath?</b>',
    run: function (host, k) {
      var view = 'f', v = 0, sel = null;
      host.innerHTML = '<div class="labrow"><div class="labmain"><div class="labctl lybtns"><button type="button" class="btn sm" data-v="f">Front</button><button type="button" class="btn sm" data-v="b">Back</button></div><div id="lyb"></div></div>' +
        '<div class="actside"><div class="labctl lybtns">' + LAY.map(function (n, i) { return '<button type="button" class="btn sm" data-l="' + i + '">' + n + '</button>'; }).join('') + '</div>' +
        '<label class="small" for="lyr">Slide through the layers</label><input type="range" id="lyr" min="0" max="200" step="5" value="0"><div id="lyi" aria-live="polite"></div><div class="labctl"><button type="button" class="btn primary" id="lyq">🎯 What\'s underneath?</button></div></div></div>';
      function lay() { return Math.round(v / 100); }
      function dots() {
        var n = lay();
        $(host, '.lydots').innerHTML = REG.filter(function (r) { return r[1] === view; }).map(function (r) {
          var p = at(r, n), on = sel === r;
          return '<g class="lydot" data-r="' + r[0] + '" tabindex="0" role="button" aria-pressed="' + on + '" aria-label="' + k.esc(cap(r[2]) + ': ' + r[3 + n]) + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="24" fill="transparent"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (on ? 13 : 9) + '" fill="' + (on ? '#f5c537' : '#5ec8ff') + '" stroke="#0b0d1c" stroke-width="3"/></g>';
        }).join('');
        host.querySelectorAll('.lydot').forEach(function (g) {
          function go() { sel = REG.filter(function (r) { return r[0] === g.getAttribute('data-r'); })[0]; dots(); info(); var f = $(host, '.lydot[data-r="' + sel[0] + '"]'); if (f) f.focus(); }
          g.onclick = go; g.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
        });
      }
      function info() {
        if (!sel) { $(host, '#lyi').innerHTML = '<p class="small">Tap any dot on the body.</p>'; return; }
        var n = lay(), t = cap(sel[2]) + '. Skin: ' + sel[3] + '. Muscle or tendon: ' + sel[4] + '. Bone: ' + sel[5] + '. ' + sel[9];
        $(host, '#lyi').innerHTML = '<div class="infobox"><b>' + k.esc(cap(sel[2])) + '</b><table class="ntab lytab">' + [0, 1, 2].map(function (i) { return '<tr' + (i === n ? ' class="on"' : '') + '><td>' + ['Skin', 'Muscle or tendon', 'Bone'][i] + '</td><td>' + k.esc(sel[3 + i]) + '</td></tr>'; }).join('') + '</table><p>' + sel[9] + ' ' + k.say(t) + '</p></div>';
      }
      function set(nv) { v = nv; fade(host, v); $(host, '#lyr').value = v; $(host, '#lyr').setAttribute('aria-valuetext', LAY[lay()]); host.querySelectorAll('[data-l]').forEach(function (b) { b.classList.toggle('lyon', +b.getAttribute('data-l') === lay()); b.setAttribute('aria-pressed', +b.getAttribute('data-l') === lay()); }); dots(); info(); }
      function flip(nv) { view = nv; sel = null; $(host, '#lyb').innerHTML = body(view); host.querySelectorAll('[data-v]').forEach(function (b) { b.classList.toggle('lyon', b.getAttribute('data-v') === view); b.setAttribute('aria-pressed', b.getAttribute('data-v') === view); }); set(v); }
      host.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { flip(b.getAttribute('data-v')); }; });
      host.querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { set(+b.getAttribute('data-l') * 100); }; });
      $(host, '#lyr').oninput = function () { set(+this.value); };
      $(host, '#lyq').onclick = function () { under(host, k); };
      flip('f');
    }
  };
  function under(host, k) {
    var pool = []; REG.forEach(function (r) { pool.push([r, 1], [r, 2]); });
    var qs = shuffle(pool).slice(0, 10), i = 0, right = 0;
    function show() {
      if (i >= qs.length) {
        host.innerHTML = '<p class="dtq"><b>' + right + ' of ' + qs.length + ' right.</b></p><div class="labctl"><button type="button" class="btn primary" id="again">↻ 10 more</button><button type="button" class="btn" id="lyback">Back to the layers</button></div>';
        $(host, '#again').onclick = function () { under(host, k); }; $(host, '#lyback').onclick = function () { L.layers.run(host, k); }; $(host, '#again').focus(); return;
      }
      var r = qs[i][0], n = qs[i][1], ans = r[3 + n], seen = {}, p = at(r, 0);
      var others = shuffle(REG.map(function (x) { return x[3 + n]; }).filter(function (x) { if (x === ans || r[10].indexOf(x) >= 0 || seen[x]) return false; seen[x] = 1; return true; })).slice(0, 3);
      if (ans.indexOf('humerus') === 0) others = others.filter(function (x) { return x.indexOf('humerus') < 0; });
      host.innerHTML = '<div class="labrow"><div class="labmain" id="lyb">' + body(r[1]) + '</div><div class="actside"><div class="small">Question ' + (i + 1) + ' of ' + qs.length + '</div><p class="dtq">' + (n === 1 ? 'Which <b>muscle or tendon</b>' : 'Which <b>bone</b>') + ' is under the skin here, at the <b>' + k.esc(r[2]) + '</b>?</p><div class="choices" id="lyc">' +
        shuffle(others.concat([ans])).map(function (c) { return '<button type="button" class="choice" data-c="' + k.esc(c) + '">' + k.esc(cap(c)) + '</button>'; }).join('') + '</div><div class="labstep" id="lym" aria-live="polite"></div><div class="labctl" id="lyx"></div></div></div>';
      fade(host, 0);
      function dot(q) { $(host, '.lydots').innerHTML = '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="13" fill="#f5c537" stroke="#0b0d1c" stroke-width="3"/>'; }
      dot(p);
      host.querySelectorAll('#lyc .choice').forEach(function (b) {
        b.onclick = function () {
          var c = b.getAttribute('data-c'), ok = c === ans; if (ok) right++;
          host.querySelectorAll('#lyc .choice').forEach(function (x) { x.disabled = true; x.classList.add(x.getAttribute('data-c') === ans ? 'right' : x === b ? 'wrong' : 'dim'); });
          fade(host, n * 100); dot(at(r, n));
          var w = ''; if (!ok) { var o = REG.filter(function (x) { return x[3 + n] === c; })[0]; w = 'The ' + c + ' ' + (/s$/.test(c) && !/(biceps|triceps|trapezius|maximus|radius|humerus|gastrocnemius|calcaneus)/.test(c) ? 'are' : 'is') + ' at the ' + o[2] + '. '; }
          var m = (ok ? '✅ Yes: ' : '❌ ' + w + 'Here it is ') + 'the <b>' + k.esc(ans) + '</b>. ' + r[9];
          $(host, '#lym').innerHTML = m + ' ' + k.say(plain(m));
          $(host, '#lyx').innerHTML = '<button type="button" class="btn primary" id="lyn">' + (i + 1 < qs.length ? 'Next ▶' : 'See my score ▶') + '</button>';
          $(host, '#lyn').onclick = function () { i++; show(); }; $(host, '#lyn').focus();
        };
      });
    }
    show();
  }

  /* ---------- Case Files ----------
     section: [[title, story, clues, [[question, choices, index of the right choice, why, new evidence (optional)]]]] */
  var CASES = {
    levels: [["From tiny to whole", "A lab places cardiac muscle cells, cardiac muscle tissue, a whole heart, and a cardiovascular system in separate trays.", ["Each cell has its own membrane.", "Similar cells work together in tissue.", "The complete heart contains several tissue types."], [["What level is one cardiac muscle cell?", ["Cellular", "Tissue", "Organ", "Organ system"], 0, "A cell is the smallest living unit."], ["What level is the complete heart?", ["Organ", "Cellular", "Tissue", "Organism"], 0, "An organ is made of two or more tissues that work together. The heart has several."], ["Which one is at the organ system level?", ["Heart and blood vessels working together", "One heart muscle cell", "A sheet of muscle cells alone", "One molecule of water"], 0, "An organ system is a group of organs that work together."]]]],
    orient: [["The stack of scan slices", "A student compares two scan pictures from a class lab.", ["Slice A separates the body into upper and lower regions.", "Slice B separates the body into anterior and posterior regions.", "The left wrist is farther from the shoulder than the left elbow."], [["Which plane made slice A?", ["Transverse", "Frontal", "Sagittal", "Oblique"], 0, "A transverse section separates top from bottom."], ["Which plane made slice B?", ["Frontal", "Transverse", "Midsagittal", "Oblique"], 0, "A frontal (coronal) section separates front from back."], ["The wrist is ______ to the elbow.", ["Distal", "Proximal", "Medial", "Superior"], 0, "Distal means farther from where the limb attaches to the body."]]], ["The movement report", "A student describes a partner standing in anatomical position.", ["The thumbs point away from the body midline.", "The sternum lies in front of the heart.", "A line through the center of the body separates equal left and right halves."], [["In anatomical position, the thumbs are ______ to the little fingers.", ["Lateral", "Medial", "Posterior", "Inferior"], 0, "With palms forward, the thumbs are farther from the midline than the little fingers."], ["The sternum is ______ to the heart.", ["Anterior", "Posterior", "Distal", "Inferior"], 0, "Anterior means toward the front of the body."], ["Which plane makes equal left and right halves?", ["Midsagittal", "Frontal", "Transverse", "Oblique"], 0, "The midsagittal plane runs exactly through the midline."]]]],
    cavity: [["A tour through the torso", "A lab partner is matching organs to the cavities that hold them.", ["The heart lies between the lungs in the thorax.", "The lungs are within the thoracic cavity.", "The spinal cord lies within the vertebral canal."], [["The vertebral cavity is part of which larger cavity?", ["Dorsal cavity", "Ventral cavity", "Thoracic cavity", "Abdominopelvic cavity"], 0, "The cranial and vertebral cavities together make up the dorsal cavity."], ["Which cavity holds the lungs?", ["Thoracic cavity", "Cranial cavity", "Pelvic cavity", "Vertebral cavity"], 0, "The lungs are in the thoracic cavity, and each one is wrapped in pleura."], ["Why is the spinal cord inside a bony canal?", ["The bone protects it", "It makes blood cells for the cord", "It pumps fluid to the lungs", "It makes stomach acid"], 0, "The vertebrae wrap around the spinal cord and protect it."]]], ["Two slippery surfaces", "A model lung has a double membrane around it, with a thin film of fluid between the two layers.", ["One layer touches the lung.", "The other lines the chest wall.", "The layers slide past each other as the lung expands."], [["Which membrane covers the lung surface?", ["Visceral pleura", "Parietal pleura", "Visceral pericardium", "Parietal pericardium"], 0, "Visceral means organ: the visceral pleura covers the lung itself."], ["Which membrane lines the chest wall?", ["Parietal pleura", "Visceral pleura", "Visceral pericardium", "Parietal pericardium"], 0, "Parietal means wall: the parietal pleura lines the wall of the chest."], ["What does the thin fluid between the layers do?", ["Reduces friction", "Holds the lungs still", "Carries oxygen to the blood", "Makes the layers stick for good"], 0, "Serous fluid lets the two layers slide past each other with less rubbing."]]]],
    homeo: [["After gym class", "After gym class, a student's body temperature is above normal.", ["Sensors in the skin send a message to the brain.", "The sweat glands make more sweat.", "As the sweat evaporates, body temperature drops back toward normal."], [["What is this an example of?", ["Negative feedback", "Positive feedback"], 0, "The response works against the change, so it is negative feedback."], ["Which part is the effector?", ["Sweat glands", "Temperature sensors", "Control center", "Bone marrow"], 0, "The sensors notice the change, the control center decides, and the effector (the sweat glands) does the work."], ["As body temperature gets back to normal, what happens to the sweating?", ["It slows down", "It keeps getting stronger", "The sensors shut off for good", "It switches to positive feedback"], 0, "In negative feedback, the response fades as the body gets back to normal."]]], ["Hot room, cold room", "A healthy person walks from a hot room into a cold one.", [], [["Which part of the brain is the control center for temperature?", ["Hypothalamus", "Cerebellum", "Pituitary gland"], 0, "The hypothalamus gets the message from the sensors and sends out a response.", "Hot room: Body temperature starts to rise, and sensors notice."], ["How can sweat cool the body?", ["Evaporation carries heat away", "Sweat makes ATP", "Sweat stops all blood flow"], 0, "Water needs heat to evaporate, and it takes that heat from the skin.", "The response: Sweat is released onto the skin."], ["What does this do?", ["Keeps heat inside the body", "Makes you sweat more", "Stops all blood flow"], 0, "When blood vessels in the skin narrow, less warm blood reaches the surface, so less heat is lost.", "Cold room: The blood vessels in the skin get narrower."], ["What kind of feedback is this?", ["Negative feedback", "Positive feedback", "No feedback"], 0, "The responses work against the change.", "The result: Body temperature moves back toward normal."]]]],
    skinfunc: [["The scraped sample", "A skin model is scraped, but only on its outermost layer.", ["Some surface cells are gone.", "There is no bleeding, because the deeper layer with the blood vessels is fine."], [["Which layer is damaged?", ["Epidermis", "Dermis", "Hypodermis", "Periosteum"], 0, "The epidermis is the outer layer of epithelial tissue. The dermis is the connective tissue under it."], ["Which layer has the blood vessels?", ["Dermis", "Epidermis", "Hair shaft", "Nail plate"], 0, "The dermis has blood vessels. The epidermis has none of its own."], ["What does skin lose when the outer layer is damaged?", ["Its barrier against germs and water loss", "Its mineral storage", "Its muscle control", "Its red blood cells"], 0, "The epidermis keeps germs out and water in."]]], ["The pressure-pad model", "A model has a tough outer layer, a strong middle layer, and a fatty layer underneath.", ["The middle layer has collagen and blood vessels.", "The deepest layer helps cushion the model."], [["What is the fatty layer under the skin called?", ["Hypodermis", "Epidermis", "Stratum corneum", "Papillary dermis"], 0, "The hypodermis is below the dermis and is mostly adipose (fat) tissue."], ["Which layer has the collagen that makes skin strong?", ["Dermis", "Epidermis", "Hypodermis", "Hair shaft"], 0, "The dermis is connective tissue full of collagen fibers, so skin does not tear easily."], ["What does the fatty layer do for the body?", ["Cushioning and insulation", "Making keratin", "Making sweat", "Sensing light touch"], 0, "Fat cushions what is under it, holds in heat, and stores energy."]]]],
    hairnail: [["The cold hallway", "A student walks into a cold hallway, and the hairs on their arms stand up.", ["Tiny muscles attached to the hair follicles shorten.", "Glands beside the follicles release oil."], [["Which tiny muscle pulls the hair up?", ["Arrector pili", "Biceps brachii", "Frontalis", "Platysma"], 0, "The arrector pili pull on the follicles, which makes goosebumps."], ["Which gland releases the oil (sebum)?", ["Sebaceous gland", "Eccrine sweat gland", "Apocrine sweat gland", "Mammary gland"], 0, "Sebaceous glands release sebum, usually into a hair follicle."], ["Why does this happen without the student choosing it?", ["The arrector pili is involuntary smooth muscle", "Hair contracts by itself", "Sebum pushes the hair up", "The epidermis pulls the hair up"], 0, "You do not control smooth muscle on purpose. The hair itself is dead and cannot move on its own."]]], ["The drying towel", "Two damp towels stand in for sweaty skin. One dries in front of a fan, and the other stays wet.", ["Water evaporates faster from the towel by the fan.", "That towel also gets cooler.", "Skin makes its own water: sweat."], [["Which glands make the watery sweat that cools the body?", ["Eccrine sweat glands", "Sebaceous glands", "Apocrine sweat glands", "Mammary glands"], 0, "Eccrine glands send watery sweat straight to the surface of the skin."], ["You get hot, so you sweat and cool down. What kind of feedback is that?", ["Negative feedback", "Positive feedback"], 0, "Cooling works against the rise in temperature."], ["Why does sweat cool you when it evaporates?", ["Evaporating water carries heat away", "Sweat freezes on the skin", "Sweat stops blood flow", "Sebum gives off cold"], 0, "Water needs heat to turn into vapor, and it takes that heat from your skin."]]]],
    burncancer: [["Two burns, one body map", "Use what you know about skin layers and the rule of nines.", [], [["What kind of burn is this?", ["First degree", "Second degree", "Third degree"], 0, "First-degree burns damage only the epidermis.", "Burn A: The skin is red with no blisters. Only the epidermis is damaged."], ["What kind of burn is this?", ["Second degree", "First degree", "Third degree"], 0, "Second-degree burns reach into the dermis and often blister.", "Burn B: There are blisters, and the damage reaches into the dermis."], ["Use the rule of nines. What percent of the body is burned?", ["27%", "18%", "36%"], 0, "Front of the torso = 18%, and the whole arm = 9%. 18% + 9% = 27%.", "Body map: Second-degree burns cover the whole front of the torso and the whole left arm."], ["What job can the skin no longer do there?", ["Limiting water loss and blocking germs", "Producing movement", "Filtering blood"], 0, "Healthy skin is a barrier that keeps water in and germs out. That is why large burns are so dangerous.", "The danger: A large area of skin is gone."]]], ["Checking three spots", "Use the ABCDE signs. They tell you when to see a doctor; they do not prove that a spot is or is not melanoma.", [], [["Which ABCDE sign is this?", ["Asymmetry", "Diameter", "Evolving"], 0, "Asymmetry means one half differs from the other.", "Spot 1: The two halves have different shapes."], ["Which ABCDE sign is this?", ["Border", "Color", "Diameter"], 0, "Ragged or blurry borders are a warning sign.", "Spot 2: The edges are ragged and blurry."], ["Which ABCDE sign is this?", ["Evolving", "Asymmetry", "Border"], 0, "E means evolving: the spot changes in size, shape, or color over time.", "Spot 3: It has changed in size and color over the last few months."], ["Which statement is true?", ["Small size does not rule out melanoma", "All spots under 6 mm are harmless", "ABCDE proves a diagnosis"], 0, "Melanomas can be smaller than 6 mm. A spot that is changing should be checked by a doctor.", "Spot 3 again: It is smaller than 6 mm."]]]],
    skelmap: [["Sorting the skeleton", "The lab has one model of the head and trunk, and a box of loose limb bones.", ["The skull, vertebral column, and rib cage are on the model.", "The humerus, radius, ulna, clavicle, and scapula are in the box."], [["Which part of the skeleton is the model?", ["Axial skeleton", "Appendicular skeleton"], 0, "The axial skeleton runs down the middle of the body: skull, vertebral column, and bony thorax."], ["Which part of the skeleton is in the box?", ["Appendicular skeleton", "Axial skeleton"], 0, "The appendicular skeleton is the limbs and the girdles that attach them."], ["What is one main job of the rib cage?", ["Protecting the heart and lungs", "Making skin pigment", "Pumping blood", "Making sweat"], 0, "The ribs and sternum make a cage around the heart and lungs."]]]],
    bonestruct: [["The lightweight support", "A long bone is cut open. The shaft is a thick tube of compact bone with a hollow middle.", ["The shaft holds weight.", "A cavity runs along the shaft.", "Spongy bone occurs near the ends."], [["What is the long shaft called?", ["Diaphysis", "Epiphysis", "Periosteum", "Articular cartilage"], 0, "The diaphysis is the shaft of a long bone."], ["What is the hollow space in the shaft called?", ["Medullary cavity", "Central canal", "Epiphysis", "Cranial cavity"], 0, "The medullary cavity is the hollow space in the shaft. It holds marrow."], ["Why is a hollow tube of compact bone a good design?", ["It is strong without being heavy", "It keeps all blood out", "It has no living cells", "It makes the bone bend easily"], 0, "The tube holds weight, but it is much lighter than a solid bone."]]], ["The display cabinet", "Four bones are on display: a femur, a patella, a flat plate from the skull, and a vertebra.", ["The femur is long, with a shaft and two ends.", "The patella sits inside a tendon.", "The skull plate is wide, thin, and curved.", "The vertebra has an odd shape."], [["What shape of bone is the femur?", ["Long bone", "Flat bone", "Irregular bone", "Sesamoid bone"], 0, "A long bone is longer than it is wide, with a shaft and two ends."], ["What shape of bone is the patella?", ["Sesamoid bone", "Flat bone", "Long bone", "Irregular bone"], 0, "The patella grows inside a tendon, so it is a sesamoid bone. 📝 Your class slides also list it with the short bones. If a test has no \"sesamoid\" choice, pick short bone."], ["Why does a thin, curved plate suit the skull?", ["It helps protect the brain", "It lets the skull contract", "It makes skin oil", "It helps the skull bend"], 0, "Flat bones wrap around the brain and protect it."]]]],
    boneosteon: [["The microscope rings", "A class looks at a slice of compact bone under a microscope.", ["Rings circle around small central canals.", "Tiny spaces between the rings hold bone cells."], [["What is one set of rings and its canal called?", ["Osteon", "Sarcomere", "Trabecula", "Medullary cavity"], 0, "An osteon is the building unit of compact bone."], ["What are the tiny spaces that hold the bone cells called?", ["Lacunae", "Canaliculi", "Central canals", "Lamellae"], 0, "Lacunae are the tiny spaces that hold osteocytes. Canaliculi are the little canals that connect them."], ["Why does compact bone need central canals?", ["They carry blood vessels and nerves", "They shorten like sarcomeres", "They make sebum", "They cover the joint with cartilage"], 0, "Bone is living tissue, so it needs blood and nerves running through it."]]]],
    bonebreak: [["The model-bone break", "A teacher hands you a model of a broken long bone.", ["The break goes straight across the shaft.", "The skin over it is not broken.", "In a living person, blood vessels would tear too."], [["What kind of fracture is this?", ["Transverse", "Oblique", "Spiral", "Comminuted"], 0, "A transverse fracture goes straight across, at a right angle to the bone."], ["The skin is not broken. Is this fracture open or closed?", ["Closed", "Open"], 0, "In a closed (simple) fracture, the bone does not break through the skin."], ["What forms first when blood clots at the break?", ["Hematoma", "Bony callus", "Fibrocartilage callus", "Remodeled bone"], 0, "The order is hematoma, fibrocartilage callus, bony callus, and then remodeling."]]], ["Fracture Follow-Up", "The same broken bone is checked four times as it heals.", [], [["What is the clot called?", ["Fracture hematoma", "Bony callus", "Remodeling"], 0, "A hematoma is the clot that forms right after the break.", "First check: Blood vessels are torn, and a clot forms."], ["What is the bridge called?", ["Soft callus", "Articular cartilage", "Epiphyseal line"], 0, "The soft (fibrocartilage) callus holds the broken ends together for now.", "Second check: Fibers and cartilage bridge the gap."], ["Which cells build the new bone?", ["Osteoblasts", "Osteoclasts", "Melanocytes"], 0, "Osteoblasts build bone. Osteoclasts break it down.", "Third check: Hard, bony tissue replaces much of the soft callus."], ["What is happening?", ["Remodeling", "Hematoma formation", "Keratinization"], 0, "Remodeling reshapes the bone as osteoclasts remove extra bone and osteoblasts build where it is needed.", "Months later: The lump slowly goes back to a normal bone shape."]]]],
    major: [["Moving a textbook", "A student raises a textbook by bending the elbow.", ["The elbow angle gets smaller as the book goes up.", "The muscle on the front of the upper arm shortens, and the book moves."], [["What movement is the elbow making?", ["Elbow flexion", "Elbow extension", "Shoulder abduction", "Forearm pronation"], 0, "Flexion makes the angle at the joint smaller."], ["Which muscle is doing this?", ["Biceps brachii", "Triceps brachii", "Gastrocnemius", "Gluteus medius"], 0, "The biceps brachii is the prime mover. The brachialis and brachioradialis help."], ["The muscle shortens and the book moves. What kind of contraction is this?", ["Isotonic", "Isometric", "A single twitch", "Muscle tone"], 0, "Isotonic: tension rises and the muscle shortens, so something moves. If the student held the book still, it would be isometric."]]], ["The volleyball landing", "A volleyball player lands hard and wants to understand how the knee and elbow work.", [], [["What movement is this?", ["Extension", "Flexion", "Abduction"], 0, "Extension makes the angle at the joint bigger.", "Knee test: The player sits and straightens one knee."], ["What kind of bone is the patella?", ["Sesamoid bone", "Short bone", "Flat bone"], 0, "The patella grows inside a tendon, so it is a sesamoid bone. 📝 Your class slides also list the patella with the short bones. If a test has no \"sesamoid\" choice, pick short bone.", "Knee model: The patella sits inside the tendon of the quadriceps."], ["Which of these muscles bends the elbow?", ["Brachialis", "Triceps brachii", "Gluteus maximus"], 0, "The brachialis crosses the front of the elbow and flexes it. The triceps brachii extends it.", "Elbow model: The humerus, radius, and ulna meet at the elbow."], ["What is the difference?", ["Tendon connects muscle to bone; ligament connects bone to bone", "Both connect muscle to muscle", "Ligament connects muscle to bone"], 0, "Tendons let muscles pull on bones. Ligaments hold bones together at joints.", "Last question: The player mixes up tendons and ligaments."]]], ["Holding a position", "A student holds a light object still with the elbow bent.", ["The arm stays at the same angle.", "The muscles that bend the elbow are tense, but they do not change length.", "Later, the student straightens the elbow, and the angle gets bigger."], [["What kind of contraction is the steady hold?", ["Isometric", "Isotonic", "A single twitch", "Complete tetanus"], 0, "Isometric: tension rises, but the muscle does not change length, so nothing moves."], ["What movement is straightening the elbow?", ["Elbow extension", "Elbow flexion", "Hip abduction", "Forearm supination"], 0, "Extension makes the angle at the joint bigger."], ["Which muscle straightens (extends) the elbow?", ["Triceps brachii", "Biceps brachii", "Brachialis", "Gastrocnemius"], 0, "The triceps brachii extends the elbow. The biceps brachii and brachialis flex it."]]]],
    sarc: [["The changing stripe pattern", "A model shows the same sarcomere relaxed, and then contracted.", ["The Z discs move closer together.", "The thick and thin filaments stay the same length.", "The H zone and the I bands get narrower."], [["What is the piece from one Z disc to the next called?", ["Sarcomere", "Fascicle", "Triad", "Myofibril"], 0, "A sarcomere runs from one Z disc to the next."], ["Which filaments slide past each other?", ["Actin and myosin", "Collagen and keratin", "Troponin and calcium", "Z disc and M line"], 0, "Thin actin filaments slide past thick myosin filaments."], ["What happens to the A band when the sarcomere shortens?", ["It stays the same length", "It disappears", "It gets shorter", "It gets longer"], 0, "The A band is as long as the thick filaments, and the filaments never shorten. They only slide."]]]],
    slide: [["A careful hand movement", "A student traces a tiny shape with a pencil and later picks up a heavier object.", ["The nervous system can switch on different groups of fibers.", "Some motor neurons control only a few fibers.", "A heavier object needs more fibers pulling."], [["What is one motor neuron plus all the fibers it controls called?", ["Motor unit", "Sarcomere", "Fascicle", "Neuromuscular junction"], 0, "A motor unit is one motor neuron and every muscle fiber it controls."], ["Which kind of motor unit gives the finest control?", ["One neuron with only a few fibers", "One neuron with hundreds of fibers", "A neuron with no fibers", "One neuron for the whole muscle"], 0, "When one neuron controls only a few fibers, each signal adds a tiny bit of force, so movements can be precise."], ["How does the muscle make more force for the heavier object?", ["It recruits more motor units", "It grows new fibers on the spot", "It switches off the nerve", "Its actin gets shorter"], 0, "Recruitment: more motor units switch on, so more fibers pull together."]]], ["The blocked signal model", "A nerve signal reaches a muscle fiber, but the step that releases calcium is switched off.", ["The signal reaches the sarcolemma.", "Calcium never leaves the sarcoplasmic reticulum.", "The binding sites on actin stay covered."], [["Where is the calcium stored?", ["Sarcoplasmic reticulum", "Nucleus", "Mitochondria", "Sarcolemma"], 0, "The sarcoplasmic reticulum (SR) stores calcium and releases it when the signal arrives."], ["Normally, which protein does calcium attach to?", ["Troponin", "Myosin", "Actin", "Acetylcholine"], 0, "Calcium attaches to troponin, which pulls tropomyosin off the binding sites on actin."], ["Why can't the muscle contract in this model?", ["Myosin cannot reach the binding sites on actin", "The actin filaments are gone", "ACh was never released", "The muscle has no myosin"], 0, "Without calcium, tropomyosin keeps covering the binding sites on actin, so no crossbridges form."]]]],
    energy: [["Where the ATP comes from", "Compare three workouts. How does each one remake ATP?", [], [["Which one quickly gives its energy to ADP to remake ATP?", ["Creatine phosphate", "Keratin", "Lactic acid"], 0, "Creatine phosphate (CP) gives its energy to ADP to remake ATP. It is the fastest source, but it runs out quickly.", "Workout A: a short, all-out sprint. The stored ATP is gone almost at once."], ["Without enough oxygen, what does glucose end up as?", ["Lactic acid", "Creatine phosphate", "Myoglobin"], 0, "Glucose becomes pyruvic acid, then lactic acid. This anaerobic path is fast, but it makes only a little ATP.", "Workout B: hard exercise, and the muscle cannot get enough oxygen."], ["Where in the cell does aerobic respiration make most of its ATP?", ["Mitochondria", "Nucleus", "Sarcolemma"], 0, "Aerobic respiration happens in the mitochondria. It uses oxygen and makes the most ATP.", "Workout C: a long, easy jog with plenty of oxygen."], ["Which conclusion fits all three workouts?", ["The main energy source depends on how hard and how long you work", "Muscles only ever use one energy source", "Muscles do not need ATP to contract"], 0, "The sources overlap. How hard and how long you work decides which one does the most.", "Compare all three workouts."]]]]
  };
  Object.keys(CASES).forEach(function (sec) {
    var cs = CASES[sec], nq = cs.reduce(function (t, c) { return t + c[3].length; }, 0);
    L['cases-' + sec] = {
      name: cs.length > 1 ? 'Case Files' : 'Case File', emoji: '📁', sec: sec, sub: cs.map(function (c) { return c[0]; }).join(', ') + ': ' + nq + ' questions',
      lead: 'Read the case, study the clues, and answer each question. Every answer tells you why.',
      run: function (host, k) {
        var ci = 0, qi = 0, right = 0, total = 0;
        function show() {
          var c = cs[ci], q = c[3][qi], key = q[1][q[2]];
          host.innerHTML = '<div class="labrow"><div class="labmain"><div class="small">' + (cs.length > 1 ? 'Case ' + (ci + 1) + ' of ' + cs.length + ' · ' : '') + 'Question ' + (qi + 1) + ' of ' + c[3].length + '</div><h3>' + k.esc(c[0]) + '</h3><p>' + k.esc(c[1]) + '</p>' +
            (c[2].length ? '<ul class="bdclues">' + c[2].map(function (x) { return '<li>🔎 ' + k.esc(x) + '</li>'; }).join('') + '</ul>' : '') + (q[4] ? '<div class="infobox">' + k.esc(q[4]).replace(/^([^:]+:)/, '<b>$1</b>') + '</div>' : '') + '</div>' +
            '<div class="actside"><p class="dtq">' + k.esc(q[0]) + ' ' + k.say([c[1]].concat(c[2], [q[4] || '', q[0]]).join(' ')) + '</p><div class="choices" id="cfc">' + shuffle(q[1]).map(function (x) { return '<button type="button" class="choice" data-c="' + k.esc(x) + '">' + k.esc(x) + '</button>'; }).join('') + '</div><div class="labstep" id="cfm" aria-live="polite"></div><div class="labctl" id="cfx"></div></div></div>';
          host.querySelectorAll('#cfc .choice').forEach(function (b) {
            b.onclick = function () {
              var ok = b.getAttribute('data-c') === key; total++; if (ok) right++;
              host.querySelectorAll('#cfc .choice').forEach(function (x) { x.disabled = true; x.classList.add(x.getAttribute('data-c') === key ? 'right' : x === b ? 'wrong' : 'dim'); });
              var m = (ok ? '✅ Yes. ' : '❌ The answer is <b>' + k.esc(key) + '</b>. ') + k.esc(q[3]);
              $(host, '#cfm').innerHTML = m + ' ' + k.say(plain(m));
              var last = qi + 1 >= c[3].length, end = last && ci + 1 >= cs.length;
              $(host, '#cfx').innerHTML = '<button type="button" class="btn primary" id="cfn">' + (end ? 'See my score ▶' : last ? 'Next case ▶' : 'Next ▶') + '</button>';
              $(host, '#cfn').onclick = function () { if (end) return done(); if (last) { ci++; qi = 0; } else qi++; show(); }; $(host, '#cfn').focus();
            };
          });
        }
        function done() {
          host.innerHTML = '<p class="dtq"><b>' + right + ' of ' + total + ' right.</b> ' + (cs.length > 1 ? 'Cases closed.' : 'Case closed.') + '</p><div class="labctl"><button type="button" class="btn primary" id="again">↻ Try again</button></div>';
          $(host, '#again').onclick = function () { L['cases-' + sec].run(host, k); }; $(host, '#again').focus();
        }
        show();
      }
    };
  });

  /* ---------- Find It Fast (2026-12-15, from the Dec 13 audit list): a streak of "tap the part we name", no clock ----------
     One lab per unit (so it sits on a page in that unit), mixing that unit's course pictures. Pictures still waiting for a ChatGPT
     replacement (burns, cavities-side, planes, skeleton-back, thorax, spine-side, vertebrae, conditions, mole-check, baby-skull) are left out. */
  var FF = {
    'find-u1': ['regions', 'Body and its parts', ['levels', 'organs', 'sections', 'bodyfront', 'bodyback', 'head', 'limbs', 'cavfront', 'quads', 'nine']],
    'find-u2': ['skinfunc', 'Skin and its parts', ['skinblock', 'epidermis', 'hairfollicle', 'nail', 'sweatgland', 'cancerblock', 'cancersurface']],
    'find-u3': ['skelmap', 'Bones', ['skeleton', 'skullfront', 'skullside', 'skulltop', 'skullbottom', 'skullfloor', 'vertebra', 'atlasaxis', 'scapula', 'humerus', 'radiusulna', 'hand', 'pelvis', 'femur', 'tibia', 'foot', 'hipside']],
    'find-u32': ['bonestruct', 'Bone structure', ['boneshapes', 'longbone', 'osteonblock', 'growthplate', 'fracturetypes', 'repair']]
  };
  function ffPic(key) {
    var us = AN.units || [];
    for (var i = 0; i < us.length; i++) for (var j = 0; j < us[i].sections.length; j++) { var s = us[i].sections[j]; if (s.pics && s.pics[key]) return s.pics[key]; }
    return null;
  }
  function ffArea(d) {
    var n = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (var i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
    return (x1 - x0) * (y1 - y0);
  }
  Object.keys(FF).forEach(function (id) {
    var cfg = FF[id];
    L[id] = {
      name: 'Find It Fast', emoji: '⚡', sec: cfg[0], sub: 'Tap the part we name. How long can your streak get? (No clock.)',
      lead: 'We name a part, and you tap it on the picture. Every right answer adds to your <b>streak</b>. A wrong answer shows you the right spot and starts the streak over, but there is <b>no clock</b>, so take your time. Hard to tap? Switch to <b>Name the glowing part</b>.',
      run: function (host, k) {
        var pics = cfg[2].map(function (key) { var p = ffPic(key); if (p) p.__k = key; return p; }).filter(function (p) { return p && p.spots && p.spots.length >= 3; });
        if (!pics.length) { host.innerHTML = '<p>This activity could not find its pictures. Please reload the page.</p>'; return; }
        var store = 'an-ff-best-' + id, best = 0;
        try { best = parseInt(localStorage.getItem(store) || '0', 10) || 0; } catch (e) { }
        var mode = 'tap', streak = 0, right = 0, asked = 0, recent = [], lastPic = null, cur = null;
        host.innerHTML = '<div class="labrow"><div class="labmain" id="ffp"></div><div class="actside"><div class="actchips"><button type="button" class="chipbtn on" data-m="tap">👆 Tap the part</button><button type="button" class="chipbtn" data-m="name">🔦 Name the glowing part</button></div>' +
          '<p class="small" id="ffs" aria-live="polite"></p><p class="dtq" id="ffq"></p><div class="choices one" id="ffc"></div><div class="labstep" id="ffm" aria-live="polite"></div><div id="ffx"></div></div></div>';
        function score() {
          $(host, '#ffs').innerHTML = '🔥 <b>Streak: ' + streak + '</b> · Best: ' + best + ' · ' + right + ' right of ' + asked;
        }
        function pick() {
          var p, g = 0;
          do { p = pics[Math.floor(Math.random() * pics.length)]; } while (p === lastPic && pics.length > 1 && g++ < 20);
          var keys = shuffle(Object.keys(p.parts).filter(function (x) { return spotOf(p, x); })), key = keys[0];
          for (var i = 0; i < keys.length; i++) if (recent.indexOf(p.__k + ':' + keys[i]) < 0) { key = keys[i]; break; }
          recent.push(p.__k + ':' + key); if (recent.length > 8) recent.shift();
          lastPic = p; return { p: p, key: key };
        }
        function spotOf(p, key) { for (var i = 0; i < p.spots.length; i++) if (p.spots[i][0] === key) return p.spots[i][1]; return ''; }
        function nm(p, key) { return p.parts[key][0]; }
        function svg(c) {
          var p = c.p, order = p.spots.map(function (s) { return s[0]; }).filter(function (x) { return p.parts[x]; }).sort(function (a, b) { return ffArea(spotOf(p, b)) - ffArea(spotOf(p, a)); });
          var s = '<svg class="dia labsvg ffs" viewBox="0 0 ' + p.w + ' ' + p.h + '" role="group" aria-label="' + k.esc(p.name || 'Picture') + '"><image href="' + p.img + '" width="' + p.w + '" height="' + p.h + '"/>';
          if (mode === 'tap') order.forEach(function (x, i) { s += '<path class="ffz" tabindex="0" role="button" aria-label="Spot ' + (i + 1) + '" data-k="' + x + '" d="' + spotOf(p, x) + '"/>'; });
          else s += '<path class="ffz glow" d="' + spotOf(p, c.key) + '"/>';
          return s + '</svg>';
        }
        function next() {
          cur = pick(); score();
          $(host, '#ffp').innerHTML = '<div class="small" style="text-align:center;margin-bottom:4px">' + k.esc(cur.p.name || '') + '</div>' + svg(cur);
          $(host, '#ffm').innerHTML = ''; $(host, '#ffx').innerHTML = '';
          var q = $(host, '#ffq'), cs = $(host, '#ffc');
          if (mode === 'tap') {
            q.innerHTML = 'Tap the <b style="color:#f5c537">' + k.esc(nm(cur.p, cur.key)) + '</b>.'; cs.innerHTML = '';
            host.querySelectorAll('.ffz').forEach(function (z) { z.onclick = function () { answer(z.getAttribute('data-k'), z); }; z.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); z.onclick(); } }; });
          } else {
            q.innerHTML = 'What is the <b style="color:#f5c537">glowing</b> part?';
            var others = shuffle(Object.keys(cur.p.parts).filter(function (x) { return x !== cur.key && spotOf(cur.p, x) && nm(cur.p, x) !== nm(cur.p, cur.key); })).slice(0, 3);
            cs.innerHTML = shuffle([cur.key].concat(others)).map(function (x) { return '<button type="button" class="choice" data-k="' + x + '">' + k.esc(cap(nm(cur.p, x))) + '</button>'; }).join('');
            cs.querySelectorAll('.choice').forEach(function (b) { b.onclick = function () { answer(b.getAttribute('data-k'), b); }; });
          }
        }
        function answer(got, el) {
          if (!cur || cur.done) return; cur.done = true; asked++;
          var ok = got === cur.key, p = cur.p, what = p.parts[cur.key][1] || '', msg;
          if (ok) { right++; streak++; if (streak > best) { best = streak; try { localStorage.setItem(store, String(best)); } catch (e) { } } msg = '✅ Yes: the <b>' + k.esc(nm(p, cur.key)) + '</b>' + (what ? ' (' + what + ').' : '.'); }
          else { msg = '❌ ' + (mode === 'tap' ? 'You tapped the <b>' + k.esc(nm(p, got)) + '</b>. ' : 'That is not the <b>' + k.esc(nm(p, got)) + '</b>. ') + 'The <b>' + k.esc(nm(p, cur.key)) + '</b> is the gold part' + (what ? ' (' + what + ').' : '.'); streak = 0; }
          host.querySelectorAll('.ffz').forEach(function (z) {
            var kk = z.getAttribute('data-k'); z.style.pointerEvents = 'none';
            if (kk === cur.key || z.classList.contains('glow')) z.classList.add('right'); else if (kk === got && !ok) z.classList.add('wrong');
          });
          if (mode === 'name') $(host, '#ffc').querySelectorAll('.choice').forEach(function (b) { b.disabled = true; var kk = b.getAttribute('data-k'); b.classList.add(kk === cur.key ? 'right' : (kk === got ? 'wrong' : 'dim')); });
          score();
          $(host, '#ffm').innerHTML = msg + ' ' + k.say(plain(msg));
          $(host, '#ffx').innerHTML = '<button type="button" class="btn primary" id="ffn">Next ▶</button>';
          var nb = $(host, '#ffn'); nb.onclick = next; nb.focus();
        }
        host.querySelectorAll('[data-m]').forEach(function (b) {
          b.onclick = function () { mode = b.getAttribute('data-m'); host.querySelectorAll('[data-m]').forEach(function (x) { x.classList.toggle('on', x === b); }); next(); };
        });
        next();
      }
    };
  });

  /* ---------- What's Powering It? (2026-12-16, Unit 4 "Energy and responses"): scenarios sorted by ATP source, contraction type, fiber type, and term.
     Every fact comes from the site's own Energy notes (AN.notes.energy). No pictures, so nothing waits on the replacement art. ---------- */
  var FUEL_DEF = {
    'Stored ATP': 'the ATP already in the fiber. It lasts only about 6 seconds.',
    'Creatine phosphate': 'gives its energy straight to ADP to remake ATP (direct phosphorylation). It is fast but runs out in about 10 to 20 seconds.',
    'Anaerobic respiration': 'makes a little ATP without oxygen during hard exercise: glucose to pyruvic acid to lactic acid.',
    'Aerobic respiration': 'happens in the mitochondria with oxygen: glucose to carbon dioxide and water and lots of ATP. It is slow but can last for hours.',
    'Isotonic': 'tension rises <b>and</b> the muscle shortens, like a biceps curl.',
    'Isometric': 'tension rises but the muscle cannot shorten, like a plank or pushing on a wall.',
    'Slow twitch (red)': 'lots of myoglobin, blood, and mitochondria. It resists fatigue and is for endurance, like running and swimming.',
    'Fast twitch (white)': 'less myoglobin and fewer mitochondria, lots of SR. It is fast and powerful but tires quickly.',
    'Oxygen debt': 'the extra oxygen you need <b>after</b> exercise to turn lactic acid back into glucose.',
    'Muscle fatigue': 'the muscle cannot contract anymore (not enough ATP, and lactic acid builds up).',
    'Hypertrophy': 'forceful exercise makes the fibers bigger (more actin and myosin, not more fibers).',
    'Atrophy': 'unused muscle shrinks and weakens.',
    'Recruitment': 'turning on more motor units for more force.',
    'Muscle tone': 'even at rest, some fibers stay contracted. It keeps your posture.'
  };
  var FUEL_G = {
    atp: ['Stored ATP', 'Creatine phosphate', 'Anaerobic respiration', 'Aerobic respiration'],
    con: ['Isotonic', 'Isometric'],
    fib: ['Slow twitch (red)', 'Fast twitch (white)'],
    term: ['Oxygen debt', 'Muscle fatigue', 'Hypertrophy', 'Atrophy', 'Recruitment', 'Muscle tone']
  };
  var FUEL_Q = [
    ['atp', 'A weightlifter finishes one explosive lift in about 3 seconds. Which source is used first?', 'Stored ATP', 'The fiber already holds some ATP, enough for only about 6 seconds.'],
    ['atp', 'A sprinter has used up the stored ATP. Which source remakes ATP next by giving its energy straight to ADP?', 'Creatine phosphate', 'Creatine phosphate remakes ATP fast (direct phosphorylation), but it runs out in about 10 to 20 seconds.'],
    ['atp', 'A runner goes all-out for a minute and cannot take in enough oxygen. Which pathway makes a little ATP and lactic acid?', 'Anaerobic respiration', 'Without oxygen, glucose becomes pyruvic acid and then lactic acid, and only a little ATP is made.'],
    ['atp', 'A hiker walks steadily for three hours. Which pathway keeps making lots of ATP that long?', 'Aerobic respiration', 'Aerobic respiration uses oxygen in the mitochondria. It is slow, but it can last for hours.'],
    ['atp', 'Which source happens in the mitochondria and needs oxygen?', 'Aerobic respiration', 'Aerobic means with oxygen. Glucose becomes carbon dioxide, water, and lots of ATP.'],
    ['atp', 'Which source runs out in about 10 to 20 seconds?', 'Creatine phosphate', 'Creatine phosphate is fast, but the supply is small.'],
    ['atp', 'Which pathway turns glucose into pyruvic acid and then lactic acid?', 'Anaerobic respiration', 'Anaerobic means without oxygen. It happens during hard exercise.'],
    ['con', 'You do a biceps curl. The muscle gets shorter as the tension rises.', 'Isotonic', 'In an isotonic contraction the tension rises and the muscle shortens.'],
    ['con', 'You hold a plank. The tension rises, but the muscles do not get shorter.', 'Isometric', 'In an isometric contraction the tension rises, but the muscle cannot shorten.'],
    ['con', 'You push as hard as you can on a wall, and the wall does not move.', 'Isometric', 'The wall does not move, so the muscles cannot shorten. The tension rises anyway.'],
    ['con', 'You kick a soccer ball. The muscles at the front of your thigh pull and get shorter.', 'Isotonic', 'The muscle shortens while the tension rises, so it is isotonic.'],
    ['fib', 'Which fiber type fits a marathon runner: lots of myoglobin, blood, and mitochondria, and it resists fatigue?', 'Slow twitch (red)', 'Slow twitch fibers are red because of the myoglobin and blood. They are built for endurance.'],
    ['fib', 'Which fiber type is fast and powerful but tires quickly, and makes lactic acid?', 'Fast twitch (white)', 'Fast twitch fibers have less myoglobin and fewer mitochondria, so they tire quickly.'],
    ['fib', 'A swimmer swims a long, steady race. Which fibers do most of the work?', 'Slow twitch (red)', 'Endurance, like swimming and running, uses the slow twitch fibers that resist fatigue.'],
    ['fib', 'A sprinter explodes out of the blocks. Which fibers give that fast, powerful push?', 'Fast twitch (white)', 'Fast twitch fibers are fast and powerful, but they tire quickly.'],
    ['term', 'After a sprint you keep breathing hard for several minutes. What are you paying back?', 'Oxygen debt', 'You need extra oxygen after exercise to turn the lactic acid back into glucose.'],
    ['term', 'On the last rep, the muscle cannot contract anymore. It is low on ATP, and lactic acid has built up.', 'Muscle fatigue', 'Fatigue means the muscle cannot contract anymore.'],
    ['term', 'After months of forceful training, the biceps get bigger. The fibers have more actin and myosin.', 'Hypertrophy', 'Hypertrophy makes the fibers bigger. You do not get more fibers.'],
    ['term', 'After six weeks in a cast, an arm is smaller and weaker.', 'Atrophy', 'Unused muscle shrinks and weakens.'],
    ['term', 'To lift a heavier box, the nervous system switches on more motor units.', 'Recruitment', 'Turning on more motor units gives more force.'],
    ['term', 'While you sit still, some of your muscle fibers stay contracted, which keeps your posture.', 'Muscle tone', 'Muscle tone is the small amount of contraction that is always going on, even at rest.']
  ];
  L.fuel = {
    name: "What's Powering It?", emoji: '🔋', sec: 'energy', sub: '10 real-life scenes: which ATP source, contraction, fiber, or term?',
    lead: 'Read the scene and pick what fits: the <b>ATP source</b> (stored ATP, creatine phosphate, anaerobic, or aerobic), the <b>contraction type</b>, the <b>fiber type</b>, or the right <b>term</b>. Every answer tells you why.',
    run: function (host, k) {
      var plan = { atp: 4, con: 2, fib: 2, term: 2 }, qs = [];
      Object.keys(plan).forEach(function (g) { qs = qs.concat(shuffle(FUEL_Q.filter(function (q) { return q[0] === g; })).slice(0, plan[g])); });
      qs = shuffle(qs); var i = 0, right = 0, missed = [];
      host.innerHTML = '<div class="qsplit" style="grid-template-columns:1fr"><div><div class="small" id="fun"></div><p class="dtq" id="fuq"></p><div class="choices one" id="fuc"></div><div class="labstep" id="fum" aria-live="polite"></div><div id="fux"></div></div></div>';
      function show() {
        if (i >= qs.length) {
          $(host, '#fun').textContent = ''; $(host, '#fuc').innerHTML = '';
          $(host, '#fuq').innerHTML = '<b>' + right + ' of ' + qs.length + ' right.</b>';
          var seen = {}, rev = missed.filter(function (t) { if (seen[t]) return false; seen[t] = 1; return true; });
          $(host, '#fum').innerHTML = rev.length ? 'Review these: ' + rev.map(function (t) { return '<br><b>' + t + '</b>: ' + FUEL_DEF[t]; }).join('') : 'No misses. Nice work!';
          $(host, '#fux').innerHTML = '<button type="button" class="btn primary" id="again">↻ New set of 10</button>';
          $(host, '#again').onclick = function () { L.fuel.run(host, k); };
          return;
        }
        var q = qs[i], opts = FUEL_G[q[0]];
        if (q[0] === 'term') opts = shuffle(opts.filter(function (t) { return t !== q[2]; })).slice(0, 3).concat([q[2]]);
        opts = shuffle(opts);
        $(host, '#fun').textContent = 'Scene ' + (i + 1) + ' of ' + qs.length;
        $(host, '#fuq').innerHTML = k.esc(q[1]);
        $(host, '#fum').innerHTML = ''; $(host, '#fux').innerHTML = '';
        $(host, '#fuc').innerHTML = opts.map(function (o) { return '<button type="button" class="choice" data-a="' + k.esc(o) + '">' + k.esc(o) + '</button>'; }).join('');
        $(host, '#fuc').querySelectorAll('.choice').forEach(function (b) {
          b.onclick = function () {
            var c = b.getAttribute('data-a'), ok = c === q[2], why;
            if (ok) { right++; why = '✅ Yes: <b>' + q[2] + '</b>. ' + q[3]; }
            else { missed.push(q[2]); why = '❌ <b>' + c + '</b>: ' + FUEL_DEF[c] + ' This scene is <b>' + q[2] + '</b>. ' + q[3]; }
            $(host, '#fuc').querySelectorAll('.choice').forEach(function (x) { x.disabled = true; var a = x.getAttribute('data-a'); x.classList.add(a === q[2] ? 'right' : x === b ? 'wrong' : 'dim'); });
            $(host, '#fum').innerHTML = why + ' ' + k.say(plain(why));
            $(host, '#fux').innerHTML = '<button type="button" class="btn primary" id="funext">Next ▶</button>';
            var nb = $(host, '#funext'); nb.onclick = function () { i++; show(); }; nb.focus();
          };
        });
      }
      show();
    }
  };

  /* ---------- Scene sorters for Unit 3.2 (2026-12-16): the same idea as What's Powering It?, built from each topic's own notes.
       bonejobs  (bonefunc)  job of bone, bone shape, compact or spongy
       whocells  (bonecells) which bone cell, and the two parts of bone
       bonegrow  (bonegrow)  calcium hormones, ways bone grows, ossification, growth hormones ---------- */
  function sceneLab(c) {
    return {
      name: c.name, emoji: c.emoji, sec: c.sec, sub: c.sub, lead: c.lead,
      run: function (host, k) {
        var qs = [];
        Object.keys(c.plan).forEach(function (g) { qs = qs.concat(shuffle(c.items.filter(function (q) { return q[0] === g; })).slice(0, c.plan[g])); });
        qs = shuffle(qs); var i = 0, right = 0, missed = [];
        host.innerHTML = '<div class="qsplit" style="grid-template-columns:1fr"><div><div class="small" id="scn"></div><p class="dtq" id="scq"></p><div class="choices one" id="scc"></div><div class="labstep" id="scm" aria-live="polite"></div><div id="scx"></div></div></div>';
        function show() {
          if (i >= qs.length) {
            $(host, '#scn').textContent = ''; $(host, '#scc').innerHTML = '';
            $(host, '#scq').innerHTML = '<b>' + right + ' of ' + qs.length + ' right.</b>';
            var seen = {}, rev = missed.filter(function (t) { if (seen[t]) return false; seen[t] = 1; return true; });
            $(host, '#scm').innerHTML = rev.length ? 'Review these: ' + rev.map(function (t) { return '<br><b>' + t + '</b>: ' + c.def[t]; }).join('') : 'No misses. Nice work!';
            $(host, '#scx').innerHTML = '<button type="button" class="btn primary" id="again">↻ New set of ' + qs.length + '</button>';
            $(host, '#again').onclick = function () { run2(); };
            return;
          }
          var q = qs[i], opts = c.groups[q[0]];
          if (opts.length > 4) opts = shuffle(opts.filter(function (t) { return t !== q[2]; })).slice(0, 3).concat([q[2]]);
          opts = shuffle(opts);
          $(host, '#scn').textContent = 'Scene ' + (i + 1) + ' of ' + qs.length;
          $(host, '#scq').innerHTML = k.esc(q[1]);
          $(host, '#scm').innerHTML = ''; $(host, '#scx').innerHTML = '';
          $(host, '#scc').innerHTML = opts.map(function (o) { return '<button type="button" class="choice" data-a="' + k.esc(o) + '">' + k.esc(o) + '</button>'; }).join('');
          $(host, '#scc').querySelectorAll('.choice').forEach(function (b) {
            b.onclick = function () {
              var a = b.getAttribute('data-a'), ok = a === q[2], why;
              if (ok) { right++; why = '✅ Yes: <b>' + q[2] + '</b>. ' + q[3]; }
              else { missed.push(q[2]); why = '❌ <b>' + a + '</b>: ' + c.def[a] + ' This scene is <b>' + q[2] + '</b>. ' + q[3]; }
              $(host, '#scc').querySelectorAll('.choice').forEach(function (x) { x.disabled = true; var v = x.getAttribute('data-a'); x.classList.add(v === q[2] ? 'right' : x === b ? 'wrong' : 'dim'); });
              $(host, '#scm').innerHTML = why + ' ' + k.say(plain(why));
              $(host, '#scx').innerHTML = '<button type="button" class="btn primary" id="scnext">Next ▶</button>';
              var nb = $(host, '#scnext'); nb.onclick = function () { i++; show(); }; nb.focus();
            };
          });
        }
        function run2() { L[c.id].run(host, k); }
        show();
      }
    };
  }
  L.bonejobs = sceneLab({
    id: 'bonejobs', name: 'Bone Jobs', emoji: '🦴', sec: 'bonefunc', sub: '8 scenes: which job, which shape, compact or spongy?',
    lead: 'Read the scene and pick what fits: one of the <b>jobs of bone</b>, a <b>bone shape</b>, or the type of <b>bone tissue</b>. Every answer tells you why.',
    plan: { fn: 4, shape: 3, tis: 1 },
    groups: {
      fn: ['Support', 'Protection', 'Movement', 'Mineral storage', 'Energy storage', 'Blood cell formation'],
      shape: ['Long bone', 'Short bone', 'Flat bone', 'Irregular bone', 'Sesamoid bone'],
      tis: ['Compact bone', 'Spongy bone']
    },
    def: {
      'Support': 'bones hold up the body. The legs and pelvis carry your weight, and the atlas holds up the skull.',
      'Protection': 'the skull protects the brain, eyes, and ears. The rib cage and shoulder girdle protect the heart and lungs, and the pelvic girdle protects the lower belly organs.',
      'Movement': 'skeletal muscles are attached to bones by tendons and pull on them, working in opposite pairs.',
      'Mineral storage': 'bones store calcium salts and other minerals. The body pulls calcium out when the blood needs it and puts it back later.',
      'Energy storage': 'yellow marrow in the shaft of long bones is mostly fat, stored chemical energy.',
      'Blood cell formation': 'all blood cells are made in red marrow (hematopoiesis).',
      'Long bone': 'longer than wide, a shaft with a head at each end, mostly compact bone. The femur and humerus are long bones.',
      'Short bone': 'cube-shaped, mostly spongy bone. The carpals (wrist) and tarsals (ankle).',
      'Flat bone': 'thin layers of compact bone around a layer of spongy bone, usually curved. Skull bones, ribs, sternum, and scapula.',
      'Irregular bone': 'odd shapes that do not fit the other groups. Vertebrae, hip bones, and the tiny ear bones.',
      'Sesamoid bone': 'a small, round bone that grows inside a tendon next to a joint. The patella is one.',
      'Compact bone': 'solid, dense, and smooth, with no open spaces. It is built from tight circles of bone tissue.',
      'Spongy bone': 'small needle-like pieces of bone with lots of open space. It makes bones lighter, and red marrow sits in the open spaces.'
    },
    items: [
      ['fn', 'The atlas, the top vertebra, holds up the skull.', 'Support', 'Holding up the body is the support job.'],
      ['fn', 'The legs and pelvis carry your body weight.', 'Support', 'Holding up the body is the support job.'],
      ['fn', 'The rib cage covers the heart and lungs.', 'Protection', 'Bones that cover soft organs protect them.'],
      ['fn', 'The skull covers the brain, eyes, and ears.', 'Protection', 'Bones that cover soft organs protect them.'],
      ['fn', 'Skeletal muscles pull on bones through tendons, working in opposite pairs.', 'Movement', 'Muscles pull on bones to move them.'],
      ['fn', 'When the blood needs calcium, the body pulls some out of bone and puts it back later.', 'Mineral storage', 'Bones store calcium salts and other minerals.'],
      ['fn', 'Lead, radium, and strontium can build up in bone.', 'Mineral storage', 'Bones can store harmful minerals as well as useful ones.'],
      ['fn', 'The yellow marrow in the shaft of a long bone is mostly fat.', 'Energy storage', 'That fat is stored chemical energy.'],
      ['fn', 'In adults, the spongy bone of the skull, ribs, sternum, clavicles, vertebrae, and hip bones makes blood cells.', 'Blood cell formation', 'Making blood cells is called hematopoiesis, and it happens in red marrow.'],
      ['fn', 'Red marrow makes all of the blood cells in your body.', 'Blood cell formation', 'Making blood cells is called hematopoiesis, and it happens in red marrow.'],
      ['shape', 'The femur is longer than wide, with a shaft and a head at each end.', 'Long bone', 'Long bones have a shaft with a head at each end, mostly compact bone.'],
      ['shape', 'The humerus is a limb bone with a long shaft.', 'Long bone', 'All the limb bones except the wrist and ankle bones are long bones.'],
      ['shape', 'The carpals of the wrist are small, cube-shaped bones that are mostly spongy inside.', 'Short bone', 'Short bones are cube-shaped and mostly spongy bone.'],
      ['shape', 'The tarsals of the ankle are cube-shaped bones.', 'Short bone', 'Short bones are cube-shaped and mostly spongy bone.'],
      ['shape', 'The ribs, sternum, and scapula are thin, curved bones with compact bone around a layer of spongy bone.', 'Flat bone', 'Flat bones are thin layers of compact bone around spongy bone.'],
      ['shape', 'A skull bone is a thin, curved plate of compact bone with spongy bone between.', 'Flat bone', 'Flat bones are thin layers of compact bone around spongy bone.'],
      ['shape', 'The vertebrae and hip bones have odd shapes that do not fit the other groups.', 'Irregular bone', 'Irregular bones are the ones with odd shapes.'],
      ['shape', 'The tiny ear bones (auditory ossicles) have odd shapes.', 'Irregular bone', 'Irregular bones are the ones with odd shapes.'],
      ['shape', 'The patella (kneecap) grows inside a tendon next to the knee joint.', 'Sesamoid bone', 'Your class answer list puts the patella with the short bones, but it is a sesamoid bone because it forms inside a tendon.'],
      ['tis', 'A bone has a solid, dense, smooth layer with no open spaces, built from tight circles of bone tissue.', 'Compact bone', 'No open spaces means compact bone.'],
      ['tis', 'Inside the ends of a long bone are small needle-like pieces of bone with lots of open space for red marrow.', 'Spongy bone', 'Lots of open space means spongy bone. It also makes bones lighter.']
    ]
  });
  L.whocells = sceneLab({
    id: 'whocells', name: 'Who Does the Job?', emoji: '🧫', sec: 'bonecells', sub: '6 scenes: which bone cell, and which part of bone?',
    lead: 'Read the scene and pick the <b>bone cell</b> that does the job, or the <b>part of bone</b> it describes. Every answer tells you why.',
    plan: { cell: 4, part: 2 },
    groups: { cell: ['Osteoprogenitor cell', 'Osteoblast', 'Osteocyte', 'Osteoclast'], part: ['Osteoid (collagen)', 'Hydroxyapatite (mineral salts)'] },
    def: {
      'Osteoprogenitor cell': 'a stem cell that can divide (mitosis) and become an osteoblast.',
      'Osteoblast': 'a BUILDER. It makes bone matrix by putting out collagen. It cannot divide.',
      'Osteocyte': 'a mature bone cell that comes from an osteoblast. It is the main bone cell and keeps up the bone\'s daily activities. It cannot divide.',
      'Osteoclast': 'a large cell with many nuclei that breaks down bone (bone reabsorption). It is important in growth, upkeep, and repair.',
      'Osteoid (collagen)': 'mostly collagen. It gives bone its tensile strength and flexibility. It is part of the organic 35%.',
      'Hydroxyapatite (mineral salts)': 'mostly calcium phosphate. It gives bone its hardness and lets it hold up under squeezing (compression). It is the inorganic 65%.'
    },
    items: [
      ['cell', 'This stem cell can divide by mitosis and become an osteoblast.', 'Osteoprogenitor cell', 'Stem cells that can divide are osteoprogenitor cells.'],
      ['cell', 'This cell is a builder. It puts out collagen to make bone matrix, and it cannot divide.', 'Osteoblast', 'Osteoblasts are the builders.'],
      ['cell', 'New bone matrix has to be made quickly. Which cell makes it?', 'Osteoblast', 'Osteoblasts build matrix by putting out collagen.'],
      ['cell', 'This is the main bone cell. It came from an osteoblast and keeps up the bone\'s daily activities.', 'Osteocyte', 'Osteocytes are mature bone cells that come from osteoblasts.'],
      ['cell', 'This large cell has many nuclei and breaks bone down.', 'Osteoclast', 'Osteoclasts do bone reabsorption.'],
      ['cell', 'This cell releases enzymes that digest collagen and acids that dissolve calcium salts, so calcium goes into the blood.', 'Osteoclast', 'Enzymes and acids are how osteoclasts break down bone.'],
      ['part', 'This part of bone is mostly collagen, and it gives bone its tensile strength and flexibility.', 'Osteoid (collagen)', 'Collagen is the flexible part.'],
      ['part', 'This part of bone is mostly calcium phosphate, and it makes bone hard and strong under squeezing.', 'Hydroxyapatite (mineral salts)', 'The mineral salts make bone hard.']
    ]
  });
  L.bonegrow = sceneLab({
    id: 'bonegrow', name: 'Growth and Calcium Scenes', emoji: '📈', sec: 'bonegrow', sub: '10 scenes: calcium hormones, ways bone grows, and growth hormones',
    lead: 'Read the scene and pick the <b>hormone</b>, the kind of <b>bone growth</b>, or the kind of <b>ossification</b>. Every answer tells you why.',
    plan: { ca: 3, grow: 2, oss: 2, hmn: 3 },
    groups: {
      ca: ['PTH (parathyroid hormone)', 'Calcitonin'],
      grow: ['Longitudinal growth (longer)', 'Appositional growth (thicker)'],
      oss: ['Intramembranous ossification', 'Endochondral ossification'],
      hmn: ['hGH (human growth hormone)', 'Sex hormones', 'Thyroid hormones (T3 and T4)']
    },
    def: {
      'PTH (parathyroid hormone)': 'released by the parathyroid glands when blood calcium is LOW. It turns on osteoclasts, and the kidneys keep calcium in the blood.',
      'Calcitonin': 'released by the thyroid gland when blood calcium is HIGH. It slows bone breakdown, turns on osteoblasts, and the kidneys send extra calcium out in urine.',
      'Longitudinal growth (longer)': 'happens at the epiphyseal plate. New cartilage is made on the epiphysis side and replaced by bone on the diaphysis side.',
      'Appositional growth (thicker)': 'osteoblasts in the periosteum add compact bone on the outside, while osteoclasts remove bone on the inside.',
      'Intramembranous ossification': 'flat bones form between sheets of connective tissue.',
      'Endochondral ossification': 'bones start as hyaline cartilage that gets replaced by bone. Most bones form this way.',
      'hGH (human growth hormone)': 'from the pituitary. It makes cartilage cells multiply at the epiphyseal plate. Too much in adults causes acromegaly.',
      'Sex hormones': 'estrogen and testosterone help osteoblasts build bone and eventually close the epiphyseal plate. Estrogen has the bigger effect.',
      'Thyroid hormones (T3 and T4)': 'help replace cartilage with bone in the plate.'
    },
    items: [
      ['ca', 'Blood calcium is LOW. Which hormone is released?', 'PTH (parathyroid hormone)', 'Low calcium makes the parathyroid glands release PTH, so osteoclasts break down bone and calcium goes up.'],
      ['ca', 'Blood calcium is HIGH. Which hormone is released?', 'Calcitonin', 'High calcium makes the thyroid gland release calcitonin, so osteoblasts put calcium into bone and blood calcium goes down.'],
      ['ca', 'This hormone turns on osteoclasts, and the kidneys keep calcium in the blood.', 'PTH (parathyroid hormone)', 'PTH raises blood calcium.'],
      ['ca', 'This hormone slows bone breakdown and turns on osteoblasts, and the kidneys send extra calcium out in urine.', 'Calcitonin', 'Calcitonin lowers blood calcium.'],
      ['grow', 'A child\'s thighbone gets longer at the epiphyseal plate.', 'Longitudinal growth (longer)', 'Growing longer happens at the epiphyseal plate.'],
      ['grow', 'The bone gets longer, but the epiphyseal plate stays about the same thickness.', 'Longitudinal growth (longer)', 'New cartilage is made on one side while old cartilage is replaced by bone on the other.'],
      ['grow', 'Osteoblasts in the periosteum add compact bone on the outside while osteoclasts remove bone on the inside.', 'Appositional growth (thicker)', 'Adding to the outside makes the bone thicker.'],
      ['grow', 'A bone gets thicker as osteoblasts in the periosteum add new bone to its surface.', 'Appositional growth (thicker)', 'Adding to the outside makes the bone thicker.'],
      ['oss', 'Flat bones form between sheets of connective tissue.', 'Intramembranous ossification', 'Between membranes means intramembranous.'],
      ['oss', 'A bone starts as hyaline cartilage and the cartilage is replaced by bone.', 'Endochondral ossification', 'Chondral means cartilage.'],
      ['oss', 'Most bones in the body form this way.', 'Endochondral ossification', 'Most bones start as hyaline cartilage.'],
      ['hmn', 'This hormone from the pituitary makes cartilage cells multiply at the epiphyseal plate.', 'hGH (human growth hormone)', 'hGH makes all tissues grow.'],
      ['hmn', 'Too much of this hormone in an adult causes acromegaly, extra growth of bone and soft tissue.', 'hGH (human growth hormone)', 'Acromegaly is too much hGH in adults.'],
      ['hmn', 'Estrogen and testosterone help osteoblasts build bone and eventually close the epiphyseal plate.', 'Sex hormones', 'Estrogen has the bigger effect.'],
      ['hmn', 'These hormones help replace cartilage with bone in the plate.', 'Thyroid hormones (T3 and T4)', 'T3 and T4 help turn the cartilage into bone.']
    ]
  });

  /* ---------- Scene sorters for Units 1 and 2 (2026-12-16), same engine as above, from each topic's own notes.
       skinhues   (skincolor)  pigments, color changes, melanocyte problems
       skinpatho  (skinpath)   which skin problem, and what causes it
       strataid   (strata)     which of the 5 strata, which dermis layer, which skin layer
       lifeprocs  (apintro)    anatomy or physiology, and the characteristics of life ---------- */
  L.skinhues = sceneLab({
    id: 'skinhues', name: 'Skin Color Scenes', emoji: '🎨', sec: 'skincolor', sub: '8 scenes: pigments, color changes, and melanocyte problems',
    lead: 'Read the scene and pick the <b>pigment</b>, the <b>skin color change</b>, or the <b>melanocyte problem</b> it describes. Every answer tells you why.',
    plan: { pig: 3, chg: 3, mel: 2 },
    groups: {
      pig: ['Melanin', 'Carotene', 'Bilirubin', 'Hemoglobin'],
      chg: ['Cyanosis', 'Pallor', 'Jaundice', 'Erythema'],
      mel: ['Albinism', 'Vitiligo', 'Melanoma']
    },
    def: {
      'Melanin': 'yellow, brown, or black pigment made by melanocytes, mostly in the stratum basale. It blocks UV light. More is made with sunlight, sunlamps, or x-rays.',
      'Carotene': 'an orange-yellow pigment from some vegetables. It is stored in the hypodermis and the stratum corneum.',
      'Bilirubin': 'the pigment that causes jaundice, a yellow color, in newborns or in people with liver disease.',
      'Hemoglobin': 'the red color from blood cells in the dermis capillaries. How much oxygen it carries changes how red the skin looks.',
      'Cyanosis': 'blue skin, lips, and nails from poorly oxygenated blood (lack of oxygen). It is common in heart failure and breathing problems.',
      'Pallor': 'a pale color, with less oxygenated hemoglobin in the skin. Causes include illness, emotional shock or stress, little sun, anemia, or genetics.',
      'Jaundice': 'a yellow color from too much bilirubin.',
      'Erythema': 'redness from capillaries widening (dilating). Causes include infection, allergies, exercise, sunburn, acne medicine, and waxing or plucking hair.',
      'Albinism': 'little or no melanin is made.',
      'Vitiligo': 'patches of skin lose their color.',
      'Melanoma': 'cancer of the melanocytes.'
    },
    items: [
      ['pig', 'Melanocytes in the stratum basale make this pigment, which blocks UV light so the DNA in skin cells does not mutate.', 'Melanin', 'Melanin gives skin its color and protects the DNA.'],
      ['pig', 'More of this pigment is made after sunlight, sunlamps, or x-rays.', 'Melanin', 'Melanin is the pigment that increases with sunlight.'],
      ['pig', 'This orange-yellow pigment comes from some vegetables and is stored in the hypodermis and the stratum corneum.', 'Carotene', 'Carotene comes from food.'],
      ['pig', 'This pigment causes a yellow color in newborns or in people with liver disease.', 'Bilirubin', 'Too much bilirubin causes jaundice.'],
      ['pig', 'This red color comes from blood cells in the dermis capillaries, and how much oxygen it carries changes how red the skin looks.', 'Hemoglobin', 'Hemoglobin is the red pigment in blood.'],
      ['chg', 'A patient has blue lips and nails because the blood is poorly oxygenated.', 'Cyanosis', 'Cyanosis means blue skin from a lack of oxygen.'],
      ['chg', 'This skin color change is common in heart failure and breathing problems.', 'Cyanosis', 'Poor oxygen in the blood turns skin, lips, and nails blue.'],
      ['chg', 'A student turns pale after an emotional shock.', 'Pallor', 'Pallor is a loss of color, with less oxygenated hemoglobin in the skin.'],
      ['chg', 'A newborn\'s skin turns yellow because of too much bilirubin.', 'Jaundice', 'Jaundice is a yellow color from too much bilirubin.'],
      ['chg', 'After a sunburn, the skin is red because the capillaries have widened.', 'Erythema', 'Erythema is redness from dilated capillaries.'],
      ['chg', 'Skin turns red from exercise, an allergy, or an infection as the capillaries widen.', 'Erythema', 'Erythema is redness from dilated capillaries.'],
      ['mel', 'The melanocytes make little or no melanin.', 'Albinism', 'Albinism means little or no melanin is made.'],
      ['mel', 'Patches of skin lose their color.', 'Vitiligo', 'Vitiligo is patches of lost color.'],
      ['mel', 'This is a cancer of the melanocytes.', 'Melanoma', 'Melanoma starts in the melanocytes.']
    ]
  });
  L.skinpatho = sceneLab({
    id: 'skinpatho', name: 'Name That Skin Problem', emoji: '🩹', sec: 'skinpath', sub: '10 scenes: which skin problem, and what causes it',
    lead: 'Read the scene and pick the <b>skin problem</b>, or what <b>causes</b> it. Every answer tells you why.',
    plan: { cond: 6, cause: 4 },
    groups: {
      cond: ['Dermatitis', 'Eczema', 'Urticaria (hives)', 'Boil (furuncle)', 'Carbuncle', 'Impetigo', 'Herpes', 'Wart', 'Athlete\'s foot (tinea pedis)', 'Pediculosis', 'Scabies', 'Acne', 'Seborrhea', 'Psoriasis'],
      cause: ['Allergen or chemical', 'Bacteria', 'Virus', 'Fungus or parasite']
    },
    def: {
      'Dermatitis': 'inflammation of the skin, usually from contact with a chemical toxin ("contact dermatitis").',
      'Eczema': 'a noncontagious rash that itches, blisters, and scales.',
      'Urticaria (hives)': 'an allergic reaction with reddish, raised patches.',
      'Boil (furuncle)': 'an infection that starts when bacteria get into a hair follicle.',
      'Carbuncle': 'like a boil, but the infection has spread into the subcutaneous tissue.',
      'Impetigo': 'a contagious infection with pustules that break open and get covered with loose crusts.',
      'Herpes': 'usually the herpes simplex virus: small clusters of blisters (vesicles) that keep coming back, like a cold sore.',
      'Wart': 'a flesh-colored, raised bump caused by a virus.',
      'Athlete\'s foot (tinea pedis)': 'a fungus infection, usually on the toes and soles.',
      'Pediculosis': 'an infestation of lice.',
      'Scabies': 'an infestation of mites that tunnel under the skin.',
      'Acne': 'a disease of the sebaceous glands with blackheads and pimples.',
      'Seborrhea': 'overactive sebaceous glands, causing greasy skin and dandruff.',
      'Psoriasis': 'a chronic (long-lasting) disease with red patches covered by silvery scales.',
      'Allergen or chemical': 'dermatitis, eczema, and hives are on the allergen list in your notes.',
      'Bacteria': 'boils, carbuncles, and impetigo.',
      'Virus': 'herpes and warts.',
      'Fungus or parasite': 'athlete\'s foot (a fungus), pediculosis (lice), and scabies (mites).'
    },
    items: [
      ['cond', 'A rash from touching a chemical irritates the skin and makes it inflamed.', 'Dermatitis', 'Contact with a chemical toxin causes contact dermatitis.'],
      ['cond', 'A noncontagious rash itches, blisters, and scales.', 'Eczema', 'Eczema is a noncontagious itchy, scaly rash.'],
      ['cond', 'After an allergic reaction, reddish, raised patches appear on the skin.', 'Urticaria (hives)', 'Hives are an allergic reaction with reddish, raised patches.'],
      ['cond', 'Bacteria get into a hair follicle and cause an infection.', 'Boil (furuncle)', 'A boil starts in a hair follicle.'],
      ['cond', 'A boil-like infection has spread into the subcutaneous tissue.', 'Carbuncle', 'A carbuncle is a boil that drove deeper.'],
      ['cond', 'A contagious infection has pustules that break open and get covered with loose crusts.', 'Impetigo', 'Loose crusts over broken pustules are the sign of impetigo.'],
      ['cond', 'Small clusters of blisters keep coming back, like a cold sore.', 'Herpes', 'Herpes blisters (vesicles) come back again and again.'],
      ['cond', 'A flesh-colored, raised bump is caused by a virus.', 'Wart', 'A wart is a viral raised bump.'],
      ['cond', 'A fungus infection of the toes and soles.', 'Athlete\'s foot (tinea pedis)', 'Pedis means foot, so tinea pedis is athlete\'s foot.'],
      ['cond', 'An infestation of lice.', 'Pediculosis', 'Pediculosis means lice, like lice on the head.'],
      ['cond', 'Mites tunnel under the skin.', 'Scabies', 'Scabies is an infestation of mites.'],
      ['cond', 'Blackheads and pimples come from a disease of the sebaceous glands.', 'Acne', 'Acne is a sebaceous gland problem.'],
      ['cond', 'Overactive sebaceous glands cause greasy skin and dandruff.', 'Seborrhea', 'Seborrhea is another sebaceous gland problem.'],
      ['cond', 'A chronic disease with red patches covered by silvery scales.', 'Psoriasis', 'Psoriasis is chronic, with silvery scales.'],
      ['cause', 'A boil starts when germs get into a hair follicle. What kind of germ?', 'Bacteria', 'Boils, carbuncles, and impetigo are infections by bacteria.'],
      ['cause', 'Impetigo is a contagious skin infection. What causes it?', 'Bacteria', 'Boils, carbuncles, and impetigo are infections by bacteria.'],
      ['cause', 'A wart is a flesh-colored, raised bump. What causes it?', 'Virus', 'Warts and herpes are caused by viruses.'],
      ['cause', 'Herpes blisters keep coming back. What causes them?', 'Virus', 'Warts and herpes are caused by viruses.'],
      ['cause', 'Athlete\'s foot is a fungus infection, and pediculosis and scabies are infestations. Which group are they in your notes?', 'Fungus or parasite', 'Your notes group these three under fungi and parasites.']
    ]
  });
  L.strataid = sceneLab({
    id: 'strataid', name: 'Which Layer Is It?', emoji: '🧅', sec: 'strata', sub: '8 scenes: the 5 strata, the 2 dermis layers, and the 3 skin layers',
    lead: 'Read the scene and pick the <b>stratum</b> of the epidermis, the <b>layer of the dermis</b>, or the <b>layer of the skin</b>. Every answer tells you why.',
    plan: { str: 4, der: 2, lay: 2 },
    groups: {
      str: ['Stratum corneum', 'Stratum lucidum', 'Stratum granulosum', 'Stratum spinosum', 'Stratum basale'],
      der: ['Papillary layer', 'Reticular layer'],
      lay: ['Epidermis', 'Dermis', 'Hypodermis (subcutaneous layer)']
    },
    def: {
      'Stratum corneum': 'keratinized, shingle-like dead cells that flake off. About three-quarters of the epidermis, replaced every 25 to 45 days.',
      'Stratum lucidum': 'a clear (translucent) layer of dead cells, only in thick skin: palms and soles.',
      'Stratum granulosum': '3 to 5 layers of dying, flattened cells filling with granules of keratin.',
      'Stratum spinosum': 'many layers of living, rounded cells with large nuclei. They look spiny when dried out.',
      'Stratum basale': 'living cube-shaped cells doing mitosis, on the basement membrane. It has the melanocytes.',
      'Papillary layer': 'the top 20% of the dermis: areolar connective tissue, dermal papillae, Meissner\'s corpuscles, pain receptors, and capillary loops.',
      'Reticular layer': 'the deeper 80% of the dermis: dense fibers (collagen, elastic, and reticular) that give strength. It has glands, nerve receptors, and Pacinian corpuscles.',
      'Epidermis': 'stratified squamous (keratinized) epithelial tissue with no blood vessels. It is fed by blood vessels in the dermis.',
      'Dermis': 'vascular, with sense receptors and 2 layers. It gets strength from collagen and elastin and binds the epidermis to the tissue below.',
      'Hypodermis (subcutaneous layer)': 'mostly fat. It is not part of the skin. It anchors skin to the organs below and is a shock absorber and an insulator.'
    },
    items: [
      ['str', 'These dead, shingle-like cells flake off and make up about three-quarters of the epidermis.', 'Stratum corneum', 'Fully dead and filled with keratin means corneum.'],
      ['str', 'This clear layer of dead cells is found only on the palms and soles.', 'Stratum lucidum', 'Lucidum means light shines through, and it is only in thick skin.'],
      ['str', 'Dying, flattened cells here are filling with granules of keratin.', 'Stratum granulosum', 'Granulosum means granules.'],
      ['str', 'When dried out, these living, rounded cells look spiny.', 'Stratum spinosum', 'Spinosum means spiny.'],
      ['str', 'This is the most mitotically active layer, and it has the melanocytes.', 'Stratum basale', 'Basale is the base, where new cells are made.'],
      ['str', 'Living cube-shaped cells divide here, sitting on the basement membrane.', 'Stratum basale', 'Basale is the base, where new cells are made.'],
      ['der', 'The thin top 20% of the dermis has dermal papillae, Meissner\'s corpuscles, and capillary loops.', 'Papillary layer', 'The papillary layer is the thin, superficial one with the papillae.'],
      ['der', 'The deeper 80% of the dermis has dense fibers that give skin its strength, plus the glands and Pacinian corpuscles.', 'Reticular layer', 'The reticular layer is the thick, deeper one.'],
      ['lay', 'This layer has no blood vessels and is fed by vessels in the layer below it.', 'Epidermis', 'The epidermis is avascular.'],
      ['lay', 'This layer is vascular, has sense receptors and two layers, and gets its strength from collagen and elastin.', 'Dermis', 'That is the review clue for the dermis.'],
      ['lay', 'This layer is mostly fat, is not part of the skin, and acts as a shock absorber and insulator.', 'Hypodermis (subcutaneous layer)', 'The hypodermis is deep to the dermis.']
    ]
  });
  L.lifeprocs = sceneLab({
    id: 'lifeprocs', name: 'Signs of Life Scenes', emoji: '🌱', sec: 'apintro', sub: '8 scenes: anatomy or physiology, and the characteristics of life',
    lead: 'Read the scene and pick <b>anatomy or physiology</b>, or the <b>characteristic of life</b> it shows. Every answer tells you why.',
    plan: { ap: 2, life: 6 },
    groups: {
      ap: ['Anatomy', 'Physiology'],
      life: ['Maintain boundaries', 'Movement', 'Responsiveness', 'Growth', 'Reproduction', 'Respiration', 'Digestion', 'Absorption', 'Circulation', 'Metabolism', 'Excretion']
    },
    def: {
      'Anatomy': 'the study of structure (morphology): the shape and organization of body parts. What is it? What does it look like?',
      'Physiology': 'the study of function: how body parts work. What does it do?',
      'Maintain boundaries': 'keeping the inside separate from the outside, like the skin and the cell membrane.',
      'Movement': 'the body or its parts moving, as muscles pull.',
      'Responsiveness': 'sensing and reacting to change.',
      'Growth': 'more and bigger cells.',
      'Reproduction': 'making offspring.',
      'Respiration': 'getting oxygen, removing carbon dioxide, and releasing energy from food.',
      'Digestion': 'breaking food into simpler forms.',
      'Absorption': 'substances passing through membranes into body fluids.',
      'Circulation': 'substances moving around in body fluids.',
      'Metabolism': 'all the chemical reactions that build up or break down (also called assimilation).',
      'Excretion': 'getting rid of metabolic waste.'
    },
    items: [
      ['ap', 'You describe the shape of the stomach and where it sits in the body.', 'Anatomy', 'Describing shape and organization is structure.'],
      ['ap', 'You study how the stomach breaks food down.', 'Physiology', 'How something works is function.'],
      ['ap', 'The question is "What is it, and what does it look like?"', 'Anatomy', 'What it looks like is structure.'],
      ['ap', 'The question is "What does it do, and how does it work?"', 'Physiology', 'What it does is function.'],
      ['life', 'The skin and the cell membrane keep the inside of the body separate from the outside.', 'Maintain boundaries', 'Boundaries keep the inside and the outside apart.'],
      ['life', 'You pull your hand away from a hot pan after feeling the heat.', 'Responsiveness', 'Sensing a change and reacting to it is responsiveness.'],
      ['life', 'A child gets taller because the body makes more and bigger cells.', 'Growth', 'Growth is more and bigger cells.'],
      ['life', 'Parents have offspring.', 'Reproduction', 'Making offspring is reproduction.'],
      ['life', 'You take in oxygen, breathe out carbon dioxide, and release energy from food.', 'Respiration', 'Getting oxygen, removing carbon dioxide, and releasing energy is respiration.'],
      ['life', 'The stomach and intestines break food down into simpler forms.', 'Digestion', 'Breaking food into simpler forms is digestion.'],
      ['life', 'Nutrients pass through the intestine wall into the body fluids.', 'Absorption', 'Passing through membranes into body fluids is absorption.'],
      ['life', 'Blood carries oxygen and nutrients around the body.', 'Circulation', 'Substances moving in body fluids is circulation.'],
      ['life', 'All of the chemical reactions in the body, building up and breaking down.', 'Metabolism', 'Metabolism (assimilation) is all of the chemical reactions.'],
      ['life', 'The body gets rid of metabolic waste.', 'Excretion', 'Getting rid of waste is excretion.']
    ]
  });
})();

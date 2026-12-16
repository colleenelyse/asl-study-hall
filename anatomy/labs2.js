/* 2026-12-13 activities from the picture audit (Colleen: "keep building"; anatomy-materials/AUDIT.html section 6).
   They reuse the course pictures and their traced spots, so no new art is needed:
     skelbuild   Build a Skeleton (u3 skelmap): place 13 bones, then sort them axial / appendicular
     dirterms    Directional Terms Challenge (u1 orient): two regions glow, pick the term
     fracid      Fracture Identification (u32 bonebreak): name each break, then put repair in order
     motion      Muscle in Motion (u4 major): tap the prime mover, then its antagonist
     detective   Bone Detective (u3 skelmap): clues open one at a time, name the bone early for more points
   Every fact comes from the parts text in course-u1/u3/u32.js or the class notes (u1arena directional duels).
   Tap-tap play (tap a name, then a spot) so it works with a mouse, a finger, and the keyboard. */
(function () {
  var AN = window.AN = window.AN || {};
  var L = AN.labs = AN.labs || {};
  var NS = 'http' + ':' + '/' + '/www.w3.org/2000/svg';

  function pic(key) {
    var us = AN.units || [];
    for (var i = 0; i < us.length; i++) for (var j = 0; j < us[i].sections.length; j++) {
      var s = us[i].sections[j]; if (s.pics && s.pics[key]) return s.pics[key];
    }
    return null;
  }
  function spot(p, k) { for (var i = 0; i < p.spots.length; i++) if (p.spots[i][0] === k) return p.spots[i][1]; return ''; }
  function bbox(d) {
    var n = (d.match(/-?\d+(\.\d+)?/g) || []).map(Number), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (var i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
    return [x0, y0, x1, y1];
  }
  function area(d) { var b = bbox(d); return (b[2] - b[0]) * (b[3] - b[1]); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function $(h, s) { return h.querySelector(s); }
  function missing(host) { host.innerHTML = '<p>This activity could not find its picture. Please reload the page.</p>'; }

  /* ---------- 1. Build a Skeleton ---------- */
  L.skelbuild = {
    name: 'Build a Skeleton', emoji: '🦴', sec: 'skelmap', sub: 'Put 13 bones in place, then sort them axial or appendicular',
    lead: 'Tap a bone name, then tap where it goes on the skeleton (or tap the spot first, then the name). Each bone you place lights up. When the skeleton is built, sort every bone into the <b>axial</b> or <b>appendicular</b> skeleton.',
    run: function (host, k) {
      var p = pic('skeleton'); if (!p) return missing(host);
      var keys = Object.keys(p.parts), order = keys.slice().sort(function (a, b) { return area(spot(p, b)) - area(spot(p, a)); });
      var placed = {}, sel = null, selZone = null, miss = 0;
      function nm(key) { return p.parts[key][0]; }
      function svg() {
        var s = '<svg class="dia labsvg bsk" viewBox="0 0 ' + p.w + ' ' + p.h + '" role="group" aria-label="Skeleton to build"><defs>';
        order.forEach(function (key) { s += '<clipPath id="bsc-' + key + '"><path d="' + spot(p, key) + '"/></clipPath>'; });
        s += '</defs><image href="' + p.img + '" width="' + p.w + '" height="' + p.h + '" opacity="0.22"/>';
        order.forEach(function (key) { s += '<image class="bsrev" data-k="' + key + '" href="' + p.img + '" width="' + p.w + '" height="' + p.h + '" clip-path="url(#bsc-' + key + ')" style="display:none"/>'; });
        order.forEach(function (key, i) { s += '<path class="bsz" tabindex="0" role="button" aria-label="Empty spot ' + (i + 1) + '" data-k="' + key + '" d="' + spot(p, key) + '"/>'; });
        return s + '</svg>';
      }
      host.innerHTML = '<div class="labrow"><div class="labmain" style="max-width:340px;margin:0 auto">' + svg() + '</div>' +
        '<div class="actside"><div class="small" id="bsn">0 of ' + keys.length + ' bones placed</div><div class="actchips" id="bsl"></div><div class="labstep" id="bsm" aria-live="polite">Pick a bone name to start.</div></div></div>';
      var list = $(host, '#bsl'), msg = $(host, '#bsm');
      list.innerHTML = shuffle(keys).map(function (key) { return '<button type="button" class="chipbtn" data-k="' + key + '">' + k.esc(cap(nm(key))) + '</button>'; }).join('');
      function mark() {
        list.querySelectorAll('.chipbtn').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === sel); });
        host.querySelectorAll('.bsz').forEach(function (z) { z.classList.toggle('pick', z === selZone); });
      }
      function tryPlace() {
        if (!sel || !selZone) return mark();
        var want = sel, at = selZone.getAttribute('data-k');
        if (want === at) {
          placed[at] = true;
          $(host, '.bsrev[data-k="' + at + '"]').style.display = '';
          selZone.classList.add('done'); selZone.setAttribute('aria-label', cap(nm(at)) + ', placed');
          var b = list.querySelector('[data-k="' + at + '"]'); b.disabled = true; b.classList.add('done');
          msg.innerHTML = '✅ <b>' + k.esc(cap(nm(at))) + '</b>: ' + k.esc(p.parts[at][1]) + '.';
        } else {
          miss++;
          var z = selZone; z.classList.add('no'); setTimeout(function () { z.classList.remove('no'); }, 700);
          msg.innerHTML = '❌ Not there. Hint: the <b>' + k.esc(nm(want)) + '</b> is ' + k.esc(p.parts[want][1].replace(/^(axial|appendicular): /, '')) + '. Try another spot.';
        }
        sel = null; selZone = null; mark();
        var n = Object.keys(placed).length;
        $(host, '#bsn').textContent = n + ' of ' + keys.length + ' bones placed';
        if (n === keys.length) sortRound();
      }
      list.addEventListener('click', function (e) { var b = e.target.closest('.chipbtn'); if (!b || b.disabled) return; sel = b.getAttribute('data-k'); if (selZone) tryPlace(); else { msg.textContent = 'Now tap where the ' + nm(sel) + ' goes.'; mark(); } });
      function zoneHit(z) { if (z.classList.contains('done')) return; selZone = z; if (sel) tryPlace(); else { msg.textContent = 'Now tap the name of the bone that goes there.'; mark(); } }
      host.querySelectorAll('.bsz').forEach(function (z) {
        z.addEventListener('click', function () { zoneHit(z); });
        z.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoneHit(z); } });
      });

      function sortRound() {
        var q = shuffle(keys), i = 0, right = 0;
        host.querySelectorAll('.bsz').forEach(function (z) { z.removeAttribute('tabindex'); z.style.pointerEvents = 'none'; });
        var side = $(host, '.actside');
        side.innerHTML = '<div class="labstep"><b>Skeleton built' + (miss ? ' (' + miss + ' wrong tr' + (miss === 1 ? 'y' : 'ies') + ')' : ' with no mistakes') + '!</b> Round 2: the glowing bone belongs to which skeleton?</div>' +
          '<div class="small" id="srn"></div><div class="choices one" id="src"></div><div class="labstep" id="srm" aria-live="polite"></div><div class="labctl" id="srx"></div>';
        function ans(key) { var t = p.parts[key][1]; return /^axial/.test(t) ? 'axial' : /^appendicular/.test(t) ? 'appendicular' : 'both'; }
        function show() {
          host.querySelectorAll('.bsz').forEach(function (z) { z.classList.remove('pick'); });
          if (i >= q.length) {
            $(host, '#src').innerHTML = ''; $(host, '#srn').textContent = '';
            $(host, '#srm').innerHTML = '<b>' + right + ' of ' + q.length + ' sorted right.</b> The axial skeleton is the center line (skull, vertebral column, bony thorax). The appendicular skeleton is the limbs and the girdles that attach them.';
            $(host, '#srx').innerHTML = '<button type="button" class="btn primary" id="again">↻ Build it again</button>';
            $(host, '#again').onclick = function () { L.skelbuild.run(host, k); };
            return;
          }
          var key = q[i];
          host.querySelector('.bsz[data-k="' + key + '"]').classList.add('pick');
          $(host, '#srn').textContent = 'Bone ' + (i + 1) + ' of ' + q.length + ': ' + cap(nm(key));
          $(host, '#src').innerHTML = [['axial', 'Axial'], ['appendicular', 'Appendicular'], ['both', 'Some of each']].map(function (c) { return '<button type="button" class="choice" data-a="' + c[0] + '">' + c[1] + '</button>'; }).join('');
          $(host, '#srx').innerHTML = '';
          $(host, '#src').querySelectorAll('.choice').forEach(function (b) {
            b.onclick = function () {
              var a = ans(key), ok = b.getAttribute('data-a') === a;
              if (ok) right++;
              $(host, '#src').querySelectorAll('.choice').forEach(function (x) { x.disabled = true; x.classList.add(x.getAttribute('data-a') === a ? 'right' : x === b ? 'wrong' : 'dim'); });
              $(host, '#srm').innerHTML = (ok ? '✅ Yes. ' : '❌ Not quite. ') + '<b>' + k.esc(cap(nm(key))) + '</b>: ' + k.esc(p.parts[key][1]) + '.';
              $(host, '#srx').innerHTML = '<button type="button" class="btn primary" id="srnext">Next ▶</button>';
              var nb = $(host, '#srnext'); nb.onclick = function () { i++; show(); }; nb.focus();
            };
          });
        }
        show();
      }
    }
  };

  /* ---------- 2. Directional Terms Challenge ---------- */
  var DEF = {
    superior: 'toward the head, or above', inferior: 'away from the head, or below',
    anterior: 'toward the front of the body', posterior: 'toward the back of the body',
    medial: 'toward the midline of the body', lateral: 'away from the midline, toward the side',
    proximal: 'closer to where an arm or leg attaches to the trunk', distal: 'farther from where an arm or leg attaches to the trunk'
  };
  var OPP = { superior: 'inferior', inferior: 'superior', anterior: 'posterior', posterior: 'anterior', medial: 'lateral', lateral: 'medial', proximal: 'distal', distal: 'proximal' };
  // [A (front|back : key), B, correct term, kind]  kind: trunk | limb | ml | ap
  var DQ = [
    ['f:ceph', 'f:cerv', 'superior', 'trunk'], ['f:cerv', 'f:thor', 'superior', 'trunk'], ['f:abd', 'f:thor', 'inferior', 'trunk'], ['f:thor', 'f:abd', 'superior', 'trunk'],
    ['f:cerv', 'f:cranial', 'inferior', 'trunk'], ['b:dors', 'b:cerv', 'inferior', 'trunk'],
    ['f:brach', 'f:antebrach', 'proximal', 'limb'], ['f:antebrach', 'f:brach', 'distal', 'limb'], ['f:palm', 'f:antecub', 'distal', 'limb'], ['f:antecub', 'f:palm', 'proximal', 'limb'],
    ['f:fem', 'f:pat', 'proximal', 'limb'], ['f:ped', 'f:pat', 'distal', 'limb'], ['f:tars', 'f:fem', 'distal', 'limb'], ['b:popl', 'b:calc', 'proximal', 'limb'], ['b:sural', 'b:fem', 'distal', 'limb'],
    ['f:thor', 'f:axil', 'medial', 'ml'], ['f:axil', 'f:thor', 'lateral', 'ml'], ['f:brach', 'f:thor', 'lateral', 'ml'], ['f:abd', 'f:antebrach', 'medial', 'ml'], ['f:antebrach', 'f:abd', 'lateral', 'ml'],
    ['f:pat', 'b:popl', 'anterior', 'ap'], ['b:popl', 'f:pat', 'posterior', 'ap'], ['f:antecub', 'b:olec', 'anterior', 'ap'], ['b:olec', 'f:antecub', 'posterior', 'ap'],
    ['f:thor', 'b:dors', 'anterior', 'ap'], ['b:dors', 'f:thor', 'posterior', 'ap'], ['f:palm', 'b:metacarp', 'anterior', 'ap']
  ];
  var CHOICES = { trunk: ['superior', 'inferior', 'proximal', 'distal'], limb: ['proximal', 'distal', 'anterior', 'posterior'], ml: ['medial', 'lateral', 'anterior', 'posterior'], ap: ['anterior', 'posterior', 'medial', 'lateral'] };
  L.dirterms = {
    name: 'Directional Terms Challenge', emoji: '🧭', sec: 'orient', sub: 'Two regions glow: which direction word fits?',
    lead: 'Two regions glow on the body, one <b style="color:#f5c537">gold</b> and one <b style="color:#5ec8ff">blue</b>. Finish the sentence with the right direction word. Remember: the body is in <b>anatomical position</b> (standing, facing you, palms forward), and <b>proximal and distal</b> are used for the arms and legs.',
    run: function (host, k) {
      var F = pic('bodyfront'), B = pic('bodyback'); if (!F || !B) return missing(host);
      var qs = shuffle(DQ).slice(0, 10), i = 0, right = 0;
      function part(code) { var v = code.split(':'), p = v[0] === 'f' ? F : B; return { p: p, k: v[1], v: v[0], name: p.parts[v[1]][0], what: p.parts[v[1]][1] }; }
      function body(p, label, hl) {
        var s = '<svg class="dia labsvg" viewBox="0 0 ' + p.w + ' ' + p.h + '" role="img" aria-label="' + label + '"><image href="' + p.img + '" width="' + p.w + '" height="' + p.h + '"/>';
        hl.forEach(function (h) { s += '<path d="' + spot(p, h[0]) + '" fill="' + h[1] + '" fill-opacity="0.55" stroke="' + h[1] + '" stroke-width="5"/>'; });
        return s + '</svg>';
      }
      host.innerHTML = '<div class="labrow"><div class="labmain dtpics" id="dtp"></div><div class="actside"><div class="small" id="dtn"></div><p class="dtq" id="dtq"></p><div class="choices one" id="dtc"></div><div class="labstep" id="dtm" aria-live="polite"></div><div class="labctl" id="dtx"></div></div></div>';
      function show() {
        if (i >= qs.length) {
          $(host, '#dtp').innerHTML = ''; $(host, '#dtc').innerHTML = ''; $(host, '#dtn').textContent = '';
          $(host, '#dtq').innerHTML = '<b>' + right + ' of ' + qs.length + ' right.</b>';
          $(host, '#dtm').innerHTML = 'Pairs to remember: superior/inferior, anterior/posterior, medial/lateral, proximal/distal. (Superficial and deep are about how close to the body surface something is, like skin and muscle.)';
          $(host, '#dtx').innerHTML = '<button type="button" class="btn primary" id="again">↻ New set of 10</button>';
          $(host, '#again').onclick = function () { L.dirterms.run(host, k); };
          return;
        }
        var q = qs[i], A = part(q[0]), Bp = part(q[1]), t = q[2];
        var hf = [], hb = [];
        [[A, '#f5c537'], [Bp, '#5ec8ff']].forEach(function (x) { (x[0].v === 'f' ? hf : hb).push([x[0].k, x[1]]); });
        var showBack = hb.length > 0;
        $(host, '#dtp').innerHTML = '<div class="dtrow"><figure><figcaption class="small">Front</figcaption>' + body(F, 'Body, front view', hf) + '</figure>' + (showBack ? '<figure><figcaption class="small">Back</figcaption>' + body(B, 'Body, back view', hb) + '</figure>' : '') + '</div>';
        $(host, '#dtn').textContent = 'Question ' + (i + 1) + ' of ' + qs.length;
        $(host, '#dtq').innerHTML = 'The <b style="color:#f5c537">' + k.esc(A.name) + '</b> (' + k.esc(A.what) + ') is ______ to the <b style="color:#5ec8ff">' + k.esc(Bp.name) + '</b> (' + k.esc(Bp.what) + ').';
        var cs = shuffle(CHOICES[q[3]]);
        $(host, '#dtc').innerHTML = cs.map(function (c) { return '<button type="button" class="choice" data-a="' + c + '">' + cap(c) + '</button>'; }).join('');
        $(host, '#dtm').innerHTML = ''; $(host, '#dtx').innerHTML = '';
        $(host, '#dtc').querySelectorAll('.choice').forEach(function (b) {
          b.onclick = function () {
            var c = b.getAttribute('data-a'), ok = c === t, why;
            if (ok) { right++; why = '✅ Yes. <b>' + cap(t) + '</b> means ' + DEF[t] + '.'; }
            else if (c === OPP[t]) why = '❌ That is backward. <b>' + cap(c) + '</b> means ' + DEF[c] + '. Here the gold region is <b>' + t + '</b> to the blue one (' + DEF[t] + ').';
            else if ((c === 'proximal' || c === 'distal') && q[3] === 'trunk') why = '❌ <b>Proximal and distal</b> are only for the arms and legs. On the head and trunk, use <b>superior</b> and <b>inferior</b>. Answer: <b>' + t + '</b>.';
            else if ((c === 'anterior' || c === 'posterior') && q[3] !== 'ap') why = '❌ Both regions are on the same side (front or back) of the body, so anterior and posterior do not compare them. <b>' + cap(t) + '</b> means ' + DEF[t] + '.';
            else if ((c === 'medial' || c === 'lateral') && q[3] === 'ap') why = '❌ These two are the front and the back of the same spot, so medial and lateral do not fit. <b>' + cap(t) + '</b> means ' + DEF[t] + '.';
            else why = '❌ <b>' + cap(c) + '</b> means ' + DEF[c] + '. Answer: <b>' + t + '</b> (' + DEF[t] + ').';
            $(host, '#dtc').querySelectorAll('.choice').forEach(function (x) { x.disabled = true; x.classList.add(x.getAttribute('data-a') === t ? 'right' : x === b ? 'wrong' : 'dim'); });
            $(host, '#dtm').innerHTML = why + ' ' + k.say(why.replace(/<[^>]+>/g, '').replace(/[✅❌]/g, ''));
            $(host, '#dtx').innerHTML = '<button type="button" class="btn primary" id="dtnext">Next ▶</button>';
            var nb = $(host, '#dtnext'); nb.onclick = function () { i++; show(); }; nb.focus();
          };
        });
      }
      show();
    }
  };

  /* ---------- 3. Fracture Identification ---------- */
  L.fracid = {
    name: 'Fracture Identification', emoji: '🩻', sec: 'bonebreak', sub: 'Name each break, then put the repair steps in order',
    lead: 'Round 1: one broken bone at a time. Name the kind of fracture. Round 2: put the four steps of <b>fracture repair</b> in order.',
    run: function (host, k) {
      var F = pic('fracturetypes'), R = pic('fracturerepair'); if (!F || !R) return missing(host);
      var fk = shuffle(Object.keys(F.parts)), i = 0, right = 0;
      function crop(p, k2, padX, full) {
        var b = bbox(spot(p, k2)), x0 = Math.max(0, b[0] - padX), x1 = Math.min(p.w, b[2] + padX), y0 = full ? 0 : Math.max(0, b[1] - 20), y1 = full ? p.h : Math.min(p.h, b[3] + 20);
        return '<svg class="dia labsvg" viewBox="' + x0 + ' ' + y0 + ' ' + (x1 - x0) + ' ' + (y1 - y0) + '" role="img" aria-label="A broken bone"><image href="' + p.img + '" width="' + p.w + '" height="' + p.h + '"/></svg>';
      }
      host.innerHTML = '<div class="labrow"><div class="labmain fxpic" id="fxp"></div><div class="actside"><div class="small" id="fxn"></div><div class="choices one" id="fxc"></div><div class="labstep" id="fxm" aria-live="polite"></div><div class="labctl" id="fxx"></div></div></div>';
      function nm(key) { return F.parts[key][0]; }
      function show() {
        if (i >= fk.length) return repair();
        var key = fk[i];
        $(host, '#fxp').innerHTML = '<div style="max-width:220px;margin:0 auto">' + crop(F, key, 12, false) + '</div>';
        $(host, '#fxn').textContent = 'Break ' + (i + 1) + ' of ' + fk.length + ': what kind of fracture is this?';
        var cs = shuffle([key].concat(shuffle(fk.filter(function (x) { return x !== key; })).slice(0, 3)));
        $(host, '#fxc').innerHTML = cs.map(function (c) { return '<button type="button" class="choice" data-a="' + c + '">' + k.esc(cap(nm(c))) + '</button>'; }).join('');
        $(host, '#fxm').innerHTML = ''; $(host, '#fxx').innerHTML = '';
        $(host, '#fxc').querySelectorAll('.choice').forEach(function (b) {
          b.onclick = function () {
            var c = b.getAttribute('data-a'), ok = c === key;
            if (ok) right++;
            var why = ok ? '✅ Yes. A <b>' + k.esc(nm(key)) + '</b> is ' + k.esc(F.parts[key][1]) + '.'
              : '❌ A <b>' + k.esc(nm(c)) + '</b> is ' + k.esc(F.parts[c][1]) + '. This one is a <b>' + k.esc(nm(key)) + '</b>: ' + k.esc(F.parts[key][1]) + '.';
            $(host, '#fxc').querySelectorAll('.choice').forEach(function (x) { x.disabled = true; x.classList.add(x.getAttribute('data-a') === key ? 'right' : x === b ? 'wrong' : 'dim'); });
            $(host, '#fxm').innerHTML = why + ' ' + k.say(why.replace(/<[^>]+>/g, '').replace(/[✅❌]/g, ''));
            $(host, '#fxx').innerHTML = '<button type="button" class="btn primary" id="fxnext">Next ▶</button>';
            var nb = $(host, '#fxnext'); nb.onclick = function () { i++; show(); }; nb.focus();
          };
        });
      }
      function repair() {
        var steps = Object.keys(R.parts), got = 0, slips = 0;   // parts are in order: step 1 .. step 4
        host.innerHTML = '<div class="labstep"><b>Round 1: ' + right + ' of ' + fk.length + ' right.</b> Round 2: tap the four repair pictures in order, step 1 first.</div>' +
          '<div class="fxgrid" id="fxg"></div><div class="labstep" id="fxr" aria-live="polite"></div><div class="labctl" id="fxy"></div>';
        var cards = shuffle(steps);
        $(host, '#fxg').innerHTML = cards.map(function (s2) {
          var b = bbox(spot(R, s2)), cx = (b[0] + b[2]) / 2, x0 = Math.max(0, cx - 170);
          return '<button type="button" class="fxcard" data-s="' + s2 + '"><svg class="dia labsvg" viewBox="' + x0 + ' 0 340 ' + R.h + '" role="img" aria-label="A stage of bone repair"><image href="' + R.img + '" width="' + R.w + '" height="' + R.h + '"/></svg><span class="fxnum"></span></button>';
        }).join('');
        $(host, '#fxg').querySelectorAll('.fxcard').forEach(function (b) {
          b.onclick = function () {
            if (b.disabled) return;
            var s2 = b.getAttribute('data-s'), want = steps[got];
            if (s2 === want) {
              got++; b.disabled = true; b.classList.add('done'); $(b, '.fxnum').textContent = got;
              $(host, '#fxr').innerHTML = '✅ Step ' + got + ': <b>' + k.esc(R.parts[s2][0]) + '</b>. ' + k.esc(cap(R.parts[s2][1].replace(/^step \d: /, ''))) + '.';
              if (got === steps.length) {
                $(host, '#fxr').innerHTML += '<br><b>Repair in order' + (slips ? ' (' + slips + ' slip' + (slips === 1 ? '' : 's') + ')' : ' with no slips') + '!</b> Hematoma → fibrocartilage callus → bony callus → remodeling.';
                $(host, '#fxy').innerHTML = '<button type="button" class="btn primary" id="again">↻ Play again</button>';
                $(host, '#again').onclick = function () { L.fracid.run(host, k); };
              }
            } else {
              slips++; b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 700);
              $(host, '#fxr').innerHTML = '❌ That picture is the <b>' + k.esc(R.parts[s2][0]) + '</b> (' + k.esc(R.parts[s2][1]) + '). Which comes at step ' + (got + 1) + '?';
            }
          };
        });
      }
      show();
    }
  };

  /* ---------- 4. Muscle in Motion (Unit 4, major muscles) ----------
     Moves, prime movers, and antagonists come from AN.muscles (data.js: does, anti, g). */
  var MOVES = [
    ['Lift your arm out to the side, like making a snow angel.', 'abduction', ['delt'], ['lat']],
    ['Pull your arm down to your side, like pulling down on a rope.', 'adduction', ['lat'], ['delt']],
    ['Bend your elbow, like a biceps curl.', 'flexion', ['biceps'], ['triceps']],
    ['Straighten your elbow, like pushing up from a push-up.', 'extension', ['triceps'], ['biceps']],
    ['Move your thigh out to the side, like a big side step.', 'abduction', ['glutmed'], ['addlong']],
    ['Squeeze your thighs together.', 'adduction', ['addlong'], ['glutmed']],
    ['Straighten your knee, like kicking a ball.', 'extension', ['rectfem', 'vastlat', 'vastmed', 'vastint'], ['bicfem', 'semit', 'semim']],
    ['Bend your knee, bringing your heel toward your buttock.', 'flexion', ['bicfem', 'semit', 'semim'], ['rectfem', 'vastlat', 'vastmed', 'vastint']],
    ['Pull your toes up toward your shin.', 'dorsiflexion', ['tibant'], ['gastroc', 'soleus']],
    ['Point your toes, like standing on tiptoe.', 'plantar flexion', ['gastroc'], ['tibant']]
  ];
  L.motion = {
    name: 'Muscle in Motion', emoji: '🏃', sec: 'major', sub: 'Watch a move, tap the muscle that does it and the one that relaxes',
    lead: 'Watch the move. First tap the <b>prime mover</b> (the main muscle that does it) on the front or back body. Then tap its <b>antagonist</b>, the muscle that relaxes and stretches so the move can happen.',
    run: function (host, k) {
      if (!AN.muscles || !AN.art || !AN.art.body) return missing(host);
      var MUS = {}; AN.muscles.forEach(function (m) { MUS[m.id] = m; });
      var qs = shuffle(MOVES), i = 0, firstTry = 0, step = 0, tries = 0;
      host.innerHTML = '<div class="labrow"><div class="labmain mmpics"><div class="dtrow"><figure><figcaption class="small">Front</figcaption><div id="mmf"></div></figure><figure><figcaption class="small">Back</figcaption><div id="mmb"></div></figure></div></div>' +
        '<div class="actside"><div class="small" id="mmn"></div><div class="mmmove" id="mmv"></div><p class="dtq" id="mmq"></p><div class="labstep" id="mmm" aria-live="polite"></div><div class="labctl" id="mmx"></div></div></div>';
      function draw() { $(host, '#mmf').innerHTML = AN.art.body('f', { labels: false }); $(host, '#mmb').innerHTML = AN.art.body('b', { labels: false }); }
      function mark(ids, cls) { ids.forEach(function (id) { host.querySelectorAll('.mus[data-p="' + id + '"]').forEach(function (g) { g.classList.add(cls); }); }); }
      function names(ids) { var seen = {}, o = []; ids.forEach(function (id) { var m = MUS[id]; if (!m) return; var n = m.g === 'quad' ? 'quadriceps' : m.g === 'ham' ? 'hamstrings' : m.name; if (!seen[n]) { seen[n] = 1; o.push(n); } }); return o.join(' / '); }
      function who(ids) { return ids.length > 1 || /quadriceps|hamstrings| \/ /.test(names(ids)) ? 'This muscle group' : 'This muscle'; }
      function show() {
        if (i >= qs.length) {
          $(host, '#mmv').innerHTML = ''; $(host, '#mmn').textContent = '';
          $(host, '#mmq').innerHTML = '<b>' + firstTry + ' of ' + (qs.length * 2) + ' taps right on the first try.</b>';
          $(host, '#mmm').innerHTML = 'Muscles work in pairs: when the <b>prime mover</b> contracts, its <b>antagonist</b> relaxes. For the opposite move, they switch jobs.';
          $(host, '#mmx').innerHTML = '<button type="button" class="btn primary" id="again">↻ Play again</button>';
          $(host, '#again').onclick = function () { L.motion.run(host, k); };
          return;
        }
        var q = qs[i]; step = 0; tries = 0; draw();
        $(host, '#mmn').textContent = 'Move ' + (i + 1) + ' of ' + qs.length;
        var anim = /thigh|knee/.test(q[0]) ? '' : '<div style="max-width:170px;margin:0 auto">' + AN.art.move(q[1]) + '</div>';
        $(host, '#mmv').innerHTML = anim + '<div class="' + (anim ? 'small' : 'mmword') + '" style="text-align:center">' + (anim ? '' : 'The move: ') + cap(q[1]) + '</div>';
        $(host, '#mmq').innerHTML = q[0] + '<br><b>Step 1:</b> tap the <b>prime mover</b>.';
        $(host, '#mmm').innerHTML = ''; $(host, '#mmx').innerHTML = '';
      }
      function tap(id) {
        if (i >= qs.length || step > 1) return;
        var q = qs[i], want = step === 0 ? q[2] : q[3], m = MUS[id];
        if (!m) return;
        host.querySelectorAll('.mus.wrong').forEach(function (g) { g.classList.remove('wrong'); });
        if (want.indexOf(id) >= 0) {
          if (!tries) firstTry++;
          mark(want, step === 0 ? 'right' : 'hl');
          if (step === 0) {
            $(host, '#mmm').innerHTML = '✅ Yes: the <b>' + k.esc(names(want)) + '</b>. ' + who(want) + ' ' + k.esc(MUS[want[0]].does.replace(/ \((prime mover|synergist)\)/, '')) + '.';
            $(host, '#mmq').innerHTML = q[0] + '<br><b>Step 2:</b> now tap its <b>antagonist</b>, the muscle that relaxes.';
            step = 1; tries = 0;
          } else {
            $(host, '#mmm').innerHTML += '<br>✅ Yes: the <b>' + k.esc(names(want)) + '</b>. ' + who(want) + ' relaxes and stretches. Its own job is the opposite move: it ' + k.esc(MUS[want[0]].does.replace(/ \((prime mover|synergist)\)/, '')) + '.';
            step = 2;
            $(host, '#mmx').innerHTML = '<button type="button" class="btn primary" id="mmnext">Next move ▶</button>';
            var nb = $(host, '#mmnext'); nb.onclick = function () { i++; show(); }; nb.focus();
          }
          return;
        }
        tries++;
        mark([id], 'wrong');
        var msg;
        if (step === 0 && q[3].indexOf(id) >= 0) msg = 'That is the <b>antagonist</b>: it relaxes during this move. Which muscle pulls to make it happen?';
        else if (step === 1 && q[2].indexOf(id) >= 0) msg = 'That is the prime mover you already found. Which muscle on the <b>other side</b> of the joint relaxes?';
        else if (m.g && MUS[want[0]] && m.g === MUS[want[0]].g) msg = 'Close: the <b>' + k.esc(m.name) + '</b> helps with this move (a <b>synergist</b>), but it is not the main one. Try again.';
        else msg = 'That is the <b>' + k.esc(m.name) + '</b>: it ' + k.esc(m.does.replace(/ \((prime mover|synergist)\)/, '')) + '. Try again.';
        if (tries >= 3) { mark(want, 'hl'); msg += ' <b>Hint:</b> the glowing muscle is the answer. Tap it.'; }
        $(host, '#mmm').innerHTML = (step === 1 ? $(host, '#mmm').innerHTML.split('<br>❌')[0] + '<br>' : '') + '❌ ' + msg;
      }
      host.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.mus'); if (g) tap(g.getAttribute('data-p')); });
      show();
    }
  };
  /* ---------- 5. Bone Detective (u3 skelmap) ----------
     [name, picture key, spots to light, what it is, four clues from vague to specific]; facts from the u3 / u32 parts text. */
  var CASES = [
    ['humerus', 'skeleton', ['humerus'], 'the one bone of the arm', ['I am part of the <b>appendicular</b> skeleton.', 'I am a <b>long bone</b>: a shaft with two ends.', 'My round head fits into the shallow <b>glenoid cavity</b>.', 'I have a <b>deltoid tuberosity</b>, a <b>capitulum</b>, and a <b>trochlea</b>.']],
    ['radius', 'radiusulna', ['radius'], 'the forearm bone on the thumb side', ['I am part of the <b>appendicular</b> skeleton.', 'I am a <b>long bone</b> with a partner right beside me.', 'An <b>interosseous membrane</b> ties me to my partner. I am on the <b>thumb side</b>.', 'My head is shaped like a disc, and the <b>biceps</b> attaches to my tuberosity.']],
    ['ulna', 'radiusulna', ['ulna'], 'the forearm bone on the little-finger side', ['I am part of the <b>appendicular</b> skeleton.', 'I am a <b>long bone</b> with a partner right beside me.', 'An <b>interosseous membrane</b> ties me to my partner. I am on the <b>little-finger side</b>.', 'My <b>olecranon</b> is the point of the elbow, and my <b>trochlear notch</b> grips the trochlea.']],
    ['clavicle', 'skeleton', ['clavicle'], 'the collarbone', ['I am part of the <b>appendicular</b> skeleton.', 'I belong to the <b>pectoral girdle</b>.', 'I have a gentle <b>S shape</b>.', 'I run from the <b>manubrium</b> to the <b>acromion</b>.']],
    ['scapula', 'skeletonback', ['scapula'], 'the shoulder blade', ['I am part of the <b>appendicular</b> skeleton.', 'I belong to the <b>pectoral girdle</b>.', 'You see me best from the <b>back</b>. A ridge called a spine crosses me.', 'I have an <b>acromion</b>, a <b>coracoid process</b>, and a <b>glenoid cavity</b>.']],
    ['sternum', 'thorax', ['manubrium', 'body', 'xiphoid'], 'the breastbone', ['I am part of the <b>axial</b> skeleton.', 'I am in the <b>bony thorax</b>.', '<b>Costal cartilage</b> joins the true ribs to me.', 'My three parts are the <b>manubrium</b>, the body, and the <b>xiphoid process</b>.']],
    ['sacrum', 'skeletonback', ['sacrum'], 'five fused vertebrae at the back of the pelvis', ['I am part of the <b>axial</b> skeleton.', 'I help form the <b>pelvis</b>.', 'I am made of <b>five fused vertebrae</b>.', 'I meet the ilium at the <b>sacroiliac joint</b>, and the coccyx is just below me.']],
    ['hip bone (coxa)', 'skeletonback', ['hip'], 'the ilium, ischium, and pubis fused together', ['I am part of the <b>appendicular</b> skeleton.', 'I am an <b>irregular bone</b>: my odd shape fits no other group.', 'I formed when <b>three bones fused</b>.', 'I have the <b>acetabulum</b> and the <b>obturator foramen</b>, the largest foramen in the skeleton.']],
    ['femur', 'skeleton', ['femur'], 'the one bone of the thigh', ['I am part of the <b>appendicular</b> skeleton.', 'I am a <b>long bone</b>: a shaft with two ends.', 'My ball-shaped head fits into the <b>acetabulum</b>.', 'I have a <b>greater</b> and a <b>lesser trochanter</b>.']],
    ['patella', 'skeleton', ['patella'], 'the kneecap', ['I am part of the <b>appendicular</b> skeleton.', 'I am <b>small</b>.', 'I sit <b>inside a tendon</b>.', 'I am a <b>sesamoid bone</b> in front of the knee.']],
    ['tibia', 'tibia', ['tibia'], 'the shinbone, the medial leg bone', ['I am part of the <b>appendicular</b> skeleton.', 'I am a <b>long bone</b> with a partner right beside me.', 'I am the <b>medial</b> one of the pair, and I meet the femur.', 'My <b>medial malleolus</b> is the inner ankle bump.']],
    ['fibula', 'tibia', ['fibula'], 'the thin lateral leg bone', ['I am part of the <b>appendicular</b> skeleton.', 'I am a <b>long bone</b> with a partner right beside me.', 'I am thin, and I <b>carry no weight</b>.', 'My <b>lateral malleolus</b> is the outer ankle bump.']],
    ['calcaneus', 'foot', ['calcaneus'], 'the heel bone', ['I am part of the <b>appendicular</b> skeleton.', 'I am a <b>short bone</b>, mostly spongy inside.', 'I am one of the <b>tarsals</b>.', 'I am the <b>heel bone</b>, below the talus.']]
  ];
  L.detective = {
    name: 'Bone Detective', emoji: '🕵️', sec: 'skelmap', sub: 'Open clues one at a time and name the mystery bone',
    lead: 'A mystery bone gives you up to four clues, from vague to specific. Name it early for more points: <b>4 points</b> with one clue open, down to <b>1 point</b> with all four. A wrong guess opens the next clue.',
    run: function (host, k) {
      var qs = shuffle(CASES).slice(0, 8), names = CASES.map(function (c) { return c[0]; }).sort(), i = 0, score = 0, open, out, done;
      host.innerHTML = '<div class="labrow"><div class="labmain"><div class="small" id="bdn"></div><ol class="bdclues" id="bdc" aria-live="polite"></ol><div class="labctl" id="bdo"></div></div>' +
        '<div class="actside"><div class="small"><b>The suspects</b></div><div class="actchips" id="bds"></div><div class="labstep" id="bdm" aria-live="polite"></div><div class="labctl" id="bdx"></div><div id="bdp"></div></div></div>';
      function art(c) {
        var p = pic(c[1]); if (!p) return '';
        var b = [1e9, 1e9, -1e9, -1e9];
        p.spots.forEach(function (z) { if (c[2].indexOf(z[0]) < 0) return; var t = bbox(z[1]); b = [Math.min(b[0], t[0]), Math.min(b[1], t[1]), Math.max(b[2], t[2]), Math.max(b[3], t[3])]; });
        var pad = Math.max((b[2] - b[0]) * 0.35, (b[3] - b[1]) * 0.35, p.w * 0.12), x = Math.max(0, b[0] - pad), y = Math.max(0, b[1] - pad), w = Math.min(p.w, b[2] + pad) - x, h = Math.min(p.h, b[3] + pad) - y;
        return '<svg class="labsvg bdpic" viewBox="' + [x, y, w, h].join(' ') + '" role="img" aria-label="' + k.esc(p.name + ': the ' + c[0] + ' is lit up') + '"><image href="' + p.img + '" width="' + p.w + '" height="' + p.h + '"/>' +
          p.spots.filter(function (z) { return c[2].indexOf(z[0]) >= 0; }).map(function (z) { return '<path d="' + z[1] + '" fill="rgba(245,197,55,.5)" stroke="#f5c537" stroke-width="' + Math.max(1, w / 200) + '"/>'; }).join('') + '</svg>';
      }
      function clues() {
        $(host, '#bdc').innerHTML = qs[i][4].map(function (t, n) { return n < open ? '<li>' + t + '</li>' : '<li class="shut">Clue ' + (n + 1) + ' is closed</li>'; }).join('');
        $(host, '#bdo').innerHTML = !done && open < 4 ? '<button type="button" class="btn" id="bdmore">🔍 Open another clue (then worth ' + (4 - open) + ')</button>' : '';
        if ($(host, '#bdmore')) $(host, '#bdmore').onclick = function () { open++; clues(); if ($(host, '#bdmore')) $(host, '#bdmore').focus(); };
      }
      function sus() {
        $(host, '#bds').innerHTML = names.map(function (n) { var x = out.indexOf(n) >= 0; return '<button type="button" class="btn sm' + (done && n === qs[i][0] ? ' bdyes' : x ? ' bdno' : '') + '" data-n="' + k.esc(n) + '"' + (x || done ? ' disabled' : '') + '>' + k.esc(cap(n)) + '</button>'; }).join('');
        host.querySelectorAll('#bds button').forEach(function (b) { b.onclick = function () { guess(b.getAttribute('data-n')); }; });
      }
      function show() { open = 1; out = []; done = false; $(host, '#bdn').textContent = 'Case ' + (i + 1) + ' of ' + qs.length + ' · ' + score + ' points'; $(host, '#bdp').innerHTML = ''; $(host, '#bdm').innerHTML = ''; $(host, '#bdx').innerHTML = ''; clues(); sus(); }
      function finish(pts, lead) {
        var c = qs[i], msg = lead + 'the <b>' + k.esc(c[0]) + '</b>, ' + c[3] + '.' + (pts ? ' <b>+' + pts + '</b>' : '');
        done = true; score += pts; open = 4; clues(); sus();
        $(host, '#bdn').textContent = 'Case ' + (i + 1) + ' of ' + qs.length + ' · ' + score + ' points';
        if (window.innerWidth > 800) $(host, '.labmain').appendChild($(host, '#bdp'));   // under the clues; on a phone it stays under Next
        $(host, '#bdp').innerHTML = art(c);
        $(host, '#bdm').innerHTML = msg + ' ' + k.say(msg.replace(/<[^>]+>/g, '').replace(/[✅❌]/g, ''));
        $(host, '#bdx').innerHTML = '<button type="button" class="btn primary" id="bdnext">' + (i + 1 < qs.length ? 'Next case ▶' : 'See my score ▶') + '</button>';
        $(host, '#bdnext').onclick = function () { i++; if (i < qs.length) show(); else end(); };
        $(host, '#bdnext').focus();
      }
      function guess(n) {
        if (done) return;
        if (n === qs[i][0]) return finish(5 - open, '✅ Case closed. It is ');
        if (open === 4) return finish(0, '❌ Not the ' + k.esc(n) + '. The mystery bone is ');
        var g = CASES.filter(function (c) { return c[0] === n; })[0];
        out.push(n); open++; clues(); sus();
        $(host, '#bdm').innerHTML = '❌ Not the <b>' + k.esc(n) + '</b>. That is ' + g[3] + '. Clue ' + open + ' just opened.';
      }
      function end() {
        host.innerHTML = '<p class="dtq"><b>' + score + ' of ' + (qs.length * 4) + ' points.</b></p><p>Shape and location narrow the list. The <b>markings</b> settle it, so those are the best clues to memorize.</p><div class="labctl"><button type="button" class="btn primary" id="again">↻ New set of cases</button></div>';
        $(host, '#again').onclick = function () { L.detective.run(host, k); };
        $(host, '#again').focus();
      }
      show();
    }
  };
})();

/* 2026-12-13 activities from the picture audit (Colleen: "keep building"; anatomy-materials/AUDIT.html section 6).
   They reuse the course pictures and their traced spots, so no new art is needed:
     skelbuild   Build a Skeleton (u3 skelmap): place 13 bones, then sort them axial / appendicular
     dirterms    Directional Terms Challenge (u1 orient): two regions glow, pick the term
     fracid      Fracture Identification (u32 bonebreak): name each break, then put repair in order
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
})();

/* asl.cool student kit: the Arcade (2026-12-11). Two solo games that run on ANY site's multiple-choice questions.
   First built for the permit course (dmv/solo.js); this is the shared version every site can use.
     🏎️ Drag Strip: race 3 computer cars. Right answers drive you forward; 3 in a row = turbo; Nitro is a risk.
     🎁 Mystery Cones: 10 questions; every right answer lifts a cone (points, double, lose half, swap with the leader).
   KARC.mount(el, o)
     o.game      'drag' | 'cones'
     o.items     [{ q, c: [choices], a: index of the right choice, why: why the right answer is right, whys: [why for each choice] (optional), pic: image URL or html (optional), keep: true = don't shuffle choices }]
                 Choices are shuffled every time ("All of the above" style choices stay last).
     o.title     what the questions are about, e.g. 'Unit 3: Ecology'
     o.back      ['#u/3', 'Unit 3']  where Return goes
     o.other     href of the other arcade game for the same questions (optional; shown on the results screen)
     o.readAloud true = show the 🔊 Read Aloud button (uses the browser's voice)
     o.onAnswer  function (item, ok) (optional; e.g. to add a missed question to the site's review list)
   Nothing is saved or sent anywhere. Colors come from the site (kit.css --k-* or the site's own --card, --ink, ...). */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function weighted(list) { var tot = list.reduce(function (t, x) { return t + x[0]; }, 0), r = Math.random() * tot; for (var i = 0; i < list.length; i++) { r -= list[i][0]; if (r < 0) return list[i]; } return list[list.length - 1]; }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h).replace(/<br\s*\/?>/gi, '. '); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }

  /* one question, ready to show: choices shuffled, "all/none of the above" kept last */
  var LAST = /^(all|none|both|neither) (of the above|of these|a and b|answers)|^(a|b) and (b|c)\b/i;
  function prep(it) {
    var idx = it.c.map(function (_, i) { return i; });
    if (!it.keep) { var pin = idx.filter(function (i) { return LAST.test(plain(it.c[i])); }); idx = shuffle(idx.filter(function (i) { return pin.indexOf(i) < 0; })).concat(pin); }
    return { src: it, q: it.q, pic: it.pic, why: it.why || '', c: idx.map(function (i) { return it.c[i]; }), whys: idx.map(function (i) { return it.whys ? it.whys[i] || '' : ''; }), a: idx.indexOf(it.a) };
  }
  function pick(items, n) { return shuffle(items.filter(function (x) { return x && x.c && x.c.length > 1 && x.a >= 0 && x.a < x.c.length; })).slice(0, n).map(prep); }

  /* ---------- read aloud (the browser's own voice; nothing is sent anywhere) ---------- */
  var voice = null;
  function pv() { if (!window.speechSynthesis) return; var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]US/i.test(v.lang); }); voice = vs.filter(function (v) { return /Samantha|Google US English|Aria|Jenny|Natural/i.test(v.name); })[0] || vs[0] || null; }
  if (window.speechSynthesis) { pv(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', pv); }
  function say(text) {
    if (!window.speechSynthesis) return;
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
    var u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.rate = 0.92; speechSynthesis.speak(u);
  }
  function hush() { if (window.speechSynthesis) speechSynthesis.cancel(); }

  /* ---------- the cars (side view, facing right; everyday cars drawn in code, from dmv/solo.js) ---------- */
  var WIN = '#bfe3ff';
  function wheel(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#1d1f26"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.48) + '" fill="#c9ced8"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.16) + '" fill="#6b7180"/>'; }
  function poly(p, f) { return '<polygon points="' + p + '" fill="' + f + '"/>'; }
  function lights(xf, xb, y) { return '<rect x="' + (xf - 6) + '" y="' + y + '" width="7" height="6" rx="2" fill="#ffe27a"/><rect x="' + xb + '" y="' + y + '" width="6" height="6" rx="2" fill="#ff5b5b"/>'; }
  function body(x, y, w, h, c, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 10) + '" fill="' + c + '"/>'; }
  var DRAW = {
    sedan: function (c) { return poly('58,52 76,30 128,30 150,52', c) + poly('66,50 80,34 101,34 101,50', WIN) + poly('105,50 105,34 126,34 141,50', WIN) + body(18, 50, 166, 28, c) + lights(184, 18, 56) + wheel(52, 78, 14) + wheel(150, 78, 14); },
    hatch: function (c) { return poly('48,52 66,30 136,30 160,52', c) + poly('56,50 70,34 104,34 104,50', WIN) + poly('108,50 108,34 133,34 151,50', WIN) + body(24, 50, 150, 28, c) + lights(174, 24, 56) + wheel(56, 78, 14) + wheel(144, 78, 14); },
    coupe: function (c) { return poly('70,54 92,34 126,34 152,54', c) + poly('80,52 95,38 124,38 142,52', WIN) + body(14, 52, 174, 24, c, 12) + lights(188, 14, 57) + wheel(50, 76, 14) + wheel(152, 76, 14); },
    wagon: function (c) { return poly('40,52 56,30 160,30 172,52', c) + poly('48,50 60,34 96,34 96,50', WIN) + poly('100,50 100,34 132,34 132,50', WIN) + poly('136,50 136,34 158,34 165,50', WIN) + body(18, 50, 166, 28, c) + lights(184, 18, 56) + wheel(52, 78, 14) + wheel(150, 78, 14); },
    suv: function (c) { return poly('36,48 50,24 166,24 176,48', c) + poly('44,46 55,28 98,28 98,46', WIN) + poly('102,46 102,28 140,28 140,46', WIN) + poly('144,46 144,28 162,28 168,46', WIN) + body(16, 46, 170, 34, c) + lights(186, 16, 54) + wheel(52, 80, 16) + wheel(150, 80, 16); },
    minivan: function (c) { return poly('26,46 50,20 170,20 178,46', c) + poly('34,44 52,24 92,24 92,44', WIN) + poly('96,44 96,24 132,24 132,44', WIN) + poly('136,44 136,24 166,24 172,44', WIN) + body(16, 44, 170, 36, c) + lights(186, 16, 52) + wheel(50, 80, 15) + wheel(152, 80, 15); },
    pickup: function (c) { return poly('96,52 108,28 140,28 150,52', c) + poly('104,50 112,32 138,32 144,50', WIN) + body(14, 50, 174, 30, c) + '<rect x="14" y="44" width="80" height="8" fill="' + c + '"/>' + lights(188, 14, 58) + wheel(48, 80, 15) + wheel(154, 80, 15); },
    van: function (c) { return body(16, 22, 170, 58, c, 8) + poly('150,24 178,24 186,52 150,52', WIN) + '<rect x="30" y="34" width="100" height="22" rx="4" fill="#ffffff33"/>' + lights(186, 16, 60) + wheel(50, 80, 15) + wheel(150, 80, 15); },
    mini: function (c) { return '<path d="M52,52 Q60,24 100,24 Q140,24 150,52 Z" fill="' + c + '"/><path d="M62,50 Q68,30 98,30 L98,50 Z" fill="' + WIN + '"/><path d="M102,50 L102,30 Q132,30 140,50 Z" fill="' + WIN + '"/>' + body(36, 50, 130, 28, c, 14) + lights(166, 36, 56) + wheel(64, 78, 14) + wheel(138, 78, 14); },
    crossover: function (c) { return poly('44,50 60,28 150,28 168,50', c) + poly('52,48 64,32 102,32 102,48', WIN) + poly('106,48 106,32 146,32 159,48', WIN) + body(18, 48, 166, 32, c) + lights(184, 18, 56) + wheel(52, 80, 15) + wheel(150, 80, 15); },
    jeep: function (c) { return body(40, 24, 112, 30, c, 4) + '<rect x="48" y="28" width="40" height="20" fill="' + WIN + '"/><rect x="94" y="28" width="40" height="20" fill="' + WIN + '"/>' + body(22, 50, 160, 30, c, 6) + '<circle cx="18" cy="56" r="14" fill="#1d1f26"/>' + lights(182, 22, 56) + wheel(56, 82, 17) + wheel(150, 82, 17); },
    electric: function (c) { return DRAW.sedan(c) + '<path d="M96,56 L88,68 L96,68 L90,78 L104,62 L96,62 L102,56 Z" fill="#ffe27a"/>'; }
  };
  var CARS = [['sedan', 'Blue Sedan', '#3b82f6'], ['hatch', 'Red Hatchback', '#ef4444'], ['minivan', 'Silver Minivan', '#b8bfcc'], ['pickup', 'Green Pickup', '#22a55b'],
    ['suv', 'Black SUV', '#2a2d35'], ['coupe', 'Orange Coupe', '#ff8a1f'], ['wagon', 'Teal Wagon', '#14b8a6'], ['mini', 'Yellow Mini', '#facc15'],
    ['crossover', 'White Crossover', '#eef0f4'], ['van', 'Delivery Van', '#a0703c'], ['jeep', 'Trail Jeep', '#6b8e23'], ['electric', 'Electric Car', '#7c3aed']];
  var BYID = {}; CARS.forEach(function (c) { BYID[c[0]] = c; });
  function carSvg(id) { var c = BYID[id] || CARS[0]; return '<svg viewBox="0 -12 200 106" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(c[1]) + '" style="width:100%;display:block">' + DRAW[c[0]](c[2]) + '</svg>'; }
  function coneSvg() { return '<svg viewBox="0 0 100 120" style="width:100%" aria-hidden="true"><polygon points="50,6 82,104 18,104" fill="#ff7a1a"/><polygon points="40,36 60,36 66,56 34,56" fill="#fff"/><polygon points="29,70 71,70 76,86 24,86" fill="#fff"/><rect x="8" y="102" width="84" height="12" rx="4" fill="#e05a00"/></svg>'; }

  /* ---------- look: the site's own colors ---------- */
  var CSS = '' +
    '.ka{--ka-card:var(--k-surface,var(--card,#1b1e3a));--ka-card2:var(--k-surface2,var(--card2,var(--bg2,#232749)));--ka-ink:var(--k-ink,var(--ink,#eef0fa));--ka-mute:var(--k-mute,var(--mute,#a4aaca));--ka-line:var(--k-line,var(--line,#353a62));' +
    '--ka-acc:var(--k-accent,var(--accent,var(--acc,var(--purple,#a685f2))));--ka-accink:var(--k-accent-ink,var(--accink,#140c2e));--ka-good:var(--k-good,var(--good,#3ecf8e));--ka-bad:var(--k-bad,var(--bad,#f2668b));' +
    '--ka-goodbg:var(--k-good-bg,var(--goodbg,rgba(62,207,142,.15)));--ka-badbg:var(--k-bad-bg,var(--badbg,rgba(242,102,139,.15)));--ka-goodink:var(--k-good-ink,var(--goodink,var(--ink,#b6f5d6)));--ka-badink:var(--k-bad-ink,var(--badink,var(--ink,#ffd0dc)));color:var(--ka-ink);max-width:1000px;margin:0 auto}' +
    '.ka-card{background:var(--ka-card);border:1px solid var(--ka-line);border-radius:16px;padding:18px;margin:0 0 14px}' +
    '.ka-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px}.ka-top h2{margin:0;font-size:clamp(22px,3vw,28px);flex:1 1 200px}.ka-meta{font-size:15px;font-weight:700;color:var(--ka-mute)}' +
    '.ka p,.ka li{font-size:17px;line-height:1.5}.ka-mute{color:var(--ka-mute)}' +
    '.ka-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:10px;font-weight:700;font-size:17px;line-height:1.2;font-family:inherit;text-decoration:none;cursor:pointer;border:2px solid var(--ka-line);background:transparent;color:var(--ka-ink)}' +
    '.ka-btn:hover{border-color:var(--ka-acc)}.ka-btn.pri{background:var(--ka-acc);border-color:var(--ka-acc);color:var(--ka-accink)}.ka-btn.pri:hover{filter:brightness(1.08)}' +
    '.ka-btn.ter{border-color:transparent;color:var(--ka-mute);padding-left:8px;padding-right:8px}.ka-btn.ter:hover{color:var(--ka-ink);text-decoration:underline}' +
    '.ka-btn:focus-visible,.ka-opt:focus-visible,.ka-cone:focus-visible,.ka-slot:focus-visible{outline:3px solid var(--ka-acc);outline-offset:2px}' +
    '.ka-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}.ka-grow{flex:1 1 auto}' +
    '.ka-spk{min-height:44px;padding:4px 12px;border-radius:10px;border:2px solid var(--ka-line);background:transparent;color:var(--ka-ink);font-weight:700;font-size:15px;line-height:1;font-family:inherit;cursor:pointer}.ka-spk:hover{border-color:var(--ka-acc)}' +
    '.ka-qt{font-size:clamp(20px,2.4vw,24px);font-weight:700;line-height:1.4;margin:4px 0 12px}' +
    '.ka-pic{text-align:center;margin:0 0 10px}.ka-pic img{max-width:100%;max-height:260px;border-radius:10px}' +
    '.ka-opt{display:flex;gap:14px;align-items:center;width:100%;min-height:52px;text-align:left;margin:0 0 8px;padding:12px 14px;border:2px solid var(--ka-line);border-radius:12px;background:var(--ka-card2);color:var(--ka-ink);font-size:17px;line-height:1.4;font-family:inherit;cursor:pointer}' +
    '.ka-opt:hover:not([disabled]){border-color:var(--ka-acc)}.ka-opt[disabled]{cursor:default}.ka-opt .ka-l{flex:0 0 32px;height:32px;border-radius:50%;border:2px solid var(--ka-line);display:flex;align-items:center;justify-content:center;font-weight:800}' +
    '.ka-opt .ka-mk{margin-left:auto;font-weight:800;white-space:nowrap}.ka-opt.ok{border-color:var(--ka-good);background:var(--ka-goodbg)}.ka-opt.no{border-color:var(--ka-bad);background:var(--ka-badbg)}' +
    '.ka-fb{border-radius:12px;padding:12px 16px;margin:8px 0 4px;border-left:6px solid;font-size:17px;line-height:1.5}.ka-fb.ok{background:var(--ka-goodbg);border-color:var(--ka-good);color:var(--ka-goodink)}.ka-fb.no{background:var(--ka-badbg);border-color:var(--ka-bad);color:var(--ka-badink)}' +
    '.ka-fb b.h{display:block;font-size:18px;margin-bottom:2px}.ka-note{font-weight:800;margin-bottom:4px}' +
    '.ka-track{border-radius:14px;overflow:hidden;background:#1d2230;border:2px solid #0006;margin:6px 0 12px}.ka-ban{padding:5px 10px;background:#14213d;color:#fff;font-weight:900;letter-spacing:.14em;font-size:13px;text-align:center}' +
    '.ka-lane{position:relative;height:58px;border-bottom:2px dashed #ffffff40;background:#3a3d46}.ka-lane:last-child{border-bottom:0}.ka-lane .cr{position:absolute;top:6px;width:84px;transition:left .9s cubic-bezier(.3,.9,.4,1)}' +
    '.ka-lane .nm{position:absolute;left:6px;top:2px;font-size:12px;color:#fff;opacity:.8;z-index:2}.ka-lane.me .nm{opacity:1;font-weight:800;color:#ffe27a}.ka-fin{position:absolute;right:0;top:0;bottom:0;width:12px;background:repeating-linear-gradient(0deg,#fff 0 6px,#111 6px 12px);opacity:.85}' +
    '.ka-boost{animation:kaboost .6s}@keyframes kaboost{50%{filter:drop-shadow(0 0 10px #ffb347)}}.ka-stall{animation:kastall .5s}@keyframes kastall{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}' +
    '.ka-nitro{font:inherit;font-weight:800;min-height:44px;border-radius:12px;padding:8px 14px;border:3px solid var(--ka-line);background:var(--ka-card2);color:var(--ka-ink);cursor:pointer}.ka-nitro[aria-pressed=true]{border-color:#ff8a1f;background:#ff8a1f33}' +
    '.ka-cones{display:flex;gap:18px;justify-content:center;margin:12px 0}.ka-cone{background:none;border:0;cursor:pointer;width:100px;padding:0;color:var(--ka-ink);transition:transform .2s}.ka-cone:hover:not([disabled]){transform:translateY(-6px)}.ka-cone[disabled]{cursor:default}' +
    '.ka-cone .pr{font-size:26px;font-weight:900;text-align:center;min-height:36px}.ka-cone.up svg{transform:translateY(-34px) rotate(-12deg);transition:transform .5s}' +
    '.ka-board{display:grid;gap:6px}.ka-board div{display:flex;gap:10px;align-items:center;background:var(--ka-card2);border-radius:10px;padding:6px 10px}.ka-board .me{outline:2px solid var(--ka-acc)}.ka-board b{margin-left:auto;font-size:20px}' +
    '.ka-split{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:14px;align-items:start}' +
    '.ka-gar{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px}.ka-slot{background:var(--ka-card2);border:2px solid var(--ka-line);border-radius:12px;padding:6px;text-align:center;cursor:pointer;color:var(--ka-ink);font-size:14px;line-height:1.3;font-family:inherit}.ka-slot[aria-pressed=true]{border-color:var(--ka-acc);outline:2px solid var(--ka-acc)}' +
    '@media (max-width:640px){.ka-split{grid-template-columns:1fr}.ka-opt{flex-wrap:wrap;gap:6px 12px}.ka-opt .ka-mk{flex-basis:100%;margin-left:44px}.ka-tip{display:none}.ka-card{padding:14px}.ka-lane .cr{width:64px}.ka-cone{width:84px}.ka-row .ka-btn{flex:1 1 auto}}' +
    '@media (prefers-reduced-motion:reduce){.ka-lane .cr,.ka-cone,.ka-cone.up svg{transition:none}.ka-boost,.ka-stall{animation:none}}';
  function css() { if (document.getElementById('ka-css')) return; var s = document.createElement('style'); s.id = 'ka-css'; s.textContent = CSS; document.head.appendChild(s); }

  var myCar = 'sedan', dragLv = 1;      // this visit only

  function mount(el, o) {
    css(); hush(); o = o || {};
    var back = o.back || ['#', 'Home'], game = o.game === 'cones' ? 'cones' : 'drag', name = game === 'drag' ? '🏎️ Drag Strip' : '🎁 Mystery Cones';
    function spk(id) { return o.readAloud && window.speechSynthesis ? '<button type="button" class="ka-spk" data-ka-say="' + id + '" aria-label="Read aloud">🔊 <span>Read Aloud</span></button>' : ''; }
    function wireSay() { [].forEach.call(el.querySelectorAll('[data-ka-say]'), function (b) { b.onclick = function () { var t = el.querySelector('#' + b.getAttribute('data-ka-say')); if (t) say(plain(t.innerHTML.replace(/<button[\s\S]*?<\/button>/g, ''))); }; }); }
    function retLink() { return '<a class="ka-btn ter" href="' + esc(back[0]) + '">← Return to ' + esc(back[1]) + '</a>'; }
    if (!o.items || !o.items.filter(function (x) { return x && x.c && x.c.length > 1; }).length) {
      el.innerHTML = '<div class="ka"><div class="ka-card"><h2>' + name + '</h2><p>There are no questions to play with here yet' + (window.ASLF ? ' (or your teacher hasn’t opened them)' : '') + '.</p><div class="ka-row">' + retLink() + '</div></div></div>'; return;
    }
    function picker() {
      return '<p style="margin-bottom:6px"><b>Pick your car:</b></p><div class="ka-gar" role="group" aria-label="Pick your car">' + CARS.map(function (c) { return '<button type="button" class="ka-slot" data-id="' + c[0] + '" aria-pressed="' + (c[0] === myCar) + '">' + carSvg(c[0]) + '<div>' + esc(c[1]) + '</div></button>'; }).join('') + '</div>';
    }
    function wirePicker() { [].forEach.call(el.querySelectorAll('.ka-slot'), function (b) { b.onclick = function () { myCar = b.getAttribute('data-id'); [].forEach.call(el.querySelectorAll('.ka-slot'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }; }); }
    var keyH = null;
    function keys(fn) { if (keyH) document.removeEventListener('keydown', keyH); keyH = function (e) { if (!el.isConnected || !el.querySelector('.ka')) { document.removeEventListener('keydown', keyH); keyH = null; return; } fn(e); }; if (fn) document.addEventListener('keydown', keyH); }
    /* ask one question in box; onAnswer(ok) after a choice */
    function ask(box, q, label, onAnswer) {
      box.innerHTML = '<div id="ka-read">' + (q.pic ? '<div class="ka-pic">' + (/^\s*</.test(q.pic) ? q.pic : '<img src="' + esc(q.pic) + '" alt="">') + '</div>' : '') +
        (label ? '<div class="ka-meta">' + label + '</div>' : '') + '<div class="ka-qt">' + q.q + '</div>' +
        '<div role="group" aria-label="Answer choices">' + q.c.map(function (c, i) { return '<button type="button" class="ka-opt" data-i="' + i + '"><span class="ka-l" aria-hidden="true">' + 'ABCDEFGH'[i] + '</span><span>' + c + '</span><span class="ka-mk"></span></button>'; }).join('') + '</div></div>' +
        '<div class="ka-row" style="margin-top:4px">' + spk('ka-read') + '<span class="ka-mute ka-tip" style="font-size:14px">Tip: press 1 to ' + q.c.length + ' to answer.</span></div><div class="ka-after"></div>';
      wireSay();
      var done = false, btns = box.querySelectorAll('.ka-opt');
      function choose(pickI) {
        if (done) return; done = true; hush(); keys(null);
        var ok = pickI === q.a;
        [].forEach.call(btns, function (b, i) { b.disabled = true; if (i === q.a) { b.classList.add('ok'); b.querySelector('.ka-mk').textContent = '✓ Right answer'; } else if (i === pickI) { b.classList.add('no'); b.querySelector('.ka-mk').textContent = '✗ Your pick'; } });
        var rightWhy = q.why || q.whys[q.a] || '';
        box.querySelector('.ka-after').innerHTML = '<div class="ka-fb ' + (ok ? 'ok' : 'no') + '" id="ka-fbk" role="status">' + (ok ? '<b class="h">✓ Right!</b>' + (rightWhy ? rightWhy : '') :
          '<b class="h">✗ Not quite.</b>You picked <b>' + q.c[pickI] + '</b>' + (q.whys[pickI] ? ': ' + q.whys[pickI] : '.') + '<br>The answer is <b>' + q.c[q.a] + '</b>' + (rightWhy ? ': ' + rightWhy : '.')) + '</div>';
        if (typeof o.onAnswer === 'function') try { o.onAnswer(q.src, ok); } catch (e) {}
        onAnswer(ok, box.querySelector('.ka-after'));
      }
      [].forEach.call(btns, function (b) { b.onclick = function () { choose(+b.getAttribute('data-i')); }; });
      keys(function (e) { var n = +e.key; if (n >= 1 && n <= q.c.length && !e.altKey && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName)) { e.preventDefault(); choose(n - 1); } });
    }
    function nextBtn(after, label, fn) {
      var r = document.createElement('div'); r.className = 'ka-row'; r.innerHTML = '<span class="ka-grow"></span><button type="button" class="ka-btn pri">' + label + '</button>';
      after.appendChild(r); var b = r.querySelector('button'); b.onclick = fn; setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) {} }, 30);
    }
    function results(head, bodyHtml, again) {
      keys(null);
      el.innerHTML = '<div class="ka"><div class="ka-card"><h2 style="margin-top:0">' + head + '</h2>' + bodyHtml +
        '<div class="ka-row"><button type="button" class="ka-btn pri" id="ka-again">' + again + '</button>' +
        (o.other ? '<a class="ka-btn" href="' + esc(o.other) + '">' + (game === 'drag' ? '🎁 Try Mystery Cones' : '🏎️ Try Drag Strip') + '</a>' : '') + retLink() + '</div></div></div>';
      el.querySelector('#ka-again').onclick = function () { mount(el, o); };
      setTimeout(function () { var b = el.querySelector('#ka-again'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }, 120);
    }
    var titleBit = o.title ? '<div class="ka-meta">' + esc(o.title) + '</div>' : '';

    /* ============ 🏎️ Drag Strip ============ */
    if (game === 'drag') {
      var lv = dragLv, qs = pick(o.items, 24), i = 0, streak = 0, nitro = false, right = 0, me, bots;
      var setup = function () { bots = shuffle(CARS.filter(function (c) { return c[0] !== myCar; })).slice(0, 3).map(function (c, k) { return { id: c[0], name: c[1], pos: 0, sp: 6.2 + lv * 0.9 + k * 0.5 }; }); me = { id: myCar, name: 'You', pos: 0 }; };
      var track = function () {
        return '<div class="ka-track"><div class="ka-ban" aria-hidden="true">🏁 DRAG STRIP 🏁</div>' + [me].concat(bots).map(function (c, k) { return '<div class="ka-lane' + (c === me ? ' me' : '') + '"><span class="nm">' + esc(c === me ? '⭐ You' : c.name) + '</span><div class="ka-fin"></div><div class="cr" data-c="' + k + '" style="left:calc(' + Math.min(100, c.pos) + '% * 0.84)">' + carSvg(c.id) + '</div></div>'; }).join('') + '</div>';
      };
      var move = function () { [me].concat(bots).forEach(function (c, k) { var e = el.querySelector('[data-c="' + k + '"]'); if (e) e.style.left = 'calc(' + Math.min(100, c.pos) + '% * 0.84)'; }); };
      var standing = function () { var all = [me].concat(bots).sort(function (a, b) { return b.pos - a.pos; }); return all.indexOf(me) + 1; };
      var draw = function () {
        el.innerHTML = '<div class="ka"><div class="ka-card"><div class="ka-top"><h2>🏎️ Drag Strip</h2><span class="ka-meta">Question ' + (i + 1) + ' · Level ' + lv + ' · 🔥 Streak ' + streak + '</span></div>' + titleBit + track() +
          '<p class="ka-sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">You are in place ' + standing() + ' of 4.</p>' +
          '<div class="ka-row" style="margin-top:0"><button type="button" class="ka-nitro" id="ka-nitro" aria-pressed="' + nitro + '">🔥 Nitro ' + (nitro ? 'ON' : 'off') + '</button><span class="ka-mute" style="font-size:15px">Nitro: right = a big jump, wrong = you stall.</span></div></div>' +
          '<div class="ka-card" id="ka-q"></div><div class="ka-row">' + retLink() + '</div></div>';
        var nb = el.querySelector('#ka-nitro');
        nb.onclick = function () { if (el.querySelector('.ka-fb')) return; nitro = !nitro; nb.setAttribute('aria-pressed', String(nitro)); nb.textContent = '🔥 Nitro ' + (nitro ? 'ON' : 'off'); };
        ask(el.querySelector('#ka-q'), qs[i], '', function (ok, after) {
          var meEl = el.querySelector('.ka-lane.me .cr'), note;
          if (ok) { right++; streak++; var step = 9 + (nitro ? 11 : 0) + (streak >= 3 ? 6 : 0); me.pos += step; if (meEl) meEl.classList.add('ka-boost'); note = (nitro ? '🔥 Nitro! ' : '') + (streak >= 3 ? '⚡ Turbo (' + streak + ' in a row)! ' : '') + 'You moved ahead ' + step + '.'; }
          else { streak = 0; me.pos += nitro ? 0 : 2; if (meEl) meEl.classList.add('ka-stall'); note = nitro ? '💨 Stalled! The Nitro backfired.' : 'Slow going…'; }
          bots.forEach(function (b) { b.pos += Math.max(2, b.sp + rnd(-3.5, 3.5)); });
          nitro = false; nb.disabled = true; move();
          var fb = after.querySelector('.ka-fb'); if (fb) fb.insertAdjacentHTML('afterbegin', '<div class="ka-note">' + note + ' You are in place ' + standing() + ' of 4.</div>');
          var over = [me].concat(bots).some(function (c) { return c.pos >= 100; }) || i + 1 >= qs.length;
          nextBtn(after, over ? '🏁 See the finish' : 'Next ➜', function () { i++; if (over) finish(); else draw(); });
        });
      };
      var finish = function () {
        var place = standing(), win = place === 1; if (win) dragLv = Math.min(5, lv + 1);
        results(win ? '🏆 You won!' : ['', '', '🥈 2nd place', '🥉 3rd place', '4th place'][place], track() + '<p><b>' + right + ' right out of ' + i + '</b> questions.' + (win ? ' Next race: level ' + dragLv + ' (faster cars).' : ' Get 3 right in a row for a turbo boost!') + '</p>', '🏎️ Race again');
      };
      el.innerHTML = '<div class="ka"><div class="ka-card" id="ka-intro"><div class="ka-top"><h2>🏎️ Drag Strip</h2>' + spk('ka-intro') + '</div>' + titleBit +
        '<p>Race 3 computer cars to the finish line. Every <b>right answer</b> drives you forward. Get <b>3 in a row</b> for a ⚡ turbo boost.</p><p><b>🔥 Nitro:</b> turn it on before you answer. Right = a big jump. Wrong = you stall.</p>' +
        '<p class="ka-mute">Level ' + lv + '. Win a race and the next one is faster. Every answer shows why.</p>' + picker() +
        '<div class="ka-row"><button type="button" class="ka-btn pri" id="ka-go">🏁 Start the race</button>' + retLink() + '</div></div></div>';
      wirePicker(); wireSay(); el.querySelector('#ka-go').onclick = function () { setup(); draw(); };
      return;
    }

    /* ============ 🎁 Mystery Cones ============ */
    var N = Math.min(10, o.items.length), cq = pick(o.items, N), ci = 0, cright = 0, cme, pl;
    N = cq.length;
    var PRIZES = [[30, '+10', function (p) { p.s += 10; }], [24, '+25', function (p) { p.s += 25; }], [12, '+50', function (p) { p.s += 50; }], [10, '×2', function (p) { p.s *= 2; }],
      [9, 'Lose half', function (p) { p.s = Math.floor(p.s / 2); }], [9, 'Swap with the leader', null], [6, 'Empty', function () {}]];
    var csetup = function () { cme = { id: myCar, name: 'You', s: 0, me: true }; pl = [cme].concat(shuffle(CARS.filter(function (c) { return c[0] !== myCar; })).slice(0, 3).map(function (c) { return { id: c[0], name: c[1], s: 0 }; })); };
    var leader = function (p) { return pl.filter(function (x) { return x !== p; }).sort(function (a, b) { return b.s - a.s; })[0]; };
    var apply = function (p, pr) { if (pr[2]) { pr[2](p); return pr[1]; } var L = leader(p); if (!L || L.s <= p.s) { p.s += 10; return 'Swap… already ahead! +10'; } var t = p.s; p.s = L.s; L.s = t; return 'Swapped with ' + (L.me ? 'YOU' : L.name) + '!'; };
    var board = function () { return '<div class="ka-board" aria-label="Scores">' + pl.slice().sort(function (a, b) { return b.s - a.s; }).map(function (p) { return '<div' + (p.me ? ' class="me"' : '') + '><span style="width:60px;flex:none">' + carSvg(p.id) + '</span><span>' + esc(p.me ? '⭐ You' : p.name) + '</span><b>' + p.s + '</b></div>'; }).join('') + '</div>'; };
    var cdraw = function () {
      if (ci >= N) return cfinish();
      el.innerHTML = '<div class="ka"><div class="ka-top"><h2>🎁 Mystery Cones</h2><span class="ka-meta">Question ' + (ci + 1) + ' of ' + N + '</span></div>' + titleBit +
        '<div class="ka-split"><div class="ka-card" id="ka-q"></div><div class="ka-card">' + board() + '<p class="ka-mute" style="font-size:15px;margin:8px 0 0">🎯 Accuracy: <b>' + cright + ' of ' + ci + '</b> right (separate from points)</p><div id="ka-feed" style="font-size:15px;margin-top:6px"></div></div></div><div class="ka-row">' + retLink() + '</div></div>';
      ask(el.querySelector('#ka-q'), cq[ci], '', function (ok, after) {
        var feed = [];
        pl.forEach(function (p) { if (p.me || Math.random() > 0.68) return; feed.push('🚗 ' + esc(p.name) + ': ' + esc(apply(p, weighted(PRIZES)))); });
        var fin = function () { el.querySelector('#ka-feed').innerHTML = feed.join('<br>'); var b = el.querySelector('.ka-board'); if (b) b.outerHTML = board(); nextBtn(after, ci + 1 < N ? 'Next ➜' : '🏁 Final scores', function () { ci++; cdraw(); }); };
        if (!ok) { fin(); return; }
        cright++;
        var c = document.createElement('div');
        c.innerHTML = '<p style="text-align:center;font-weight:800;margin:10px 0 0">🎁 Pick a cone!</p><div class="ka-cones">' + [0, 1, 2].map(function (k) { return '<button type="button" class="ka-cone" data-k="' + k + '" aria-label="Cone ' + (k + 1) + '"><div class="pr" aria-live="polite"></div>' + coneSvg() + '</button>'; }).join('') + '</div>';
        after.appendChild(c);
        try { c.querySelector('.ka-cone').focus({ preventScroll: true }); } catch (e) {}
        [].forEach.call(c.querySelectorAll('.ka-cone'), function (b) { b.onclick = function () {
          var picks = [weighted(PRIZES), weighted(PRIZES), weighted(PRIZES)], k = +b.getAttribute('data-k'), msg = apply(cme, picks[k]);
          [].forEach.call(c.querySelectorAll('.ka-cone'), function (x, j) { x.disabled = true; x.classList.add('up'); x.querySelector('.pr').textContent = picks[j][1]; x.style.opacity = j === k ? 1 : 0.45; });
          feed.unshift('<b>⭐ You: ' + esc(msg) + '</b>'); fin();
        }; });
      });
    };
    var cfinish = function () {
      var all = pl.slice().sort(function (a, b) { return b.s - a.s; }), place = all.indexOf(cme) + 1, win = place === 1;
      results(win ? '🏆 You won!' : ['', '', '🥈 2nd place', '🥉 3rd place', '4th place'][place], board() + '<p>🎯 Accuracy: <b>' + cright + ' of ' + N + ' right (' + Math.round(cright / N * 100) + '%)</b>. Points depend on the cones and luck; accuracy shows what you know.' + (win ? '' : ' More right answers = more cones!') + '</p>', '🎁 Play again');
    };
    el.innerHTML = '<div class="ka"><div class="ka-card" id="ka-intro"><div class="ka-top"><h2>🎁 Mystery Cones</h2>' + spk('ka-intro') + '</div>' + titleBit +
      '<p>' + N + ' questions against 3 computer drivers. Every <b>right answer</b> lets you lift one of 3 traffic cones. Under it could be:</p><ul><li><b>+10, +25, or +50</b> points</li><li><b>×2</b>: double your points</li><li><b>Lose half</b> 😬</li><li><b>Swap with the leader</b>: trade scores with whoever is ahead</li></ul>' +
      '<p class="ka-mute">The computer drivers lift cones too. Every answer shows why.</p>' + picker() +
      '<div class="ka-row"><button type="button" class="ka-btn pri" id="ka-go">🎁 Start</button>' + retLink() + '</div></div></div>';
    wirePicker(); wireSay(); el.querySelector('#ka-go').onclick = function () { csetup(); cdraw(); };
  }

  window.KARC = { mount: mount, cars: CARS, carSvg: carSvg };
})();

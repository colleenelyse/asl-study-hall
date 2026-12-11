/* AP Gov class games (asl.cool/apgov #class and #join, 2026-12-11, Colleen: "do all of them", for the whole class).
   The teacher's projector (#class) runs the game; students join on Chromebooks or phones (#join) with a 5-digit code.
   Built on the permit course's class-game engine (dmv/class.js) and its small room on asl.cool (rt/dmv-room.js, /rt/dmv/<code>/...),
   which only passes messages along. No sign-in and no names: a student is a number (p1, p2...) on a color team.
   Teams score by the SHARE of their members who get it right (out of the larger of answers or half the team), so no one student can sink a team.
   Content: cg-data.js (our own scenarios), the course's own questions (u1-u5.js), cases and documents (extras.js).
   Games: Crack the Vault, Founders' Tug-of-War, Fix the Flaw, Supreme Court in Session, Three Branches, Bill's Journey, Race to 270, Chart Challenge, Argument Relay. */
(function () {
  'use strict';
  var KEY = 'aslcool-apgov-class', TOKK = 'aslcool-apgov-ctok';
  var TEAMS = [['Red', '#ef5b5b', '🔴'], ['Blue', '#4ab0f5', '🔵'], ['Green', '#3ecf7a', '🟢'], ['Gold', '#f5c537', '🟡'], ['Purple', '#a685f2', '🟣'], ['Orange', '#ff9a3c', '🟠']];
  function C() { return GV.CG; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function hex(n) { var a = new Uint8Array(n / 2); (window.crypto || window.msCrypto).getRandomValues(a); return [].map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function now() { return Date.now(); }
  function strip(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/^(Right|Correct|Yes)[.!]\s*/i, ''); }
  function ref(src) { return src ? '<div class="cgref">📖 ' + esc(src) + '</div>' : ''; }
  function api(code, op, body) {
    return fetch(rtBase() + '/rt/dmv/' + code + '/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  function rtBase() { return window.GOV_RT || (/^https?:/.test(location.protocol) && /asl\.cool$/.test(location.hostname) ? location.origin : 'https://asl.cool'); }
  function wsUrl(code, q) { return rtBase().replace(/^http/, 'ws') + '/rt/dmv/' + code + '/ws?' + q; }
  function Conn(url, onMsg, onState) {                             // a WebSocket that reconnects by itself
    var ws, dead = false, tries = 0, q = [];
    function open() {
      try { ws = new WebSocket(url); } catch (e) { retry(); return; }
      ws.onopen = function () { tries = 0; onState(true); q.splice(0).forEach(function (m) { ws.send(m); }); };
      ws.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.t === 'over') dead = true; onMsg(m); };
      ws.onclose = function () { onState(false); retry(); };
    }
    function retry() { if (!dead) setTimeout(open, Math.min(8000, 400 * Math.pow(2, tries++))); }
    open();
    return { send: function (o) { var s = JSON.stringify(o); if (ws && ws.readyState === 1) ws.send(s); else if (q.length < 20) q.push(s); },
      close: function () { dead = true; try { ws.close(); } catch (e) {} } };
  }
  var CSS_DONE = false;
  function css() {
    if (CSS_DONE) return; CSS_DONE = true;
    var st = document.createElement('style');
    st.textContent = '.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.grow{flex:1}.mute{opacity:.8}.fb{border-radius:12px;padding:12px 14px;border:2px solid var(--line)}.fb.ok{border-color:var(--green);background:#3ecf8e1f}.fb.no{border-color:#ff8a5b;background:#ff8a5b1a}' +
      '.cg select{font:inherit}.cgset select{font:inherit;padding:6px 8px;border-radius:8px;background:var(--card2);color:var(--ink);border:1px solid var(--line)}' +
      '.cg{display:grid;grid-template-columns:1fr 290px;gap:14px;align-items:start}.cg .stage{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;min-height:420px}' +
      '.cg .side{display:grid;gap:10px}.cgbar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin-bottom:12px}' +
      '.cgcode{font-size:30px;font-weight:900;letter-spacing:4px;color:var(--yellow)}.cgtime{font-size:34px;font-weight:900;min-width:70px;text-align:center}.cgtime.low{color:#ff6b6b}' +
      '.cgteam{display:flex;align-items:center;gap:10px;border-radius:12px;padding:10px 12px;background:var(--card2);border-left:10px solid var(--c)}.cgteam b{font-size:20px}.cgteam .pts{margin-left:auto;font-size:26px;font-weight:900}' +
      '.cgteam .sub{font-size:13px;opacity:.8}.cgout button{min-width:36px;min-height:32px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-weight:800;cursor:pointer}.cgq{font-size:26px;font-weight:800;line-height:1.3;margin:10px 0}.cgbig{font-size:22px}.cgref{font-size:14px;opacity:.8;margin-top:6px}' +
      '.cgch{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.cgch div{background:var(--card2);border:2px solid var(--line);border-radius:12px;padding:12px;font-size:20px}.cgch .ok{border-color:#3ecf7a;background:#3ecf7a26}.cgch .dim{opacity:.4}' +
      '.cgcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.cgcard{text-align:left;background:var(--card2);border:2px solid var(--line);border-radius:16px;padding:14px;color:inherit;font:inherit;cursor:pointer}.cgcard:hover,.cgcard.on{border-color:var(--purple)}.cgcard b{font-size:20px;display:block;margin-bottom:4px}' +
      '.cgstamp{display:inline-block;font-size:40px;font-weight:900;padding:6px 22px;border:6px solid;border-radius:14px;transform:rotate(-4deg);margin:8px 0}.cgstamp.ok{color:#3ecf7a}.cgstamp.no{color:#ff5b5b}' +
      '.cgtrack{display:grid;gap:8px;margin-top:12px}.cgdots{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}.cgdots i{width:10px;height:10px;border-radius:50%;background:#fff3}.cgdots i.y{background:var(--c)}' +
      '.cgsvg svg{width:100%;max-height:38vh;display:block;margin:0 auto}' +
      /* game boards */
      '.cgvault{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px}.cgvault div{background:var(--card2);border-radius:14px;padding:10px;border-top:6px solid var(--c);text-align:center}.cgvault .door{font-size:40px}.cgvault .bar{height:12px;background:#fff2;border-radius:6px;overflow:hidden;margin-top:6px}.cgvault .bar i{display:block;height:100%;background:var(--c)}' +
      '.cgnum{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:center}.cgnum img{width:100%;max-height:46vh;object-fit:contain;border-radius:14px;background:#000}' +
      '.cgrope{position:relative;height:90px;margin:16px 0;background:linear-gradient(90deg,#ef5b5b22,transparent 40%,transparent 60%,#4ab0f522);border-radius:14px}.cgrope .ln{position:absolute;left:4%;right:4%;top:43px;height:6px;background:#c9a46a;border-radius:3px}.cgrope .mid{position:absolute;left:50%;top:10px;bottom:10px;border-left:3px dashed #fff6}.cgrope .knot{position:absolute;top:26px;font-size:34px;transition:left 1s ease;transform:translateX(-50%)}' +
      '.cgmeter{height:22px;background:#fff1;border-radius:11px;overflow:hidden;margin:8px 0}.cgmeter i{display:block;height:100%;transition:width 1s ease}' +
      '.cgbench{display:flex;justify-content:center;gap:8px;margin:12px 0;flex-wrap:wrap}.cgbench span{width:46px;height:46px;border-radius:50% 50% 10px 10px;background:#fff2;display:flex;align-items:center;justify-content:center;font-size:22px;border:2px solid #fff3}' +
      '.cgroles{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.cgroles div{flex:1;min-width:150px;border-radius:12px;padding:10px;background:var(--card2);border-left:8px solid var(--c);font-weight:800}.cgroles .duty{outline:3px solid var(--yellow)}' +
      '.cgbill{display:grid;grid-template-columns:110px repeat(7,1fr);gap:4px;align-items:center;margin-top:12px;font-size:13px}.cgbill .h{text-align:center;opacity:.8;font-weight:700}.cgbill .c{height:40px;background:#fff1;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:24px}.cgbill .t{font-weight:900}' +
      '.cgstates{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}.cgstates div{background:var(--card2);border:2px solid var(--line);border-radius:14px;padding:12px;text-align:center}.cgstates b{display:block;font-size:22px}.cgstates .ev{font-size:34px;font-weight:900;color:var(--yellow)}.cgstates .storm{border-color:#4ab0f5}' +
      '.cgwon{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.cgwon span{font-size:12px;font-weight:800;padding:2px 6px;border-radius:6px;color:#111}' +
      '.cgessay{display:grid;gap:8px;margin-top:10px}.cgessay div{background:var(--card2);border-left:8px solid var(--c);border-radius:10px;padding:10px 12px}.cgessay p{margin:4px 0;font-size:15px}' +
      '.cgcrisis{display:inline-block;font-weight:900;padding:4px 12px;border-radius:999px;background:#ff8a5b33;color:#ffb48a}' +
      '.cgdbl{display:inline-block;font-weight:900;padding:4px 12px;border-radius:999px;background:#a685f233;color:#cdb9ff}' +
      /* student screens */
      '.cgp{max-width:560px;margin:0 auto}.cgban{border-radius:16px;padding:12px 16px;color:#111;font-weight:900;font-size:22px;display:flex;align-items:center;gap:10px;margin-bottom:12px}.cgban .grow{flex:1}' +
      '.cgpad{display:grid;gap:10px}.cgpad button{font:inherit;font-size:19px;font-weight:800;padding:14px;border-radius:14px;border:3px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer;text-align:left;min-height:44px}.cgpad button.on{border-color:var(--purple);background:#a685f233}' +
      '.cgkeys{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:6px}.cgkeys button{font:inherit;font-size:20px;font-weight:900;padding:10px 0;border-radius:12px;border:3px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer;min-height:48px}.cgkeys button.on{border-color:var(--purple);background:#a685f233}' +
      '.cgseg{display:flex;gap:6px;flex-wrap:wrap}.cgseg button{flex:1;text-align:center;font:inherit;font-size:16px;font-weight:800;padding:10px 6px;border-radius:14px;border:3px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer;min-height:44px}.cgseg button.on{border-color:var(--purple);background:#a685f233}.cgrow{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;margin-top:10px}.cgrow h4{margin:0 0 6px}' +
      '.cgsent{text-align:center;font-weight:800;color:#3ecf7a;min-height:24px}.cgres{text-align:center;font-size:24px;font-weight:900;margin:8px 0}' +
      /* class results */
      '.cgst{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:10px 0}.cgst div{background:var(--card2);border-radius:14px;padding:12px;text-align:center}.cgst b{display:block;font-size:34px;font-weight:900}.cgst span{font-size:14px;opacity:.85}' +
      '.cgbars{display:flex;align-items:flex-end;gap:6px;height:150px;margin:8px 0 4px;padding:0 4px;border-bottom:2px solid var(--line)}.cgbars div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:13px}.cgbars i{display:block;width:100%;border-radius:6px 6px 0 0;background:#4ab0f5;min-height:3px}.cgbars i.lo{background:#ff8a5b}' +
      '.cgbl{display:flex;gap:6px;padding:0 4px;font-size:12px;opacity:.8}.cgbl span{flex:1;text-align:center}.cghard{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:var(--card2);border:2px solid var(--line);border-radius:14px;padding:12px 14px;margin:8px 0;cursor:pointer}.cghard:hover{border-color:var(--yellow)}' +
      '.cgov{position:fixed;inset:0;background:var(--bg,#111);z-index:50;overflow:auto;padding:20px}.cgov .in{max-width:1100px;margin:0 auto}' +
      '.btn:focus-visible,.cgpad button:focus-visible,.cgkeys button:focus-visible,.cgseg button:focus-visible,.cgcard:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}' +
      '@media (max-width:900px){.cg{grid-template-columns:1fr}.cgnum{grid-template-columns:1fr}.cgstates{grid-template-columns:1fr}}';
    document.head.appendChild(st);
  }
  function teamChip(t) { return '<span style="color:' + TEAMS[t][1] + ';font-weight:900">' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</span>'; }
  function top(s, key) { var m = (s.vk || {})[key] || {}, ks = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }); if (!ks.length || (ks[1] != null && m[ks[0]] === m[ks[1]])) return null; return ks[0]; }
  function flat(pts, G) { return pts; }

  // ---------- shared pieces for multiple-choice rounds ----------
  function mcBoard(q, el, extra) {
    el.innerHTML = (extra || '') + '<div class="cgq">' + esc(q.text) + '</div><div class="cgch">' + q.ch.map(function (c, k) { return '<div data-k="' + k + '"><b>' + 'ABCD'[k] + '.</b> ' + esc(c) + '</div>'; }).join('') + '</div><p class="cgbig">📱 Answer on your device.</p>';
  }
  function mcShow(el, rightPos) { [].forEach.call(el.querySelectorAll('.cgch div'), function (d) { d.className = +d.getAttribute('data-k') === rightPos ? 'ok' : 'dim'; }); }
  function mcPad(q, el, send, mine, rest) {      // rest: extra rows below the choices (a risk pick, a state...): [{key, title, opts:[[val,label]]}]
    var v = {}; if (mine && typeof mine === 'object') Object.keys(mine).forEach(function (k) { v[k] = mine[k]; });
    (rest || []).forEach(function (r) { if (v[r.key] == null && r.def != null) v[r.key] = r.def; });
    function draw() {
      el.innerHTML = (q.pre || '') + '<p><b>' + esc(q.text) + '</b></p><div class="cgpad">' + q.ch.map(function (c, k) { return '<button data-a="' + k + '"' + (v.a === k ? ' class="on"' : '') + '><b>' + 'ABCD'[k] + '.</b> ' + esc(c) + '</button>'; }).join('') + '</div>' +
        (rest || []).map(function (r) { return '<div class="cgrow"><h4>' + r.title + '</h4><div class="cgseg">' + r.opts.map(function (o) { return '<button data-r="' + r.key + '" data-v="' + o[0] + '"' + (String(v[r.key]) === String(o[0]) ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>'; }).join('');
      [].forEach.call(el.querySelectorAll('[data-a]'), function (x) { x.onclick = function () { v.a = +x.getAttribute('data-a'); draw(); send(v); }; });
      [].forEach.call(el.querySelectorAll('[data-r]'), function (x) { x.onclick = function () { var r = x.getAttribute('data-r'), val = x.getAttribute('data-v'); v[r] = /^\d+$/.test(val) ? +val : val; draw(); if (v.a != null) send(v); }; });
    }
    draw();
  }
  function courseQ(units, n) {      // course questions from these units: { u, k, o } (o = the order the 4 choices are shown in)
    var all = []; units.forEach(function (u) { (GV.U[u].q || []).forEach(function (x, k) { if (x.c && x.c.length === 4) all.push({ u: u, k: k }); }); });
    return shuffle(all).slice(0, n).map(function (x) { x.o = shuffle([0, 1, 2, 3]); return x; });
  }
  function cq(it) { var x = GV.U[it.u].q[it.k]; return { text: x.q, ch: it.o.map(function (k) { return x.c[k]; }), why: strip(x.w && x.w[0]), right: it.o.indexOf(0), topic: x.t }; }
  function std(it, G, st, mul) { return { pts: st.map(function (s) { return Math.round(100 * s.mult * (mul || 1)); }) }; }
  function docName(id) { var d = (GV.docs || []).filter(function (x) { return x.id === id; })[0]; return d ? d.name : id; }
  function caseOf(id) { return (GV.cases || []).filter(function (x) { return x.id === id; })[0] || { name: id, year: '' }; }
  function caseName(id) { var c = caseOf(id); return c.name + (c.year ? ' (' + c.year + ')' : ''); }

  var GAMES = {};

  // =====================================================================================================
  // 🔐 CRACK THE VAULT: dial the amendment number
  // =====================================================================================================
  function amCap(n) { return ((GV.AMCAP || [])[n - 1]) || ''; }
  GAMES.vault = { title: 'Crack the Vault', icon: '🔐', rounds: 10, secs: 25, group: 'warm',
    blurb: 'A situation appears. Dial the number of the amendment that covers it. Wrong numbers show their memory picture.',
    how: ['The board shows a situation, like “Police search a car with no warrant.”', 'Everyone dials the amendment number (1–27) on their device.', 'Your team’s vault opens with every right answer. 💎 Diamond rounds count double.', 'When the answer shows, look at the number picture: it’s the memory trick for that amendment.'],
    deck: function (n) { var V = C().vault; return shuffle(range(V.length)).slice(0, n).map(function (i, k) { return { i: i, dbl: k > 0 && Math.random() < 0.25 ? 1 : 0 }; }); },
    ask: function (it) { var v = C().vault[it.i]; return { text: v[0], dbl: it.dbl }; },
    right: function (it, v) { return v && +v.a === C().vault[it.i][1] ? 1 : 0; },
    label: function (it, v) { return v && v.a ? 'Amendment ' + v.a : ''; },
    score: function (it, G, st) { return std(it, G, st, it.dbl ? 2 : 1); },
    reveal: function (it) { var v = C().vault[it.i]; return { ans: 'The ' + ord(v[1]) + ' Amendment', rule: v[2] }; },
    board: function (it, el, G) { var q = this.ask(it), max = Math.max(100, G.deck.length * 120);
      el.innerHTML = (q.dbl ? '<span class="cgdbl">💎 Diamond round: double points</span>' : '') + '<div class="cgq" style="font-size:32px">' + esc(q.text) + '</div><p class="cgbig">📱 Dial the amendment number: <b>1–27</b>.</p>' +
        '<div class="cgvault">' + G.score.map(function (s, t) { var p = Math.min(100, Math.round(100 * s / max)); return '<div style="--c:' + TEAMS[t][1] + '"><div class="door">' + (p >= 100 ? '🔓' : '🔐') + '</div>' + teamChip(t) + '<div class="bar"><i style="width:' + p + '%"></i></div><div class="small">' + p + '% open</div></div>'; }).join('') + '</div>'; },
    showBoard: function (it, el, G) { var n = C().vault[it.i][1], wrong = {}, w = null, wn = 0;
      (G.ansList || []).forEach(function (v) { if (v && v.a && +v.a !== n) wrong[v.a] = (wrong[v.a] || 0) + 1; }); Object.keys(wrong).forEach(function (k) { if (wrong[k] > wn) { wn = wrong[k]; w = +k; } });
      el.innerHTML = '<div class="cgq">' + esc(C().vault[it.i][0]) + '</div><div class="cgnum"><div><img src="img/num/' + n + '.jpg" alt="Memory picture for the ' + ord(n) + ' Amendment" onerror="this.remove()"></div><div><div class="cgstamp ok">🔓 ' + n + '</div><div class="cgbig"><b>' + ord(n) + ' Amendment:</b> ' + esc(amCap(n)) + '</div>' +
        (w ? '<div class="fb no" style="margin-top:12px"><b>Many picked ' + w + '.</b> That’s the ' + ord(w) + ': ' + esc(amCap(w)) + '.</div>' : '') + '</div></div>'; },
    pad: function (q, el, send, mine) { var a = mine && mine.a;
      function draw() { el.innerHTML = (q.dbl ? '<span class="cgdbl">💎 Double points</span>' : '') + '<p><b>' + esc(q.text) + '</b></p><div class="cgkeys">' + range(27).map(function (k) { return '<button data-n="' + (k + 1) + '"' + (+a === k + 1 ? ' class="on"' : '') + ' aria-label="Amendment ' + (k + 1) + '">' + (k + 1) + '</button>'; }).join('') + '</div>';
        [].forEach.call(el.querySelectorAll('[data-n]'), function (x) { x.onclick = function () { a = +x.getAttribute('data-n'); draw(); send({ a: a }); }; }); }
      draw(); } };
  function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  // =====================================================================================================
  // 🪢 FOUNDERS' TUG-OF-WAR: which founding document said it? (2 teams)
  // =====================================================================================================
  var TUGDOCS = ['declaration', 'articles', 'fed10', 'brutus1', 'fed51', 'fed70', 'fed78'];
  function tugItems() { var out = [];
    (GV.docs || []).forEach(function (d) { if (TUGDOCS.indexOf(d.id) < 0) return;
      (d.quotes || []).forEach(function (q, k) { out.push({ d: d.id, t: 'q', k: k }); });
      (d.points || []).forEach(function (p, k) { if (/Articles of Confederation|Federalist|Anti-Federalist|^This |^It |Drafted in/.test(p) || (d.id === 'fed51' && /large republic/.test(p))) return; out.push({ d: d.id, t: 'p', k: k }); }); });
    return out; }
  function tugText(it) { var d = (GV.docs || []).filter(function (x) { return x.id === it.d; })[0]; return it.t === 'q' ? '“' + d.quotes[it.k] + '”' : d.points[it.k]; }
  function tugSide(id) { return id === 'brutus1' ? 'Anti-Federalist' : /^fed/.test(id) ? 'Federalist' : ''; }
  GAMES.tug = { title: 'Founders’ Tug-of-War', icon: '🪢', rounds: 10, secs: 25, teams: 2, group: 'warm',
    blurb: 'Two halves of the room. A quote or idea appears; match it to the founding document. Every right answer pulls the rope.',
    how: ['The class splits into two teams, one on each end of the rope.', 'A real quote (“…”) or an idea in plain words appears. Tap the document it comes from.', 'Your team pulls the rope toward its side by how many of you are right.', 'The team with the rope on its side at the end wins.'],
    deck: function (n) { var a = shuffle(tugItems()), out = [], used = {}; a.forEach(function (x) { if (out.length < n && (used[x.d] || 0) < Math.ceil(n / 5)) { out.push(x); used[x.d] = (used[x.d] || 0) + 1; } }); return out; },
    ask: function (it) { return { text: tugText(it), quote: it.t === 'q' }; },
    right: function (it, v) { return v && v.a === it.d ? 1 : 0; },
    label: function (it, v) { return v && v.a ? docName(v.a) : ''; },
    score: function (it, G, st) { return std(it, G, st); },
    reveal: function (it) { var s = tugSide(it.d); return { ans: docName(it.d) + (s ? ' (' + s + ')' : ''), rule: ((GV.docs || []).filter(function (x) { return x.id === it.d; })[0] || {}).big }; },
    board: function (it, el, G) { var q = this.ask(it), d = G.score[0] - G.score[1], span = Math.max(300, G.deck.length * 60), pos = 50 - Math.max(-45, Math.min(45, 45 * d / span));
      el.innerHTML = '<div class="small mute">' + (q.quote ? '💬 A real quote' : '💡 An idea, in plain words') + '</div><div class="cgq" style="font-size:30px">' + esc(q.text) + '</div>' +
        '<div class="cgrope"><div class="ln"></div><div class="mid"></div><div class="knot" style="left:' + pos + '%">🎀</div><div style="position:absolute;left:8px;top:6px">' + teamChip(0) + '</div><div style="position:absolute;right:8px;top:6px">' + teamChip(1) + '</div></div>' +
        '<p class="cgbig">📱 Which document? ' + TUGDOCS.map(function (id) { return docName(id); }).join(' · ') + '</p>'; },
    showBoard: function (it, el, G) { var s = tugSide(it.d); el.insertAdjacentHTML('beforeend', '<div class="cgstamp ok">' + esc(docName(it.d)) + '</div>' + (s ? '<div class="cgbig">' + (s === 'Federalist' ? '✅ Federalist: for the Constitution' : '🛑 Anti-Federalist: against the Constitution as written') + '</div>' : '')); },
    pad: function (q, el, send, mine) { var a = mine && mine.a;
      function draw() { el.innerHTML = '<p><b>' + esc(q.text) + '</b></p><div class="cgpad">' + TUGDOCS.map(function (id) { return '<button data-d="' + id + '"' + (a === id ? ' class="on"' : '') + '>' + esc(docName(id)) + '</button>'; }).join('') + '</div>';
        [].forEach.call(el.querySelectorAll('[data-d]'), function (x) { x.onclick = function () { a = x.getAttribute('data-d'); draw(); send({ a: a }); }; }); }
      draw(); } };

  // =====================================================================================================
  // 🧩 FIX THE FLAW: Articles of Confederation problem -> the Constitution's fix
  // =====================================================================================================
  GAMES.flaw = { title: 'Fix the Flaw', icon: '🧩', rounds: 8, secs: 30, group: 'warm',
    blurb: 'A crisis hits the country under the Articles of Confederation. Pick the part of the Constitution that fixed it.',
    how: ['A problem from the Articles of Confederation hits the young country. Some crises are bigger than others (worth more).', 'Pick the part of the Constitution that fixed it.', 'If the class fixes it (at least half right), the country gets more stable. If not, it gets shakier.', 'Teams score for every right answer. Keep the country together!'],
    init: function (G) { G.stab = 50; },
    deck: function (n) { var F = C().flaw; return shuffle(range(F.length)).slice(0, n).map(function (i) { var o = shuffle([i].concat(shuffle(range(F.length).filter(function (x) { return x !== i; })).slice(0, 3))); return { i: i, o: o, sev: 1 + Math.floor(Math.random() * 3) }; }); },
    ask: function (it) { var F = C().flaw; return { text: F[it.i][0], ch: it.o.map(function (k) { return F[k][1]; }), sev: it.sev }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(it.i) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? C().flaw[it.o[v.a]][1] : ''; },
    score: function (it, G, st) { var n = 0, s2 = 0; st.forEach(function (s) { n += s.n; s2 += s.sum; }); var fixed = n && s2 / n >= 0.5;
      G.stab = Math.max(0, Math.min(100, (G.stab == null ? 50 : G.stab) + (fixed ? 8 : -8) * it.sev));
      return { pts: st.map(function (s) { return Math.round(50 * it.sev * s.mult); }), note: fixed ? '🏛️ The class fixed it: the country is more stable.' : '⚠️ Not fixed: the country gets shakier.' }; },
    reveal: function (it) { return { ans: C().flaw[it.i][1], rule: 'Under the Articles: ' + C().flaw[it.i][0] }; },
    board: function (it, el, G) { var q = this.ask(it), s = G.stab == null ? 50 : G.stab;
      mcBoard(q, el, '<span class="cgcrisis">' + C().flawCrisis[it.sev - 1] + ' · worth ' + (50 * it.sev) + '</span><div class="small" style="margin-top:8px">🏛️ How stable is the country?</div><div class="cgmeter"><i style="width:' + s + '%;background:' + (s < 30 ? '#ff5b5b' : s < 60 ? '#f5c537' : '#3ecf7a') + '"></i></div>'); },
    showBoard: function (it, el) { mcShow(el, it.o.indexOf(it.i)); },
    pad: function (q, el, send, mine) { q.pre = '<span class="cgcrisis">' + C().flawCrisis[q.sev - 1] + '</span>'; mcPad(q, el, send, mine); } };

  // =====================================================================================================
  // ⚖️ SUPREME COURT IN SESSION: precedent + ruling (made-up cases), ruling + vote split (real cases)
  // =====================================================================================================
  function courtQ(it) {
    if (it.t === 'm') { var m = C().court[it.i]; return { kind: 'm', text: m.f, sides: m.s, opts: it.o.map(caseName) }; }
    var r = C().real[it.i], c = caseOf(r[0]); return { kind: 'r', name: caseName(r[0]), text: c.question, facts: c.facts, sides: r[1], split: !!r[3] };
  }
  GAMES.court = { title: 'Supreme Court in Session', icon: '⚖️', rounds: 8, secs: 60, group: 'big',
    blurb: 'Everyone is a justice. New lawsuits: pick the precedent and decide who wins. Real cases: predict the ruling and how split the Court was.',
    how: ['Everyone in the room is a justice. The bench on the board fills in live as you vote.', '🆕 New lawsuit: pick the required case that is the closest precedent, then decide who should win based on it.', '📜 Real case: decide how the Court ruled, then predict the vote: unanimous, lopsided, or close (5–4).', 'Points for each part you get right. The answer explains the Court’s reasoning.'],
    deck: function (n) { var M = shuffle(range(C().court.length)), R = shuffle(range(C().real.length)), out = [];
      for (var k = 0; k < n; k++) out.push(k % 2 === 0 && M.length ? (function (i) { return { t: 'm', i: i, o: shuffle(C().court[i].o) }; })(M.pop()) : { t: 'r', i: R.pop() });
      return out; },
    ask: function (it) { return courtQ(it); },
    right: function (it, v) { if (!v) return 0;
      if (it.t === 'm') { var m = C().court[it.i]; return (v.p === it.o.indexOf(m.p) ? 0.6 : 0) + (v.s === m.w ? 0.4 : 0); }
      var r = C().real[it.i]; return r[3] ? (v.s === r[2] ? 0.5 : 0) + (v.sp === r[3] ? 0.5 : 0) : (v.s === r[2] ? 1 : 0); },
    label: function (it, v) { if (!v) return ''; var q = courtQ(it);
      if (it.t === 'm') return (v.p != null ? 'precedent: ' + (C().court[it.i].o.length ? caseName(it.o[v.p]) : '') : '') + (v.s != null ? ' · winner: ' + q.sides[v.s] : '');
      return (v.s != null ? q.sides[v.s] : '') + (v.sp ? ' · ' + C().splits[v.sp] : ''); },
    score: function (it, G, st) { return std(it, G, st); },
    reveal: function (it) {
      if (it.t === 'm') { var m = C().court[it.i]; return { ans: 'Precedent: ' + caseName(m.p) + ' · Likely winner: ' + m.s[m.w], rule: m.y }; }
      var r = C().real[it.i], c = caseOf(r[0]); return { ans: caseName(r[0]) + ': ' + r[1][r[2]] + (r[3] ? ' · ' + C().splits[r[3]] : ''), rule: String(c.holding || '').slice(0, 260) }; },
    live: function (G, el) { var b = el.querySelector('.cgbench'); if (!b) return; var q = courtQ(G.deck[G.i]), cnt = q.sides.map(function () { return 0; }), n = 0;
      Object.keys(G.ans).forEach(function (id) { var v = G.ans[id]; if (v && v.s != null && cnt[v.s] != null) { cnt[v.s]++; n++; } });
      var seats = cnt.map(function (c) { return n ? 9 * c / n : 0; }), fl = seats.map(Math.floor), left = 9 - fl.reduce(function (a, b) { return a + b; }, 0);
      if (n) seats.map(function (s, k) { return [s - fl[k], k]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, left).forEach(function (x) { fl[x[1]]++; });
      var icons = ['🟦', '🟧', '🟪'], out = []; fl.forEach(function (c, k) { for (var j = 0; j < c; j++) out.push(icons[k]); }); while (out.length < 9) out.push('');
      b.innerHTML = out.map(function (x) { return '<span>' + x + '</span>'; }).join('');
      var lg = el.querySelector('.cglegend'); if (lg) lg.innerHTML = q.sides.map(function (s, k) { return icons[k] + ' ' + esc(s) + ' <b>' + fl[k] + '</b>'; }).join(' &nbsp; ') + (n ? '' : ' <span class="mute">(waiting for votes)</span>'); },
    board: function (it, el, G) { var q = courtQ(it);
      el.innerHTML = (q.kind === 'm' ? '<span class="cgdbl">🆕 A new lawsuit</span><div class="cgq">' + esc(q.text) + '</div><p class="cgbig">📱 1. Which required case is the closest precedent? 2. Based on it, who should win?</p>' :
        '<span class="cgcrisis">📜 A real case: ' + esc(q.name) + '</span><p class="cgbig" style="margin:8px 0">' + esc(q.facts) + '</p><div class="cgq">' + esc(q.text) + '</div><p class="cgbig">📱 How did the Court rule?' + (q.split ? ' How split was the vote?' : '') + '</p>') +
        '<div class="small" style="text-align:center;margin-top:10px">🧑‍⚖️ The class bench: the class’s votes, shown as 9 justices</div><div class="cgbench"></div><div class="cglegend small" style="text-align:center"></div>';
      this.live(G, el); },
    showBoard: function (it, el) { var rv = this.reveal(it); el.insertAdjacentHTML('afterbegin', '<div class="cgstamp ok">🔨 ' + esc(it.t === 'm' ? caseName(C().court[it.i].p) : 'The Court’s ruling') + '</div>'); },
    pad: function (q, el, send, mine) { var v = mine && typeof mine === 'object' ? JSON.parse(JSON.stringify(mine)) : {};
      function row(title, key, opts) { return '<div class="cgrow"><h4>' + title + '</h4><div class="cgpad">' + opts.map(function (o, k) { var val = o[0]; return '<button data-k="' + key + '" data-v="' + val + '"' + (String(v[key]) === String(val) ? ' class="on"' : '') + '>' + esc(o[1]) + '</button>'; }).join('') + '</div></div>'; }
      function draw() {
        el.innerHTML = '<p><b>' + esc(q.kind === 'r' ? q.name + ': ' + q.text : q.text) + '</b></p>' +
          (q.kind === 'm' ? row('1️⃣ The closest precedent', 'p', q.opts.map(function (o, k) { return [k, o]; })) + row('2️⃣ Your vote: who should win?', 's', q.sides.map(function (o, k) { return [k, o]; })) :
            row('1️⃣ Your vote: how did the Court rule?', 's', q.sides.map(function (o, k) { return [k, o]; })) + (q.split ? row('2️⃣ How split was the Court?', 'sp', ['u', 'l', 'c'].map(function (x) { return [x, C().splits[x]]; })) : ''));
        [].forEach.call(el.querySelectorAll('[data-k]'), function (x) { x.onclick = function () { var k = x.getAttribute('data-k'), val = x.getAttribute('data-v'); v[k] = /^\d+$/.test(val) ? +val : val; draw(); send(v); }; });
      }
      draw(); } };

  // =====================================================================================================
  // 🏛️ THREE BRANCHES: name the check (3 teams; the branch doing the checking is "on duty" for double points)
  // =====================================================================================================
  var ROLES = ['L', 'P', 'J'];
  function roleOf(t, i) { return ROLES[(t + i) % 3]; }
  GAMES.branch = { title: 'Three Branches', icon: '🏛️', rounds: 9, secs: 30, teams: 3, group: 'big',
    blurb: 'The class becomes Congress, the President, and the courts. One branch acts; name the check. The checking branch earns double.',
    how: ['Three teams: 🏛️ Congress, 🦅 President, and ⚖️ Courts. The roles rotate every round.', 'The board shows something one branch does. Everyone picks the check that stops it.', 'The team playing the branch that does the checking is ON DUTY: its points count double.', 'Learn every branch: by the end, each team has played all three.'],
    deck: function (n) { var B = C().branch; return shuffle(range(B.length)).slice(0, n).map(function (i) { return { i: i, o: shuffle([0, 1, 2, 3]) }; }); },
    ask: function (it) { var b = C().branch[it.i], all = [b.ok].concat(b.no); return { text: b.a, by: b.by, ch: it.o.map(function (k) { return all[k]; }) }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? this.ask(it).ch[v.a] : ''; },
    score: function (it, G, st) { var c = C().branch[it.i].c, note = [];
      var pts = st.map(function (s, t) { var duty = roleOf(t, G.i) === c; if (duty) note.push(teamChip(t) + ' was on duty as ' + C().branchName[c] + ' (×2)'); return Math.round(100 * s.mult * (duty ? 2 : 1)); });
      return { pts: pts, note: note.join(' · ') }; },
    reveal: function (it) { var b = C().branch[it.i]; return { ans: C().branchName[b.c] + ': ' + b.ok, rule: b.y }; },
    board: function (it, el, G) { var q = this.ask(it);
      mcBoard(q, el, '<div class="cgroles">' + G.score.map(function (s, t) { var r = roleOf(t, G.i); return '<div style="--c:' + TEAMS[t][1] + '">' + teamChip(t) + '<br>' + C().branchName[r] + '</div>'; }).join('') + '</div><span class="cgcrisis">' + C().branchName[q.by] + ' acts</span>'); },
    showBoard: function (it, el, G) { mcShow(el, it.o.indexOf(0)); var c = C().branch[it.i].c;
      [].forEach.call(el.querySelectorAll('.cgroles div'), function (d, t) { if (roleOf(t, G.i) === c) d.classList.add('duty'); }); },
    pad: function (q, el, send, mine, t, G) { q.pre = t != null && q.roles ? '<div class="cgrow" style="margin:0 0 10px"><b>Your team is ' + C().branchName[q.roles[t]] + ' this round.</b></div>' : ''; mcPad(q, el, send, mine); } };

  // =====================================================================================================
  // 📜 BILL'S JOURNEY: answer to move your team's bill toward becoming a law; chance cards; steady or fast-track
  // =====================================================================================================
  GAMES.bill = { title: 'Bill’s Journey', icon: '📜', rounds: 10, secs: 35, group: 'big',
    blurb: 'Each team pushes its own bill toward becoming a law. Chance cards: filibusters, vetoes, logrolling. Play it steady or fast-track it.',
    how: ['Every team has a bill. Right answers move it: Committee → House → Senate → Conference → President → LAW.', 'Each round your team votes: 🐢 Steady (move 1 step if at least half the team is right) or 🚀 Fast-track (move 2 if 75% are right, or stay put).', 'A chance card flips every round: a filibuster needs 60% (cloture), a veto needs two-thirds (an override), a committee chair can block you…', 'Every step is worth 10 points; every law is worth 30 more. Then your team starts a new bill.'],
    init: function (G) { G.pos = G.score.map(function () { return 0; }); G.laws = G.score.map(function () { return 0; }); },
    deck: function (n) { var q = courseQ([2, 1], n); return q.map(function (x, k) { x.card = k === 0 ? 0 : Math.floor(Math.random() * C().billCards.length); return x; }); },
    ask: function (it) { var q = cq(it); return { text: q.text, ch: q.ch, card: it.card }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? cq(it).ch[v.a] : ''; },
    score: function (it, G, st) { var card = C().billCards[it.card][2], note = [], pts = [];
      var low = G.score.map(function (s, t) { return t; }).sort(function (a, b) { return G.score[a] - G.score[b]; }).slice(0, 2);
      st.forEach(function (s, t) { var fast = top(s, 'r') === 'f', need = fast ? 0.75 : 0.5, step = fast ? 2 : 1, pos = G.pos[t], why = '';
        if (card === 'fili' && pos === 3 && need < 0.6) { need = 0.6; why = ' (filibuster: needed 60%)'; }
        if (card === 'chair' && pos === 1 && need < 0.75) { need = 0.75; why = ' (committee chair: needed 75%)'; }
        if (card === 'veto' && pos === 5 && need < 0.67) { need = 0.67; why = ' (veto: needed two-thirds)'; }
        var mv = s.mult >= need - 1e-9 ? step : 0;
        if (card === 'dis' && pos === 1 && s.mult >= 0.5) mv++;
        if (card === 'roll' && low.indexOf(t) >= 0 && s.mult >= 0.5) mv++;
        var np = pos + mv, law = 0; if (np >= 6) { law = 1; G.laws[t]++; np = 0; }
        G.pos[t] = np; pts.push(mv * 10 + law * 30);
        if (s.n || mv) note.push(teamChip(t) + (fast ? ' 🚀' : ' 🐢') + (law ? ' 📜 passed a LAW!' : mv ? ' moved ' + mv : ' stayed put' + why)); });
      return { pts: pts, note: note.join(' · ') }; },
    reveal: function (it) { var q = cq(it); return { ans: q.ch[q.right], rule: q.why, src: q.topic ? 'Topic ' + q.topic : '' }; },
    track: function (G) { var S = C().billSteps;
      return '<div class="cgbill"><div></div>' + S.map(function (s) { return '<div class="h">' + s + '</div>'; }).join('') + G.score.map(function (x, t) {
        return '<div class="t" style="color:' + TEAMS[t][1] + '">' + TEAMS[t][2] + ' ' + TEAMS[t][0] + (G.laws[t] ? ' <span title="laws passed">📜×' + G.laws[t] + '</span>' : '') + '</div>' + S.map(function (s, k) { return '<div class="c" style="' + (k === G.pos[t] ? 'background:' + TEAMS[t][1] + '44' : '') + '">' + (k === G.pos[t] ? '📄' : '') + '</div>'; }).join(''); }).join('') + '</div>'; },
    board: function (it, el, G) { var q = this.ask(it), cd = C().billCards[it.card]; mcBoard(q, el, '<div class="fb" style="margin-bottom:8px"><b>🃏 ' + esc(cd[0]) + '</b> · ' + esc(cd[1]) + '</div>'); el.insertAdjacentHTML('beforeend', this.track(G)); },
    showBoard: function (it, el, G) { mcShow(el, it.o.indexOf(0)); var t = el.querySelector('.cgbill'); if (t) t.outerHTML = this.track(G); },
    pad: function (q, el, send, mine) { var cd = C().billCards[q.card]; q.pre = '<div class="cgrow" style="margin:0 0 10px"><b>🃏 ' + esc(cd[0]) + '</b><div class="small">' + esc(cd[1]) + '</div></div>';
      mcPad(q, el, send, mine, [{ key: 'r', title: '🎲 Your vote for the team', def: 's', opts: [['s', '🐢 Steady'], ['f', '🚀 Fast-track']] }]); } };

  // =====================================================================================================
  // 🗳️ RACE TO 270: answer to earn campaign money, spend it in a state; winner-take-all; popular vote vs electoral votes
  // =====================================================================================================
  GAMES.race = { title: 'Race to 270', icon: '🗳️', rounds: 10, secs: 40, group: 'big',
    blurb: 'Teams run campaigns for made-up candidates. Earn money with right answers, then pick a state. Winner-take-all decides it.',
    how: ['Every team is a campaign for a made-up candidate (no real parties or people).', 'Each round: answer the question to earn campaign money, and vote on which of 3 states your campaign spends it in.', 'Winner-take-all: the campaign that spends the most in a state wins ALL its electoral votes. A tie means nobody gets it.', 'A news event shakes up every round. All your money also counts as popular votes, so watch: the popular vote and the electoral vote don’t always agree!'],
    init: function (G) { G.ev = G.score.map(function () { return 0; }); G.pop = G.score.map(function () { return 0; }); G.won = {}; },
    deck: function (n) { var q = courseQ([5, 4], n), S = shuffle(range(C().states.length)), E = C().raceEvents;
      return q.map(function (x, k) { x.st = S.slice(k * 3, k * 3 + 3).sort(function (a, b) { return C().states[b][2] - C().states[a][2]; }); x.ev = k === 0 ? 0 : Math.floor(Math.random() * E.length); x.storm = Math.floor(Math.random() * 3); return x; }); },
    ask: function (it) { var q = cq(it); return { text: q.text, ch: q.ch, st: it.st, ev: it.ev, storm: it.storm }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? cq(it).ch[v.a] : ''; },
    score: function (it, G, st) { var S = C().states, ev = C().raceEvents[it.ev][2], lead = -1, last = [], best = -1, worst = 1e9, note = [];
      G.score.forEach(function (s, t) { if (s > best) { best = s; lead = t; } if (s < worst) worst = s; }); G.score.forEach(function (s, t) { if (s === worst) last.push(t); });
      if (G.score.filter(function (s) { return s === best; }).length > 1) lead = -1;
      var spend = {}; st.forEach(function (s, t) { var m = Math.round(100 * s.mult);
        if (ev === 'vol' && s.mult >= 0.5) m += 20; if (ev === 'comeback' && last.indexOf(t) >= 0 && last.length < G.score.length) m += 30; if (ev === 'spot' && t === lead) m = Math.round(m * 0.75); if (ev === 'debate') m = Math.round(m * 1.5);
        var tgt = top(s, 'st'); tgt = tgt == null ? (s.n ? 0 : null) : +tgt; if (tgt == null || !m) return;
        if (ev === 'storm' && tgt === it.storm) m = Math.round(m / 2);
        G.pop[t] += m; (spend[tgt] = spend[tgt] || []).push([t, m]); });
      var pts = G.score.map(function () { return 0; });
      Object.keys(spend).forEach(function (k) { var a = spend[k].sort(function (x, y) { return y[1] - x[1]; }), sx = S[it.st[+k]];
        if (a[1] && a[1][1] === a[0][1]) { note.push('🤝 ' + sx[1] + ': a tie, too close to call. Nobody gets it.'); return; }
        var w = a[0][0]; pts[w] += sx[2]; G.ev[w] += sx[2]; G.won[sx[0]] = w; note.push(teamChip(w) + ' wins ' + sx[1] + ' (' + sx[2] + ')'); });
      return { pts: pts, note: note.join(' · ') || 'No campaign spent money this round.' }; },
    reveal: function (it) { var q = cq(it); return { ans: q.ch[q.right], rule: q.why, src: q.topic ? 'Topic ' + q.topic : '' }; },
    states: function (it, showStorm) { var S = C().states; return '<div class="cgstates">' + it.st.map(function (k, j) { var s = S[k]; return '<div class="' + (showStorm && j === it.storm ? 'storm' : '') + '"><b>' + esc(s[1]) + '</b><span class="ev">' + s[2] + '</span><div class="small">electoral votes' + (showStorm && j === it.storm ? ' · 🌧️ storm' : '') + '</div></div>'; }).join('') + '</div>'; },
    map: function (G) { var S = C().states; return '<div class="cgtrack">' + G.score.map(function (s, t) { var mine = S.filter(function (x) { return G.won[x[0]] === t; });
      return '<div class="cgteam" style="--c:' + TEAMS[t][1] + ';display:block"><div class="row">' + teamChip(t) + '<span class="grow"></span><span class="small">🗳️ popular: ' + G.pop[t] + '</span><b style="font-size:22px">' + G.ev[t] + ' EV</b></div><div class="cgwon">' + mine.map(function (x) { return '<span style="background:' + TEAMS[t][1] + '">' + x[0] + ' ' + x[2] + '</span>'; }).join('') + '</div></div>'; }).join('') + '</div>'; },
    board: function (it, el, G) { var q = this.ask(it), E = C().raceEvents[it.ev]; mcBoard(q, el, '<div class="fb" style="margin-bottom:8px"><b>📰 ' + esc(E[0]) + '</b> · ' + esc(E[1]) + '</div>' + this.states(it, E[2] === 'storm')); },
    showBoard: function (it, el, G) { mcShow(el, it.o.indexOf(0)); var self = this;
      el.insertAdjacentHTML('beforeend', this.map(G));
      if (G.i + 1 >= G.deck.length) { var pw = G.pop.indexOf(Math.max.apply(null, G.pop)), ew = G.ev.indexOf(Math.max.apply(null, G.ev));
        el.insertAdjacentHTML('beforeend', '<div class="fb ok" style="margin-top:10px"><b>🗳️ Popular vote leader:</b> ' + teamChip(pw) + ' · <b>🏆 Electoral vote leader:</b> ' + teamChip(ew) + (pw !== ew ? '<div class="cgbig">They’re different! Winning the most votes overall doesn’t guarantee winning the Electoral College. This happened in 2000 and 2016.</div>' : '<div>This time the same campaign won both.</div>') + '</div>'); } },
    pad: function (q, el, send, mine) { var S = C().states, E = C().raceEvents[q.ev];
      q.pre = '<div class="cgrow" style="margin:0 0 10px"><b>📰 ' + esc(E[0]) + '</b><div class="small">' + esc(E[1]) + '</div></div>';
      mcPad(q, el, send, mine, [{ key: 'st', title: '🗺️ Where should your campaign spend its money?', opts: q.st.map(function (k, j) { return [j, S[k][1] + ' (' + S[k][2] + ')' + (E[2] === 'storm' && j === q.storm ? ' 🌧️' : '')]; }) }]); } };

  // =====================================================================================================
  // 📈 CHART CHALLENGE: read the (made-up) data
  // =====================================================================================================
  var PAL = ['#4ab0f5', '#ff9a3c', '#a685f2'];
  function chartSvg(ch, small) {
    var W = 640, Hh = small ? 250 : 320, L = 46, R = 16, T = 18, B = 46, max = 0;
    ch.s.forEach(function (s) { s[1].forEach(function (v) { if (v > max) max = v; }); }); max = Math.ceil(max / 20) * 20 || 100;
    var x0 = L, x1 = W - R, y0 = Hh - B, y1 = T, n = ch.x.length, out = ['<svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + esc(ch.t) + '" style="background:#0d1220;border-radius:12px;font-family:inherit">'];
    for (var g = 0; g <= max; g += max / 4) { var y = y0 - (y0 - y1) * g / max; out.push('<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y + '" y2="' + y + '" stroke="#ffffff22"/><text x="' + (x0 - 6) + '" y="' + (y + 4) + '" fill="#cfd6e6" font-size="12" text-anchor="end">' + g + (ch.u || '') + '</text>'); }
    var bw = (x1 - x0) / n;
    ch.x.forEach(function (lab, k) { out.push('<text x="' + (x0 + bw * (k + 0.5)) + '" y="' + (y0 + 18) + '" fill="#cfd6e6" font-size="' + (n > 6 ? 11 : 13) + '" text-anchor="middle">' + esc(lab) + '</text>'); });
    ch.s.forEach(function (s, si) {
      if (ch.k === 'bar') { var gw = bw * 0.7 / ch.s.length; s[1].forEach(function (v, k) { var h = (y0 - y1) * v / max, x = x0 + bw * k + bw * 0.15 + gw * si; out.push('<rect x="' + x + '" y="' + (y0 - h) + '" width="' + gw + '" height="' + h + '" rx="4" fill="' + PAL[si] + '"/><text x="' + (x + gw / 2) + '" y="' + (y0 - h - 5) + '" fill="#fff" font-size="12" text-anchor="middle">' + v + (ch.u || '') + '</text>'); }); }
      else { var pts = s[1].map(function (v, k) { return [x0 + bw * (k + 0.5), y0 - (y0 - y1) * v / max]; });
        out.push('<polyline points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="none" stroke="' + PAL[si] + '" stroke-width="4" stroke-linejoin="round"/>');
        pts.forEach(function (p, k) { out.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + PAL[si] + '"/>' + (ch.s.length === 1 ? '<text x="' + p[0] + '" y="' + (p[1] - 9) + '" fill="#fff" font-size="12" text-anchor="middle">' + s[1][k] + '</text>' : '')); }); }
    });
    if (ch.s.length > 1) ch.s.forEach(function (s, si) { out.push('<rect x="' + (x0 + 10 + si * 150) + '" y="' + (Hh - 16) + '" width="14" height="10" fill="' + PAL[si] + '"/><text x="' + (x0 + 28 + si * 150) + '" y="' + (Hh - 7) + '" fill="#cfd6e6" font-size="12">' + esc(s[0]) + '</text>'); });
    out.push('</svg>'); return out.join('');
  }
  GAMES.chart = { title: 'Chart Challenge', icon: '📈', rounds: 8, secs: 45, group: 'skill',
    blurb: 'Practice the exam’s data question: read made-up charts, find the trend, and spot which conclusions the data really supports.',
    how: ['A chart appears (made-up practice numbers, like the exam’s data question).', 'Answer about the trend, a supported conclusion, or one the data DOESN’T support.', 'Careful: a chart shows WHAT happened, not WHY. Claims about causes need other evidence.', 'Teams score for every right answer.'],
    deck: function (n) { var all = []; C().charts.forEach(function (c, ci) { c.q.forEach(function (q, qi) { all.push({ c: ci, q: qi }); }); });
      var a = shuffle(all), out = [], seen = {}; a.forEach(function (x) { if (out.length < n && !seen[x.c]) { seen[x.c] = 1; out.push(x); } }); a.forEach(function (x) { if (out.length < n && out.indexOf(x) < 0) out.push(x); });
      return out.map(function (x) { x.o = shuffle([0, 1, 2, 3]); return x; }); },
    ask: function (it) { var c = C().charts[it.c], q = c.q[it.q]; return { text: q[0], ch: it.o.map(function (k) { return q[1 + k]; }), c: it.c }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? this.ask(it).ch[v.a] : ''; },
    score: function (it, G, st) { return std(it, G, st); },
    reveal: function (it) { var q = C().charts[it.c].q[it.q]; return { ans: q[1], rule: q[5] }; },
    board: function (it, el) { var c = C().charts[it.c], q = this.ask(it);
      el.innerHTML = '<div class="small mute">📊 ' + esc(c.t) + ' · made-up practice numbers</div><div class="cgsvg">' + chartSvg(c) + '</div><div class="cgq" style="font-size:22px">' + esc(q.text) + '</div><div class="cgch">' + q.ch.map(function (x, k) { return '<div data-k="' + k + '"><b>' + 'ABCD'[k] + '.</b> ' + esc(x) + '</div>'; }).join('') + '</div>'; },
    showBoard: function (it, el) { mcShow(el, it.o.indexOf(0)); },
    pad: function (q, el, send, mine) { var c = C().charts[q.c]; q.pre = '<div class="small mute">📊 ' + esc(c.t) + '</div><div class="cgsvg">' + chartSvg(c, true) + '</div>'; mcPad(q, el, send, mine); } };

  // =====================================================================================================
  // ✍️ ARGUMENT RELAY: build an argument essay one part at a time; each team's essay is put together live
  // =====================================================================================================
  GAMES.relay = { title: 'Argument Relay', icon: '✍️', rounds: 5, secs: 50, roundsOpts: [5, 10, 15], group: 'skill',
    blurb: 'Build an argument essay together, one part at a time: claim, two pieces of evidence, reasoning, and a response to the other side.',
    how: ['The board shows an argument essay prompt and the required documents to use.', 'Five rounds build the essay: 🎯 claim, 📜 evidence #1, 📜 evidence #2, 🔗 reasoning, 🥊 response to the other side.', 'Pick the strongest version of each part. Your team’s essay uses the part most of your team picked.', 'After the fifth part, every team’s essay is shown, with each part scored on its own.'],
    init: function (G) { G.essay = G.score.map(function () { return []; }); },
    deck: function (n) { var R = shuffle(range(C().relay.length)), out = []; for (var k = 0; k < Math.ceil(n / 5) && k < R.length; k++) for (var p = 0; p < 5; p++) out.push({ r: R[k], k: p, o: shuffle([0, 1, 2, 3]) }); return out; },
    ask: function (it) { var R = C().relay[it.r], P = R.parts[it.k]; return { text: C().relayParts[it.k] + ': which is strongest?', prompt: R.p, docs: R.docs, part: it.k, ch: it.o.map(function (j) { return P[j]; }) }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? this.ask(it).ch[v.a] : ''; },
    score: function (it, G, st) { G.essay = G.essay || G.score.map(function () { return []; });
      st.forEach(function (s, t) { var a = top(s, 'a'); (G.essay[t] = G.essay[t] || [])[it.k] = a == null ? null : it.o[+a]; });
      return std(it, G, st); },
    reveal: function (it) { var P = C().relay[it.r].parts[it.k]; return { ans: P[0], rule: P[4] }; },
    board: function (it, el) { var q = this.ask(it);
      el.innerHTML = '<div class="fb" style="margin-bottom:8px"><b>✍️ Prompt:</b> ' + esc(q.prompt) + '<div class="small">📜 Use: ' + esc(q.docs) + '</div></div><div class="row" style="gap:6px">' + C().relayParts.map(function (p, k) { return '<span class="' + (k === it.k ? 'cgdbl' : 'small mute') + '">' + (k < it.k ? '✅ ' : '') + p + '</span>'; }).join('') + '</div>' +
        '<div class="cgq" style="font-size:22px">' + esc(q.text) + '</div><div class="cgch" style="grid-template-columns:1fr">' + q.ch.map(function (x, k) { return '<div data-k="' + k + '" style="font-size:18px"><b>' + 'ABCD'[k] + '.</b> ' + esc(x) + '</div>'; }).join('') + '</div>'; },
    showBoard: function (it, el, G) { mcShow(el, it.o.indexOf(0)); if (it.k !== 4) return; var R = C().relay[it.r];
      el.insertAdjacentHTML('beforeend', '<h3 style="margin:14px 0 4px">📝 Each team’s essay</h3><div class="cgessay">' + G.score.map(function (s, t) { var e = (G.essay || [])[t] || [];
        return '<div style="--c:' + TEAMS[t][1] + '">' + teamChip(t) + ' · ' + e.filter(function (x) { return x === 0; }).length + ' of 5 parts strong' + R.parts.map(function (P, k) { var x = e[k]; return '<p>' + (x === 0 ? '✅' : x == null ? '⬜' : '❌') + ' <b>' + C().relayParts[k] + ':</b> ' + (x == null ? '<i>no team choice (tie or no answers)</i>' : esc(P[x])) + '</p>'; }).join('') + '</div>'; }).join('') + '</div>'); },
    pad: function (q, el, send, mine) { q.pre = '<div class="small"><b>✍️</b> ' + esc(q.prompt) + '</div>'; mcPad(q, el, send, mine); } };

  // 🎯 Confidence: after every third round, students may say how sure they are before the answer shows. Optional, no points, anonymous.
  function cfRound(G) { return !!G.conf && (G.i + 1) % 3 === 0; }
  var CONF = [[1, '💪 I’m sure'], [2, '🤔 I think I’m right'], [3, '🎲 I’m guessing']];
  function teamMult(s, elig) { s.elig = elig; s.need = Math.ceil(elig / 2); s.den = Math.max(s.n, s.need); s.mult = s.den ? s.sum / s.den : 0; s.enough = s.n > 0 && s.n >= s.need; return s; }
  var GROUPS = [['warm', '⚡ Quick warm-ups (5 to 10 minutes)', ['vault', 'tug', 'flaw']], ['big', '🎲 Strategy games', ['court', 'branch', 'bill', 'race']], ['skill', '📝 Exam skills', ['chart', 'relay']]];

  // =====================================================================================================
  // THE PROJECTOR (#class)
  // =====================================================================================================
  var H = null;
  function save(G) { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} }
  function load() { try { var G = JSON.parse(localStorage.getItem(KEY) || 'null'); return G && GAMES[G.gid] && now() - G.made < 7.5 * 3600e3 ? G : null; } catch (e) { return null; } }
  function stopHost() { if (!H) return; clearInterval(H.tick); clearInterval(H.ping); clearTimeout(H.soon); if (H.conn) H.conn.close(); H = null; }
  function wide(main, on) { main.style.maxWidth = on ? '1500px' : ''; }

  // 📊 Class results: the projector keeps a tally of each round as it is revealed. No names, nothing sent anywhere, gone when the game is closed.
  function qText(gid, it) { return GAMES[gid].ask(it).text || ''; }
  function ansLabel(gid, it, v) { if (v == null || v === '') return ''; try { return GAMES[gid].label ? GAMES[gid].label(it, v) || '' : ''; } catch (e) { return ''; } }
  function roundName(G, i) { return 'Round ' + (i + 1); }
  function pc(a, b) { return b ? Math.round(100 * a / b) : null; }
  function topWrong(r) { var b = null, bn = 0; Object.keys(r.wrong || {}).forEach(function (k) { if (r.wrong[k] > bn) { bn = r.wrong[k]; b = k; } }); return b ? { a: b, p: pc(bn, r.n) } : null; }
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); var k = a.length >> 1; return !a.length ? null : a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; }
  function spread(r) { var P = r.pick || {}, ks = Object.keys(P).sort(function (a, b) { return P[b] - P[a]; }); if (!ks.length) return '';
    return '<div class="small" style="margin-top:4px">How the class answered: ' + ks.map(function (k) { return esc(k) + ' <b>' + P[k] + '</b>' + ((r.good || {})[k] ? ' <span style="color:var(--green)">(right)</span>' : ''); }).join(' · ') + (r.on > r.n ? ' · ⏰ no answer <b>' + (r.on - r.n) + '</b>' : '') + '</div>'; }
  function statsHtml(G) {
    var ALL = (G.stats || []).slice().sort(function (a, b) { return a.i - b.i; }), S = ALL.filter(function (r) { return r.n; });
    if (!S.length) return '<div class="cgq">📊 Class results</div><p class="cgbig">No answers came in during this game.</p>';
    var N = 0, SUM = 0, part = [], team = G.score.map(function () { return [0, 0]; }), TM = [], ON = 0, MISS = 0;
    S.forEach(function (r) { N += r.n; SUM += r.sum; TM = TM.concat(r.tm || []); if (r.on) { ON += r.on; MISS += Math.max(0, r.on - r.n); part.push(Math.min(1, r.n / r.on)); } r.team.forEach(function (x, t) { if (team[t]) { team[t][0] += x[0]; team[t][1] += x[1]; team[t][2] = (team[t][2] || 0) + ((r.el || [])[t] || 0); } }); });
    var avg = pc(SUM, N), pAvg = part.length ? Math.round(100 * part.reduce(function (a, b) { return a + b; }, 0) / part.length) : null;
    var half = Math.ceil(S.length / 2), h = [S.slice(0, half), S.slice(half)].map(function (a) { var n = 0, s2 = 0; a.forEach(function (r) { n += r.n; s2 += r.sum; }); return pc(s2, n); });
    var trend = S.length > 1 && h[1] != null ? h[0] + '% → ' + h[1] + '% ' + (h[1] > h[0] + 2 ? '↑' : h[1] < h[0] - 2 ? '↓' : '→') : '–';
    var tile = function (big, small) { return '<div><b>' + big + '</b><span>' + small + '</span></div>'; };
    var med = median(TM), joined = Object.keys(G.teamOf).length;
    var out = '<div class="cgq">📊 Class results</div>' + (joined < 5 ? '<p class="fb no" style="margin:8px 0">⚠️ Only ' + joined + ' student' + (joined === 1 ? '' : 's') + ' joined, so these numbers are too small to say much about the class.</p>' : '') +
      '<div class="cgst">' + tile(avg + '%', 'class average: ' + Math.round(SUM) + ' of ' + N + ' answers right') + tile(joined, 'students joined') +
      tile(pAvg == null ? '–' : pAvg + '%', 'answered each round, on average') + tile(ON ? pc(MISS, ON) + '%' : '–', 'ran out of time (' + MISS + ' of ' + ON + ' chances)') + tile(med != null ? (med / 1000).toFixed(1) + ' s' : '–', 'typical (median) time to answer') + tile(trend, 'first half → second half') + '</div>';
    out += '<h3 style="margin:16px 0 0">Round by round</h3><div class="cgbars">' + ALL.map(function (r) { var p = pc(r.sum, r.n); return '<div title="' + esc(roundName(G, r.i)) + '"><span>' + (p == null ? '–' : p + '%') + '</span>' + (p == null ? '' : '<i class="' + (p < 60 ? 'lo' : '') + '" style="height:' + Math.max(2, p) + '%"></i>') + '</div>'; }).join('') + '</div>' +
      '<div class="cgbl">' + ALL.map(function (r) { return '<span>' + (r.i + 1) + '</span>'; }).join('') + '</div>';
    var ranked = S.slice().sort(function (a, b) { return a.sum / a.n - b.sum / b.n; }), hard = ranked.slice(0, Math.min(3, ranked.length)), easy = ranked.length > 3 ? ranked[ranked.length - 1] : null;
    var row = function (r, em) { var w = topWrong(r); return '<button class="cghard" data-st="' + r.i + '"><div class="small mute">' + esc(roundName(G, r.i)) + ' · tap to show it on the board</div><div style="font-size:19px;font-weight:800;margin:4px 0">' + em + ' ' + pc(r.sum, r.n) + '% right: ' + esc(qText(G.gid, G.deck[r.i])) + '</div>' +
      (w && em === '🔁' ? '<div>❌ Most common wrong answer: <b>' + esc(w.a) + '</b> (' + w.p + '% picked it)</div>' : '') + '<div>✅ ' + esc(r.res.ans) + ' <span class="small mute">(' + Math.round(r.sum) + ' of ' + r.n + ' right)</span></div>' + spread(r) + '</button>'; };
    out += '<h3 style="margin:16px 0 0">🔁 Reteach these</h3>' + hard.map(function (r) { return row(r, '🔁'); }).join('') + (easy ? '<h3 style="margin:16px 0 0">⭐ The class has this one</h3>' + row(easy, '⭐') : '');
    var CF = S.filter(function (r) { return r.cfa; });
    if (CF.length) { var K = { rh: 0, ru: 0, wh: 0, wu: 0 }, an = 0, cn = 0; CF.forEach(function (r) { an += r.n; cn += r.cfn; Object.keys(K).forEach(function (k) { K[k] += r.cfk[k]; }); });
      out += '<h3 style="margin:16px 0 0">🎯 How sure were they?</h3><p class="small mute" style="margin:4px 0">Asked on ' + CF.length + ' round' + (CF.length > 1 ? 's' : '') + '. ' + cn + ' of ' + an + ' answers came with a confidence tap (it was optional). Being unsure is not the same as not knowing.</p>' +
        '<div class="cgst">' + tile(K.rh, '✅ right and sure') + tile(K.ru, '✅ right but unsure') + tile(K.wh, '⚠️ wrong but sure') + tile(K.wu, '❓ wrong and unsure') + '</div>'; }
    var tOrder = G.score.map(function (x, t) { return t; }).sort(function (a, b) { return G.score[b] - G.score[a]; });
    out += '<h3 style="margin:16px 0 6px">Teams</h3>' + tOrder.map(function (t) { return '<div class="cgteam" style="--c:' + TEAMS[t][1] + ';margin:6px 0"><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><span>' + (team[t][1] ? pc(team[t][0], team[t][1]) + '% right (' + Math.round(team[t][0]) + ' of ' + team[t][1] + ')' : 'no answers') + (team[t][2] ? ' · answered ' + Math.min(100, pc(team[t][1], team[t][2])) + '% of chances' : '') + '</span><span class="pts">' + G.score[t] + '</span></div>'; }).join('') +
      '<p class="small mute" style="margin-top:12px">“% right” is real accuracy (right answers out of answers given). “Answered” is participation. Team points use a separate rule (right answers out of the larger of answers or half the team), so points and accuracy can differ. No names, and nothing is saved: these numbers disappear when you close the game.</p>';
    return out;
  }
  function statsShow(G, i) {
    var g = GAMES[G.gid], it = G.deck[i], r = (G.stats || []).filter(function (x) { return x.i === i; })[0]; if (!r) return;
    var ov = document.createElement('div'); ov.className = 'cgov'; ov.innerHTML = '<div class="in"><div class="row" style="margin-bottom:8px"><span class="grow small mute">' + esc(roundName(G, i)) + '</span><button class="btn primary" id="cgovx">✖ Back to the results</button></div><div id="cgovb"></div></div>';
    document.body.appendChild(ov); var b = ov.querySelector('#cgovb'); g.board(it, b, G);
    [].forEach.call(b.querySelectorAll('.cgvault,.cgrope,.cgbill,.cgbench,.cglegend,.cgtrack'), function (x) { x.remove(); });
    [].forEach.call(b.querySelectorAll('p.cgbig'), function (x) { if (/📱/.test(x.textContent)) x.remove(); });
    if (b.querySelector('.cgch') && it.o) { var rp = G.gid === 'flaw' ? it.o.indexOf(it.i) : it.o.indexOf(0); mcShow(b, rp); }
    var w = topWrong(r);
    b.insertAdjacentHTML('beforeend', '<div class="fb ok" style="margin-top:12px"><div class="cgbig"><b>' + esc(r.res.ans) + '</b></div>' + (r.res.rule ? '<div>' + esc(r.res.rule) + '</div>' : '') + ref(r.res.src) +
      '<div class="cgbig" style="margin-top:8px">' + pc(r.sum, r.n) + '% of the class got it right (' + Math.round(r.sum) + ' of ' + r.n + ').' + (w ? ' Most common wrong answer: <b>' + esc(w.a) + '</b> (' + w.p + '%).' : '') + '</div>' + spread(r) + '</div>');
    ov.querySelector('#cgovx').onclick = function () { ov.remove(); };
  }

  function host(main) {
    css(); stopHost(); wide(main, true);
    var old = load();
    main.innerHTML = '<div class="crumbs"><a class="back" href="#">← Home</a></div><div class="card"><h2>👥 Class games</h2><p>For the whole class, on the projector. Students join on their Chromebooks or phones at <b>asl.cool/apgov</b> › <b>🙋 Join a class game</b>, with the code this screen shows. No sign-in and no names: everyone is put on a color team.</p>' +
      (old ? '<div class="fb ok" style="margin-bottom:12px"><b>A game is still open:</b> ' + GAMES[old.gid].icon + ' ' + esc(GAMES[old.gid].title) + ' · code ' + esc(old.code) + ' · ' + (old.phase === 'lobby' ? 'waiting to start' : old.phase === 'end' ? 'finished' : 'round ' + (old.i + 1) + ' of ' + old.deck.length) + '<div class="row" style="margin-top:8px"><button class="btn primary" id="cgcont">▶ Go back to it</button><button class="btn" id="cgdrop">✖ Close it</button></div></div>' : '') +
      GROUPS.map(function (gr) { return '<h3 style="margin:14px 0 8px">' + gr[1] + '</h3><div class="cgcards">' + gr[2].map(function (id) { var g = GAMES[id]; return '<button class="cgcard" data-g="' + id + '"><b>' + g.icon + ' ' + esc(g.title) + '</b>' + esc(g.blurb) + (g.teams ? '<div class="small" style="margin-top:6px">👥 Always ' + g.teams + ' teams</div>' : '') + '</button>'; }).join('') + '</div>'; }).join('') +
      '<div id="cgset"></div></div>';
    if (old) { main.querySelector('#cgcont').onclick = function () { run(main, old); };
      main.querySelector('#cgdrop').onclick = function () { api(old.code, 'end', { k: old.k }).catch(function () {}); localStorage.removeItem(KEY); host(main); }; }
    [].forEach.call(main.querySelectorAll('[data-g]'), function (b) { b.onclick = function () {
      [].forEach.call(main.querySelectorAll('[data-g]'), function (x) { x.classList.toggle('on', x === b); });
      var id = b.getAttribute('data-g'), g = GAMES[id], box = main.querySelector('#cgset'), ro = g.roundsOpts || [4, 6, 8, 10, 12].concat([g.rounds]).filter(function (v, k, a) { return a.indexOf(v) === k; }).sort(function (x, y) { return x - y; });
      box.innerHTML = '<div class="card cgset" style="margin-top:14px;background:var(--card2)"><h3>' + g.icon + ' ' + esc(g.title) + '</h3><ol>' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
        '<div class="row">' + (g.teams ? '<span>👥 ' + g.teams + ' teams</span>' : '<label>Teams: <select id="cgnt">' + [2, 3, 4, 5, 6].map(function (n) { return '<option' + (n === 4 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>') +
        '<label>Rounds: <select id="cgnr">' + ro.map(function (n) { return '<option' + (n === g.rounds ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        '<label>Seconds to answer: <select id="cgns">' + [15, 20, 25, 30, 35, 40, 45, 50, 60, 90].concat([g.secs]).filter(function (v, k, a) { return a.indexOf(v) === k; }).sort(function (x, y) { return x - y; }).map(function (n) { return '<option' + (n === g.secs ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        '<label title="After every third round, students can say how sure they are before the answer is shown. Optional for students; no points."><input type="checkbox" id="cgcf" checked> 🎯 Ask how sure students are</label>' +
        '<span class="grow"></span><button class="btn primary" id="cgmake">Open the game ➜</button></div><div id="cgerr" class="small"></div></div>';
      box.querySelector('#cgmake').onclick = function () { this.disabled = true; var nt = g.teams || +box.querySelector('#cgnt').value; make(main, id, nt, +box.querySelector('#cgnr').value, +box.querySelector('#cgns').value, box.querySelector('#cgerr'), this, box.querySelector('#cgcf').checked); };
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }; });
  }
  function make(main, gid, nt, nr, secs, err, btn, conf) {
    var k = hex(32), tries = 0;
    (function attempt() {
      var code = String(10000 + Math.floor(Math.random() * 90000));
      api(code, 'setup', { k: k }).then(function (j) {
        if (j.ok) { var G = { gid: gid, code: code, k: k, made: now(), nt: nt, secs: secs, teamOf: {}, score: [], phase: 'lobby', i: -1, deck: GAMES[gid].deck(nr), ans: {}, conf: conf !== false };
          for (var t = 0; t < nt; t++) G.score.push(0); if (GAMES[gid].init) GAMES[gid].init(G); save(G); run(main, G); }
        else if (j.status === 409 && ++tries < 6) attempt();
        else { err.textContent = '⚠ Could not open a game room (' + (j.error || j.status) + '). Check the internet and try again.'; btn.disabled = false; }
      }).catch(function () { err.textContent = '⚠ Could not reach asl.cool. Check the internet and try again.'; btn.disabled = false; });
    })();
  }

  function run(main, G) {
    css(); stopHost(); wide(main, true);
    var g = GAMES[G.gid];
    H = { G: G, on: {} };
    main.innerHTML = '<div class="cgbar"><span style="font-size:28px">' + g.icon + '</span><b style="font-size:22px">' + esc(g.title) + '</b><span class="small">Join at <b>asl.cool/apgov</b> › 🙋 Join a class game · code</span><span class="cgcode">' + esc(G.code) + '</span>' +
      '<span class="grow"></span><span id="cgnet" class="small">…</span><span id="cgcount" class="small"></span><span class="cgtime" id="cgtime"></span></div>' +
      '<div class="cg"><div class="stage" id="cgstage"></div><div class="side"><div id="cgteams" style="display:grid;gap:8px"></div><div id="cgctl" style="display:grid;gap:8px"></div></div></div>';
    var stage = main.querySelector('#cgstage');
    H.conn = Conn(wsUrl(G.code, 'role=host&k=' + G.k), onMsg, function (up) { var n = main.querySelector('#cgnet'); if (n) n.innerHTML = up ? '🟢 connected' : '🟠 reconnecting…'; if (up) publish(); });
    function onMsg(m) {
      if (m.t === 'roster') { H.on = m.on || {}; (m.ids || []).forEach(assign); if (m.r != null && m.r === rkey() && m.ans) Object.keys(m.ans).forEach(function (id) { G.ans[id] = m.ans[id]; }); save(G); publish(); side(); }
      if (m.t === 'join') { H.on[m.id] = 1; if (assign(m.id)) { save(G); publish(); } side(); }
      if (m.t === 'left') { delete H.on[m.id]; side(); }
      if (m.t === 'ans' && m.r === rkey() && G.phase === 'ask') { G.lk = G.lk || {}; G.cf = G.cf || {};
        if (m.v && m.v._lk) { G.lk[m.id] = 1; G.cf[m.id] = m.v._cf || 0; m.v = m.v._v; } else if (G.lk[m.id]) return;
        G.ans[m.id] = m.v; if (G.t0) (G.atm = G.atm || {})[m.id] = now() - G.t0; save(G); side(); }
      if (m.t === 'over') { localStorage.removeItem(KEY); stage.innerHTML = '<p>This game was closed.</p><a class="btn primary" href="#class">New game</a>'; }
    }
    function assign(id) {
      if (G.teamOf[id] != null) return false;
      var c = G.score.map(function () { return 0; }); Object.keys(G.teamOf).forEach(function (x) { c[G.teamOf[x]]++; });
      var min = Math.min.apply(null, c), opts = []; c.forEach(function (n, t) { if (n === min) opts.push(t); }); G.teamOf[id] = pick(opts); return true;
    }
    function rkey() { return G.code + '-' + G.i + '-' + G.phase.replace('show', 'ask'); }
    function online() { return Object.keys(H.on).filter(function (id) { return G.teamOf[id] != null; }); }
    function publish() {
      var it = G.deck[G.i], q = G.phase === 'ask' || G.phase === 'show' ? g.ask(it) : null;
      if (q && G.gid === 'branch') q.roles = G.score.map(function (s, t) { return roleOf(t, G.i); });
      H.conn.send({ a: 'pub', s: { r: G.phase === 'lobby' || G.phase === 'end' ? G.code + '-' + G.phase : rkey(), g: G.gid, ph: G.phase, open: G.phase === 'ask', ends: G.ends || 0, secs: G.secs, n: G.i + 1, of: G.deck.length,
        q: q, res: G.phase === 'show' ? G.res : null, nt: G.nt, teamOf: G.teamOf, score: G.score, cf: G.phase === 'ask' && G.cfRound ? 1 : 0 } });
    }
    function side() {
      var tb = main.querySelector('#cgteams'); if (!tb) return;
      var mem = G.score.map(function () { return []; }); Object.keys(G.teamOf).forEach(function (id) { mem[G.teamOf[id]].push(id); });
      var order = G.score.map(function (s, t) { return t; }); if (G.phase !== 'lobby') order.sort(function (a, b) { return G.score[b] - G.score[a]; });
      tb.innerHTML = order.map(function (t) { var on = mem[t].filter(function (id) { return H.on[id]; });
        var out = (G.out || [])[t] || 0, canFix = G.phase === 'show';
        return '<div class="cgteam" style="--c:' + TEAMS[t][1] + '"><div><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><div class="sub">' + on.length + ' playing' + (out ? ' · 📵 ' + out + ' device' + (out > 1 ? 's' : '') + ' out' : '') + '</div>' +
          (canFix ? '<div class="sub cgout" title="A device that is stuck or broken: leave it out of the team count from the next round">📵 <button data-out="' + t + '" data-d="-1" aria-label="One fewer device out">−</button> <button data-out="' + t + '" data-d="1" aria-label="One more device out">+</button></div>' : '') +
          (G.phase === 'ask' ? '<div class="cgdots">' + on.map(function (id) { return '<i' + (G.ans[id] !== undefined ? ' class="y"' : '') + '></i>'; }).join('') + '</div>' : '') + '</div><span class="pts">' + G.score[t] + '</span></div>'; }).join('');
      [].forEach.call(tb.querySelectorAll('[data-out]'), function (b) { b.onclick = function () { var t = +b.getAttribute('data-out'); G.out = G.out || G.score.map(function () { return 0; });
        var on = online().filter(function (id) { return G.teamOf[id] === t; }).length; G.out[t] = Math.max(0, Math.min(on, (G.out[t] || 0) + +b.getAttribute('data-d'))); save(G); side(); }; });
      var on = online(), done = on.filter(function (id) { return G.ans[id] !== undefined; }).length;
      main.querySelector('#cgcount').textContent = G.phase === 'ask' ? '✋ ' + done + ' of ' + on.length + ' answered' : '👥 ' + on.length + ' playing';
      if (G.phase === 'ask' && g.live) g.live(G, stage);
      if (G.phase === 'ask' && on.length && done >= on.length && !H.soon) { H.soon = setTimeout(function () { H.soon = null; if (G.phase === 'ask' && online().every(function (id) { return G.ans[id] !== undefined; })) reveal(); }, 1500); }
    }
    function ctl(html) { main.querySelector('#cgctl').innerHTML = html; }
    function draw() {
      var it = G.deck[G.i];
      if (G.phase === 'lobby') {
        stage.innerHTML = '<div style="text-align:center"><div class="cgq">Join the game!</div><p class="cgbig">On a Chromebook or phone, go to</p><div style="font-size:48px;font-weight:900">asl.cool/apgov</div><p class="cgbig">and tap <b>🙋 Join a class game</b>. The code is</p><div class="cgcode" style="font-size:90px">' + esc(G.code) + '</div>' +
          '<h3>' + g.icon + ' How to play ' + esc(g.title) + '</h3><ol style="text-align:left;max-width:760px;margin:0 auto" class="cgbig">' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
          '<p style="max-width:760px;margin:10px auto 0">👥 <b>Everyone counts:</b> your team’s score is its right answers out of everyone who answered, or out of half the team, whichever is bigger. One player can’t carry the team alone, so everybody answer!</p></div>';
        ctl('<button class="btn primary" id="cggo">▶ Start the game</button><button class="btn" id="cgmix">🔀 Mix the teams</button><button class="btn" id="cgend">✖ Close the game</button>');
        main.querySelector('#cggo').onclick = function () { G.i = 0; ask(); };
        main.querySelector('#cgmix').onclick = function () { var ids = shuffle(Object.keys(G.teamOf)); G.teamOf = {}; ids.forEach(function (id, k) { G.teamOf[id] = k % G.nt; }); save(G); publish(); side(); };
      } else if (G.phase === 'ask') {
        g.board(it, stage, G);
        stage.insertAdjacentHTML('afterbegin', '<div class="small mute">Round ' + (G.i + 1) + ' of ' + G.deck.length + '</div>');
        ctl('<button class="btn primary" id="cgrev">👀 Show the answer now</button><button class="btn" id="cgmore">⏱ +15 seconds</button><button class="btn" id="cgend">✖ Close the game</button>');
        main.querySelector('#cgrev').onclick = reveal;
        main.querySelector('#cgmore').onclick = function () { G.ends = Math.max(G.ends, now()) + 15000; save(G); publish(); };
      } else if (G.phase === 'show') {
        g.board(it, stage, G); g.showBoard(it, stage, G);
        var r = G.res;
        stage.insertAdjacentHTML('beforeend', '<div class="fb ok" style="margin-top:12px"><div class="cgbig"><b>✅ ' + esc(r.ans) + '</b></div>' + (r.rule ? '<div>' + esc(r.rule) + '</div>' : '') + ref(r.src) +
          '<div style="margin-top:8px">' + G.score.map(function (s, t) { return teamChip(t) + ' ' + (r.pts[t] >= 0 ? '+' : '') + r.pts[t]; }).join(' · ') + '</div>' + (r.note ? '<div class="small" style="margin-top:4px">' + r.note + '</div>' : '') + '</div>');
        var last = G.i + 1 >= G.deck.length;
        ctl('<button class="btn primary" id="cgnext">' + (last ? '🏆 Final scores' : 'Next ➜') + '</button><button class="btn" id="cgend">✖ Close the game</button>');
        main.querySelector('#cgnext').onclick = next;
      } else if (G.phase === 'end') {
        var order = G.score.map(function (s, t) { return t; }).sort(function (a, b) { return G.score[b] - G.score[a]; });
        stage.innerHTML = '<div style="text-align:center"><div class="cgq">🏆 Final scores</div>' + order.map(function (t, k) { return '<div class="cgteam" style="--c:' + TEAMS[t][1] + ';max-width:640px;margin:8px auto;font-size:' + (k ? 22 : 30) + 'px"><span>' + (['🥇', '🥈', '🥉'][k] || (k + 1) + '.') + '</span><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><span class="pts">' + G.score[t] + (G.gid === 'race' ? ' EV' : '') + '</span></div>'; }).join('') + '</div>' +
          (G.gid === 'race' ? GAMES.race.map(G) : G.gid === 'bill' ? GAMES.bill.track(G) : '');
        if (G.view === 'stats') { stage.innerHTML = statsHtml(G); [].forEach.call(stage.querySelectorAll('[data-st]'), function (b) { b.onclick = function () { statsShow(G, +b.getAttribute('data-st')); }; }); }
        ctl((G.view === 'stats' ? '<button class="btn primary" id="cgview">🏆 Final scores</button>' : '<button class="btn primary" id="cgview">📊 Class results</button>') + '<a class="btn" href="#class">🎮 Play another game</a><button class="btn" id="cgend">✖ Close the game</button>');
        main.querySelector('#cgview').onclick = function () { G.view = G.view === 'stats' ? '' : 'stats'; save(G); draw(); };
      }
      var ce = main.querySelector('#cgend'); if (ce) ce.onclick = function () { if (G.phase !== 'end' && !confirm('Close this game for everyone?')) return; api(G.code, 'end', { k: G.k }).catch(function () {}); localStorage.removeItem(KEY); stopHost(); host(main); };
      side();
    }
    function freeze() { G.out = G.out || G.score.map(function () { return 0; }); G.elig = G.score.map(function () { return 0; });
      online().forEach(function (id) { G.elig[G.teamOf[id]]++; }); G.elig = G.elig.map(function (n, t) { return Math.max(0, n - (G.out[t] || 0)); }); }
    function ask() { G.phase = 'ask'; G.ans = {}; G.t0 = now(); G.atm = {}; G.cf = {}; G.lk = {}; G.cfRound = cfRound(G); freeze(); G.ends = now() + G.secs * 1000; save(G); draw(); publish(); }
    function reveal() {
      if (G.phase !== 'ask') return;
      var it = G.deck[G.i], st = G.score.map(function () { return { n: 0, sum: 0, vk: {} }; }), ok = {};
      G.ansList = [];
      Object.keys(G.ans).forEach(function (id) { var t = G.teamOf[id], v = G.ans[id]; if (t == null || st[t] == null) return; var r = g.right(it, v); ok[id] = r; G.ansList.push(v);
        var s = st[t]; s.n++; s.sum += r; if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { var x = v[k]; if (x == null || typeof x === 'object') return; s.vk[k] = s.vk[k] || {}; s.vk[k][x] = (s.vk[k][x] || 0) + 1; }); });
      st.forEach(function (s, t) { teamMult(s, (G.elig || [])[t] || 0); });
      var sc = g.score(it, G, st, G.i + 1 >= G.deck.length);
      sc.pts.forEach(function (p, t) { G.score[t] = Math.max(0, G.score[t] + p); });
      var rv = g.reveal(it), rs = { i: G.i, on: online().length, n: 0, sum: 0, team: G.score.map(function () { return [0, 0]; }), el: (G.elig || []).slice(), wrong: {}, pick: {}, good: {}, tm: [], cfa: !!G.cfRound, cfn: 0, cfk: { rh: 0, ru: 0, wh: 0, wu: 0 }, res: { ans: rv.ans, rule: rv.rule || '', src: rv.src || '' } };
      Object.keys(ok).forEach(function (id) { var t = G.teamOf[id], r = ok[id]; rs.n++; rs.sum += r; rs.team[t][0] += r; rs.team[t][1]++; if (G.atm && G.atm[id] != null) rs.tm.push(G.atm[id]);
        var c = (G.cf || {})[id]; if (G.cfRound && c) { rs.cfn++; rs.cfk[(r >= 1 ? 'r' : 'w') + (c === 1 ? 'h' : 'u')]++; }
        var L = ansLabel(G.gid, it, G.ans[id]); if (L) { rs.pick[L] = (rs.pick[L] || 0) + 1; if (r >= 1) rs.good[L] = 1; } if (r < 1 && L) rs.wrong[L] = (rs.wrong[L] || 0) + 1; });
      G.stats = (G.stats || []).filter(function (x) { return x.i !== G.i; }).concat([rs]);
      G.res = { ok: ok, ans: rv.ans, rule: rv.rule, src: rv.src, pts: sc.pts, note: sc.note || '' };
      G.phase = 'show'; save(G); draw(); publish();
    }
    function next() { G.i++; if (G.i >= G.deck.length) { G.phase = 'end'; save(G); draw(); publish(); return; } ask(); }
    H.tick = setInterval(function () {
      var tm = main.querySelector('#cgtime'); if (!tm) { stopHost(); return; }
      if (G.phase === 'ask') { var left = Math.max(0, Math.ceil((G.ends - now()) / 1000)); tm.textContent = left; tm.classList.toggle('low', left <= 5); if (left <= 0) reveal(); } else tm.textContent = '';
    }, 250);
    H.ping = setInterval(function () { if (H && H.G === G) H.conn.send({ a: 'ping' }); }, 25000);
    draw();
  }

  // =====================================================================================================
  // A STUDENT (#join)
  // =====================================================================================================
  var P = null;
  function stopPlayer() { if (P) { if (P.conn) P.conn.close(); clearInterval(P.tick); P = null; } }
  function join(main, code) {
    css(); stopHost(); stopPlayer(); wide(main, false);
    code = code || (/[?&]c=(\d{5})/.exec(location.hash) || [])[1] || '';
    main.innerHTML = '<div class="crumbs"><a class="back" href="#">← Home</a></div><div class="card cgp"><h2>🙋 Join a class game</h2><p>Type the 5-digit code on the board.</p><form id="cgjf" class="row"><input id="cgjc" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" value="' + esc(code) + '" style="font-size:36px;font-weight:900;letter-spacing:8px;width:220px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:var(--ink)" aria-label="Game code">' +
      '<button class="btn primary" style="font-size:20px">Join ➜</button></form><div id="cgjerr" class="small" style="margin-top:8px" role="status"></div><p class="small">No sign-in and no names. You’ll be put on a color team.</p></div>';
    var inp = main.querySelector('#cgjc');
    main.querySelector('#cgjf').onsubmit = function (e) { e.preventDefault(); var c = inp.value.replace(/\D/g, ''); if (c.length !== 5) { main.querySelector('#cgjerr').textContent = 'The code has 5 numbers.'; return; }
      main.querySelector('#cgjerr').textContent = 'Looking for the game…';
      api(c, 'peek').then(function (j) { if (j.ok) { history.replaceState(null, '', '#join?c=' + c); play(main, c); } else main.querySelector('#cgjerr').textContent = '⚠ No game with that code. Check the board and try again.'; })
        .catch(function () { main.querySelector('#cgjerr').textContent = '⚠ Could not reach asl.cool. Check the internet.'; }); };
    if (code.length === 5 && /[?&]c=/.test(location.hash)) main.querySelector('#cgjf').onsubmit({ preventDefault: function () {} }); else inp.focus();
  }
  function play(main, code) {
    var tok = localStorage.getItem(TOKK); if (!tok) { tok = hex(24); localStorage.setItem(TOKK, tok); }
    P = { me: null, s: null, r: null, mine: undefined, ends: 0 };
    main.innerHTML = '<div class="cgp"><div class="cgban" id="cgban" style="background:var(--card2);color:var(--ink)">⏳ Joining…</div><div class="card" id="cgbody"><p>Connecting…</p></div><p class="small" style="text-align:center">Game ' + esc(code) + ' · <span id="cgnet">…</span></p></div>';
    var body = main.querySelector('#cgbody');
    P.conn = Conn(wsUrl(code, 'role=p&tok=' + tok), function (m) {
      if (m.t === 'me') { P.me = m.id; }
      if (m.t === 's') { render(m.s); }
      if (m.t === 'got' && P.s && m.r === P.s.r) { P.mine = m.v; if (m.v && m.v._lk && P.s.ph === 'ask') { lockedView(P.s); return; } var g = main.querySelector('#cgsent'); if (g) g.textContent = '✓ Sent! You can change it until time is up.'; }
      if (m.t === 'over') { body.innerHTML = '<p>The game is over. Thanks for playing! 🏛️</p><a class="btn" href="#">🏠 Home</a>'; main.querySelector('#cgban').textContent = '🏁 Game over'; }
    }, function (up) { var n = main.querySelector('#cgnet'); if (n) n.textContent = up ? '🟢 connected' : '🟠 reconnecting…'; });
    P.tick = setInterval(function () { var tm = main.querySelector('#cgtm'); if (!tm || !P || !P.s || P.s.ph !== 'ask') return; var left = Math.max(0, Math.ceil((P.ends - now()) / 1000)); tm.textContent = '⏱ ' + left; }, 250);
    function lockedView(s) {
      var c = P.mine && P.mine._cf;
      body.innerHTML = '<div class="small">Round ' + s.n + ' of ' + s.of + '</div><div class="cgres">🔒 Locked in!</div><p style="text-align:center"><b>How sure are you?</b> <span class="small">(optional, no points)</span></p><div class="cgpad">' +
        CONF.map(function (x) { return '<button data-cf="' + x[0] + '"' + (c === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div><p class="small" style="text-align:center">👀 The answer shows when time is up.</p>';
      [].forEach.call(body.querySelectorAll('[data-cf]'), function (b) { b.onclick = function () { P.mine = { _v: P.mine._v, _cf: +b.getAttribute('data-cf'), _lk: 1 }; P.conn.send({ a: 'ans', r: s.r, v: P.mine }); lockedView(s); }; });
    }
    function render(s) {
      var newRound = !P.s || s.r !== P.s.r || s.ph !== P.s.ph; P.s = s;
      if (s.ph === 'ask') P.ends = Math.min(now() + s.secs * 1000 + 2000, Math.max(now(), s.ends || 0));
      if (P.r !== s.r) { P.r = s.r; P.mine = undefined; }
      var t = s.teamOf ? s.teamOf[P.me] : null, ban = main.querySelector('#cgban'), g = GAMES[s.g];
      if (t != null) { ban.style.background = TEAMS[t][1]; ban.style.color = '#111'; ban.innerHTML = '<span>' + TEAMS[t][2] + '</span><span class="grow">' + TEAMS[t][0] + ' team</span><span>' + s.score[t] + '</span>' + (s.ph === 'ask' ? '<span id="cgtm"></span>' : ''); }
      if (!newRound && s.ph === 'ask') return;
      if (s.ph === 'lobby') body.innerHTML = '<div class="cgres">' + (g ? g.icon + ' ' + esc(g.title) : '') + '</div><p style="text-align:center">You’re in! 👀 Look at the board. The game starts soon.</p>' + (g ? '<ol class="small">' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '');
      else if (s.ph === 'ask' && g) { body.innerHTML = '<div class="small">Round ' + s.n + ' of ' + s.of + '</div><div id="cgpad"></div><div class="cgsent" id="cgsent" role="status"></div>';
        var mine = P.mine && P.mine._lk ? P.mine._v : P.mine;
        if (P.mine && P.mine._lk) lockedView(s); else {
        g.pad(s.q, body.querySelector('#cgpad'), function (v) { P.conn.send({ a: 'ans', r: s.r, v: v }); var x = body.querySelector('#cgsent'); if (x) x.textContent = 'Sending…'; }, mine, t);
        if (s.cf) { var lb = document.createElement('div'); lb.className = 'row'; lb.style.marginTop = '12px'; lb.innerHTML = '<button class="btn primary" id="cglock">🔒 Lock in my answer</button><span class="small grow">Then you can say how sure you are (optional).</span>'; body.appendChild(lb);
          body.querySelector('#cglock').onclick = function () { if (P.mine === undefined) { var x = body.querySelector('#cgsent'); if (x) x.textContent = 'Pick an answer first.'; return; }
            var v = P.mine && P.mine._lk ? P.mine._v : P.mine; P.mine = { _v: v, _cf: 0, _lk: 1 }; P.conn.send({ a: 'ans', r: s.r, v: P.mine }); lockedView(s); }; } } }
      else if (s.ph === 'show' && s.res) { var ok = s.res.ok ? s.res.ok[P.me] : undefined;
        body.innerHTML = '<div class="cgres">' + (ok === undefined ? '⏰ You didn’t answer this one.' : ok >= 1 ? '✅ You got it!' : ok > 0 ? '🟡 ' + Math.round(ok * 100) + '% right' : '❌ Not this time') + '</div><div class="fb ' + (ok >= 1 ? 'ok' : 'no') + '"><b>' + esc(s.res.ans) + '</b>' + (s.res.rule ? '<div>' + esc(s.res.rule) + '</div>' : '') + ref(s.res.src) + '</div>' +
          (s.g === 'vault' && s.q ? (function () { var m = /(\d+)/.exec(s.res.ans); return m ? '<img src="img/num/' + m[1] + '.jpg" alt="" style="width:100%;max-width:320px;display:block;margin:10px auto;border-radius:12px" onerror="this.remove()">' : ''; })() : '') +
          (t != null ? '<p style="text-align:center;font-size:20px">Your team: <b>' + (s.res.pts[t] >= 0 ? '+' : '') + s.res.pts[t] + '</b></p>' : '') + '<p class="small" style="text-align:center">👀 Look at the board.</p>'; }
      else if (s.ph === 'end') { var order = s.score.map(function (x, k) { return k; }).sort(function (a, b) { return s.score[b] - s.score[a]; }), place = t != null ? order.indexOf(t) : -1;
        body.innerHTML = '<div class="cgres">' + (place === 0 ? '🏆 Your team won!' : place > 0 ? ['', '🥈 2nd place!', '🥉 3rd place!'][place] || ('Your team came in ' + (place + 1) + 'th.') : '🏁 Game over') + '</div>' + order.map(function (k, n) { return '<div>' + (n + 1) + '. ' + teamChip(k) + ' · ' + s.score[k] + '</div>'; }).join('') + '<p class="small" style="margin-top:10px">Thanks for playing!</p>'; }
      else body.innerHTML = '<p>👀 Look at the board…</p>';
    }
  }
  window.addEventListener('hashchange', function () { var h = location.hash; if (!/^#class/.test(h)) stopHost(); if (!/^#join/.test(h)) stopPlayer(); if (!/^#(class|join)/.test(h)) { var m = document.getElementById('app'); if (m) m.style.maxWidth = ''; } });
  window.GOVGAMES = { host: host, join: join, games: GAMES, _stats: statsHtml, _mult: teamMult, _chart: chartSvg, _tug: tugItems, _top: top };
})();

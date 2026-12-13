/* asl.cool class game pack (kit/classpack.js, 2026-12-11).
   One shared engine for projector class games on the study sites that run on a multiple-choice question bank
   (aphg, micro, carcare, grammar, anatomy, forensics). Built from the permit course's engine (dmv/class.js) and
   the AP Gov fork (apgov/class.js), with generic games and no subject art.

   HOW IT WORKS
   - The teacher's projector (host) runs the game. Students join on Chromebooks or phones with a 5-digit code.
   - Messages go through the small room on asl.cool (rt/dmv-room.js, /rt/dmv/<code>/...). It only passes messages along.
   - No sign-in and no names: a student is a number (p1, p2...) on a color team. Nothing about a student is sent.
   - Teams score by the SHARE of their members who get it right (right answers out of the larger of answers or half the
     team), so no single player can sink a team, and no single player can carry it.
   - Solo mode: the same games for one player, no timer, nothing sent anywhere. Best scores stay on the device.

   A SITE USES IT LIKE THIS (a few lines in its app.js; the file is loaded the first time it is needed):
     CLASSPACK.open(mainElement, 'host' | 'join' | 'solo', {
       site: 'aphg', name: 'AP Human Geography', url: 'asl.cool/aphg',
       r: { home: '#', host: '#classgames', join: '#join', solo: '#solo' },      // the site's own routes
       units: [{ id: '1', name: 'Unit 1: Thinking Geographically' }, ...],         // the units the teacher can pick
       bank: function (unitIds) { return [ { q, c: [choices], a: rightIndex, why, w: [why for each choice] (optional), unit, id (optional: a stable id; needed when the bank builds choices at random), fig (optional html: drawn on the board AND on each student device from that device's own copy of the bank; only a short key goes through the room), keep (optional: do not shuffle) } ] }
     });
   A site may add its own games: cfg.games = function (api) { return { id: { ...a game below..., bank: function () { return items; }, qfrom: 'Questions: ...', soloNote: '...' } }; }
   (bank: the game's own questions instead of cfg.bank, and no unit picker; api: TEAMS, teamChip, tn, vote, pct, range, shuffle, pick, esc, plain, calm).
   Choices are always shuffled (the right one is often stored first). "All of the above"-style choices stay at the end.
   Questions a teacher hid in the Teacher Portal (window.ASLF.hq) stay out of the games, even on the teacher's own screen. */
(function () {
  'use strict';
  var TEAMS = [['Red', '#ef5b5b', '🔴'], ['Blue', '#4ab0f5', '🔵'], ['Green', '#3ecf7a', '🟢'], ['Gold', '#f5c537', '🟡'], ['Purple', '#a685f2', '🟣'], ['Orange', '#ff9a3c', '🟠']];
  var CFG = null;
  function key(k) { return 'aslcool-cp-' + (CFG ? CFG.site : 'x') + '-' + k; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function hex(n) { var a = new Uint8Array(n / 2); (window.crypto || window.msCrypto).getRandomValues(a); return [].map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function now() { return Date.now(); }
  function plain(s) { return String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim(); }
  function strip(s) { return String(s || '').replace(/^\s*(Right|Correct|Yes|Exactly)[.!:]\s*/i, ''); }
  function LET(k) { return 'ABCDEF'[k]; }

  // ---------- the room on asl.cool ----------
  function rtBase() { return window.CP_RT || (/^https?:/.test(location.protocol) && /asl\.cool$/.test(location.hostname) ? location.origin : 'https:' + '//asl.cool'); }
  function api(code, op, body) {
    return fetch(rtBase() + '/rt/dmv/' + code + '/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  function wsUrl(code, q) { return rtBase().replace(/^http/, 'ws') + '/rt/dmv/' + code + '/ws?' + q; }
  function Conn(url, onMsg, onState) {      // a WebSocket that reconnects by itself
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

  // ---------- look (its own CSS; uses each site's colors when they exist) ----------
  function css() {
    if (document.getElementById('cp-css')) return;
    var st = document.createElement('style'); st.id = 'cp-css';
    st.textContent = '.cpw{--cpc:var(--card,var(--k-surface,#1b1e3a));--cpc2:var(--card2,var(--k-surface2,#232749));--cpi:var(--ink,var(--k-ink,#eef0fa));--cpm:var(--mute,var(--k-mute,#a4aaca));--cpl:var(--line,var(--k-line,#353a62));--cpa:var(--k-accent,var(--purple,#a685f2));--cpg:#3ecf7a;--cpb:#ff8a6b;--cpy:#f5c537;color:var(--cpi);font-size:17px;line-height:1.5}' +
      '.cpw *{box-sizing:border-box}.cpw h2{font-size:28px;margin:0 0 8px}.cpw h3{font-size:21px;margin:16px 0 8px}.cpw p{margin:6px 0}.cpw ol{margin:6px 0;padding-left:24px}' +
      '.cpbox{background:var(--cpc);border:1px solid var(--cpl);border-radius:16px;padding:16px;margin:0 0 14px}.cpsm{font-size:15px;color:var(--cpm)}.cprow{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.cpgrow{flex:1}' +
      '.cpbtn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 16px;border-radius:12px;border:2px solid var(--cpl);background:var(--cpc2);color:var(--cpi);font:inherit;font-weight:800;font-size:17px;cursor:pointer;text-decoration:none}' +
      '.cpbtn:hover{border-color:var(--cpa)}.cpbtn.pri{background:var(--cpa);border-color:var(--cpa);color:#0d0f20}.cpbtn.txt{background:none;border-color:transparent;color:var(--cpm);text-decoration:underline}.cpbtn[disabled]{opacity:.5;cursor:default}' +
      '.cpw :focus-visible{outline:3px solid var(--cpy);outline-offset:2px}.cpback{display:inline-flex;align-items:center;min-height:44px;color:var(--cpm);font-weight:700;text-decoration:none;margin-bottom:6px}.cpback:hover{color:var(--cpi);text-decoration:underline}' +
      '.cpcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.cpcard{display:block;text-align:left;background:var(--cpc2);border:2px solid var(--cpl);border-radius:16px;padding:14px;color:var(--cpi);font:inherit;cursor:pointer;text-decoration:none}' +
      '.cpcard:hover,.cpcard[aria-pressed=true]{border-color:var(--cpa)}.cpcard b{display:block;font-size:20px;margin-bottom:4px}.cpcard span{color:var(--cpm);font-size:15px}' +
      '.cpset select{font:inherit;padding:6px 8px;border-radius:8px;background:var(--cpc2);color:var(--cpi);border:1px solid var(--cpl);min-height:40px}.cpunits{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.cpunits label{display:flex;gap:6px;align-items:center;background:var(--cpc2);border:1px solid var(--cpl);border-radius:10px;padding:6px 10px;cursor:pointer;min-height:40px}' +
      '.cpfb{border-radius:12px;padding:12px 14px;border:2px solid var(--cpl);margin-top:10px}.cpfb.ok{border-color:var(--cpg);background:#3ecf7a1c}.cpfb.no{border-color:var(--cpb);background:#ff8a6b17}' +
      /* projector */
      '.cpbar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--cpc);border:1px solid var(--cpl);border-radius:14px;padding:8px 14px;margin-bottom:12px}.cpcode{font-size:30px;font-weight:900;letter-spacing:4px;color:var(--cpy)}' +
      '.cpgrid{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:14px;align-items:start}.cpstage{background:var(--cpc);border:1px solid var(--cpl);border-radius:18px;padding:16px;min-height:420px;position:relative}.cpside{display:grid;gap:8px}' +
      '.cpteam{position:relative;display:flex;align-items:center;gap:10px;border-radius:12px;padding:8px 12px;background:var(--cpc2);border-left:10px solid var(--c)}.cpteam b{font-size:19px}.cpteam .pts{margin-left:auto;font-size:26px;font-weight:900}.cpteam .sub{font-size:13px;color:var(--cpm)}' +
      '.cpdots{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}.cpdots i{width:10px;height:10px;border-radius:50%;background:#fff3}.cpdots i.y{background:var(--c)}' +
      '.cpq{font-size:26px;font-weight:800;line-height:1.35;margin:8px 0}.cpq table,.cppq table{border-collapse:collapse;margin:8px 0;font-size:.8em}.cpq td,.cpq th,.cppq td,.cppq th{border:1px solid var(--cpl);padding:4px 8px}' +
      '.cpch{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.cpch div{background:var(--cpc2);border:2px solid var(--cpl);border-radius:12px;padding:12px;font-size:20px}.cpch .ok{border-color:var(--cpg);background:#3ecf7a26}.cpch .ok:before{content:"✓ ";font-weight:900;color:var(--cpg)}.cpch .dim{opacity:.45}' +
      '.cpfig{margin:8px 0;max-width:100%;overflow:auto}.cpfig svg,.cpfig img{max-width:100%;max-height:38vh;height:auto;display:block;margin:0 auto}.cpfig button{background:none;border:0;padding:0;color:inherit}.cpfig .zb{display:none}' +
      '.cptag{display:inline-block;font-weight:900;padding:4px 12px;border-radius:999px;background:#a685f233;color:#d9cbff;margin:2px 4px 2px 0}.cptag.gold{background:#f5c53733;color:#ffe08a}.cptag.red{background:#ff6b6b33;color:#ffb0a8}' +
      '.cpbig{font-size:21px}.cptime{font-size:32px;font-weight:900;min-width:64px;text-align:center}.cptime.low{color:#ff6b6b}' +
      '.cpdrum{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0b0f1ae8;border-radius:18px;z-index:5;font-size:30px}.cpdrum .d{font-size:80px;animation:cpk .12s linear infinite alternate}@keyframes cpk{from{transform:rotate(-8deg)}to{transform:rotate(8deg) translateY(-6px)}}' +
      '.cppod{display:grid;grid-template-columns:repeat(3,minmax(0,190px));justify-content:center;align-items:end;gap:12px;margin:18px auto 10px;min-height:300px}.cppod .col{display:flex;flex-direction:column;align-items:center}.cppod .who{text-align:center;display:flex;flex-direction:column;align-items:center}.cppod .m{font-size:42px}.cppod .n{font-size:28px;font-weight:900}' +
      '.cppod .blk{width:100%;height:var(--h);background:linear-gradient(var(--c),color-mix(in srgb,var(--c) 40%,#0b0f1a));border-radius:12px 12px 0 0;display:flex;justify-content:center;font-size:40px;font-weight:900;color:#111;padding-top:8px;animation:cprise .8s cubic-bezier(.2,1.2,.4,1) both}@keyframes cprise{from{transform:scaleY(0)}}.cppod .blk{transform-origin:bottom}' +
      '.cpplus{position:absolute;right:14px;top:-10px;font-size:18px;font-weight:900;color:#3ecf7a;animation:cpplus 1.8s ease forwards;pointer-events:none}.cpplus.neg{color:#ff6b6b}@keyframes cpplus{from{opacity:0;transform:translateY(8px)}20%{opacity:1}to{opacity:0;transform:translateY(-30px)}}' +
      '.cpconf{position:fixed;inset:0;pointer-events:none;z-index:9999}' +
      /* game boards */
      '.cplot{display:inline-block;background:linear-gradient(135deg,#f5c537,#ff9a3c);color:#111;border-radius:16px;padding:10px 18px;margin-bottom:6px;box-shadow:0 8px 24px #0008}.cplot.rare{background:linear-gradient(135deg,#a685f2,#4ab0f5)}.cplot .k{font-weight:800;font-size:14px}.cplot .n{font-weight:900;font-size:26px}' +
      '.cpmap{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:12px}.cpmap>div{background:var(--cpc2);border:2px solid var(--cpl);border-radius:10px;padding:6px;min-height:58px;text-align:center;font-size:14px}.cpmap .v{font-weight:900;font-size:17px}.cpmap .o{display:inline-block;background:var(--cpy);color:#111;border-radius:6px;padding:0 6px;font-weight:900}' +
      '.cpmap>.offer{border-color:var(--cpy);box-shadow:0 0 0 2px #f5c53766}.cpmap>.own{background:color-mix(in srgb,var(--c) 38%,var(--cpc2));border-color:var(--c)}.cpmap>.new{animation:cpflip .7s ease both}@keyframes cpflip{from{transform:rotateY(90deg) scale(1.15)}}' +
      '.cptrack{display:grid;gap:6px;margin-top:12px}.cplane{display:grid;grid-template-columns:96px repeat(var(--n),1fr);gap:2px;align-items:center}.cplane .t{font-weight:900;font-size:14px}.cplane i{height:30px;border-radius:6px;background:#ffffff14;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:18px}.cplane i.fl{background:#f5c53733}.cplane i.me{background:var(--c);color:#111;font-weight:900}.cplane i.below{background:color-mix(in srgb,var(--c) 30%,transparent)}.cptrack .cplane i{font-size:15px}' +
      '.cpcard2{display:inline-block;border-radius:14px;padding:8px 14px;background:#4ab0f522;border:2px solid #4ab0f5;font-weight:800;margin:4px 0}' +
      '.cppots{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:12px}.cppots>div{background:var(--cpc2);border-radius:14px;padding:10px;text-align:center;border-top:6px solid var(--c)}.cppots .pv{font-size:28px;font-weight:900;color:var(--cpy)}.cprisk{height:16px;border-radius:8px;background:#ffffff14;overflow:hidden;margin:6px 0}.cprisk i{display:block;height:100%;background:linear-gradient(90deg,#f5c537,#ff6b6b)}' +
      '.cpdrawn{display:inline-block;font-size:30px;font-weight:900;padding:8px 20px;border-radius:14px;border:4px solid;margin:8px 0;animation:cpslam .6s cubic-bezier(.2,1.5,.4,1) both}@keyframes cpslam{from{opacity:0;transform:scale(2.2) rotate(-10deg)}to{opacity:1}}' +
      /* student screens */
      '.cpp{max-width:1240px;margin:0 auto}.cpnar{max-width:680px;margin:0 auto}.cpsg{display:grid;gap:18px;align-items:start}.cpp .cpfig svg,.cpp .cpfig img{max-height:46vh}.cpchs{grid-template-columns:1fr!important;margin-top:8px}' +
      '@media (min-width:900px){.cpsg{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}.cpp .cppq{font-size:23px}.cpp .cpfig svg,.cpp .cpfig img{max-height:58vh}}' +
      '.cpban{border-radius:16px;padding:10px 16px;color:#111;font-weight:900;font-size:21px;display:flex;align-items:center;gap:10px;margin-bottom:12px;background:var(--cpc2)}' +
      '.cppad{display:grid;gap:10px}.cppad button,.cpseg button{font:inherit;font-size:18px;font-weight:700;padding:12px 14px;border-radius:14px;border:3px solid var(--cpl);background:var(--cpc2);color:var(--cpi);cursor:pointer;text-align:left;min-height:48px}' +
      '.cppad button[aria-pressed=true],.cpseg button[aria-pressed=true]{border-color:var(--cpa);background:#a685f233}.cppad button b{margin-right:6px}' +
      '.cpseg{display:flex;gap:6px;flex-wrap:wrap}.cpseg button{flex:1 1 90px;text-align:center;font-weight:800}.cprowbox{background:var(--cpc);border:1px solid var(--cpl);border-radius:14px;padding:10px;margin-top:10px}.cprowbox h4{margin:0 0 6px;font-size:17px}' +
      '.cpsent{text-align:center;font-weight:800;color:var(--cpg);min-height:26px;margin-top:8px}.cpres{text-align:center;font-size:24px;font-weight:900;margin:8px 0}.cppq{font-size:20px;font-weight:800;margin:6px 0 10px}.cpsay{background:none;border:1px solid var(--cpl);border-radius:10px;color:var(--cpi);font:inherit;font-size:15px;min-height:40px;padding:4px 10px;cursor:pointer;margin-left:6px}' +
      '.cpsolo{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(300px,1fr);gap:14px;align-items:start}.cpsolo .cpstage{min-height:0}' +
      /* class results */
      '.cpst{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:10px 0}.cpst div{background:var(--cpc2);border-radius:14px;padding:12px;text-align:center}.cpst b{display:block;font-size:30px;font-weight:900}.cpst span{font-size:14px;color:var(--cpm)}' +
      '.cpbars{display:flex;align-items:flex-end;gap:6px;height:140px;margin:8px 0 4px;border-bottom:2px solid var(--cpl)}.cpbars div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:13px}.cpbars i{display:block;width:100%;border-radius:6px 6px 0 0;background:#4ab0f5;min-height:3px}.cpbars i.lo{background:#ff8a5b}' +
      '.cphard{background:var(--cpc2);border:2px solid var(--cpl);border-radius:14px;padding:12px 14px;margin:8px 0}' +
      '@media (max-width:900px){.cpgrid,.cpsolo{grid-template-columns:1fr}.cpmap{grid-template-columns:repeat(4,1fr)}.cplane{grid-template-columns:70px repeat(var(--n),1fr)}}' +
      '@media (max-width:560px){.cpch{grid-template-columns:1fr}.cpq{font-size:21px}.cpw h2{font-size:24px}.cpmap{grid-template-columns:repeat(4,1fr)}}' +
      '@media (prefers-reduced-motion:reduce){.cpw *,.cppod *{animation:none!important;transition:none!important}}';
    document.head.appendChild(st);
  }
  function tn(G, t) { return G && G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; }      // a team's name on a game board (solo: You)
  function teamChip(t) { return '<span style="color:' + TEAMS[t][1] + ';font-weight:900">' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</span>'; }
  function wide(main, on) { main.style.maxWidth = on ? '1500px' : ''; }

  // ---------- sound and motion (made in code; off on student devices unless they turn it on; respects reduce motion) ----------
  var FX = (function () {
    var AC = null, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function k(role) { return 'aslcool-cp-snd' + (role === 'p' ? '-p' : ''); }
    function on(role) { var v = null; try { v = localStorage.getItem(k(role)); } catch (e) {} return v == null ? role !== 'p' : v === '1'; }
    function ctx() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
    function tone(f, t0, d, type, vol, f2) { var c = ctx(); if (!c) return; var o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t0;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d);
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol || 0.2, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
      o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + d + 0.05); }
    var S = {
      tick: function () { tone(1250, 0, 0.05, 'square', 0.05); },
      pop: function () { tone(520, 0, 0.08, 'sine', 0.12, 900); },
      drum: function () { [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].forEach(function (t) { tone(110 + t * 30, t, 0.08, 'triangle', 0.12); }); tone(110, 1.1, 0.35, 'sine', 0.3, 55); },
      ding: function () { tone(1046, 0, 0.18, 'triangle', 0.2); tone(1318, 0.12, 0.35, 'triangle', 0.2); },
      buzz: function () { tone(150, 0, 0.3, 'sawtooth', 0.1, 110); },
      fanfare: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.14, i === 3 ? 0.7 : 0.18, 'triangle', 0.18); }); }
    };
    function snd(kind, role) { if (!on(role) || !S[kind]) return; try { S[kind](); } catch (e) {} }
    function btn(role) { var o = on(role); return '<button class="cpsay cpsnd" data-role="' + (role || '') + '" aria-pressed="' + o + '" aria-label="Sound">' + (o ? '🔊 Sound on' : '🔇 Sound off') + '</button>'; }
    function wire(root) { [].forEach.call(root.querySelectorAll('.cpsnd'), function (b) { b.onclick = function () { var r = b.getAttribute('data-role'), v = !on(r); try { localStorage.setItem(k(r), v ? '1' : '0'); } catch (e) {} b.textContent = v ? '🔊 Sound on' : '🔇 Sound off'; b.setAttribute('aria-pressed', v); if (v) snd('pop', r); }; }); }
    function drum(stage, cb, short) {
      if (calm || !stage) { cb(); return; }
      snd(short ? 'pop' : 'drum');
      var o = document.createElement('div'); o.className = 'cpdrum'; o.innerHTML = '<div class="d" aria-hidden="true">🥁</div><b>' + (short ? 'Checking…' : 'And the answer is…') + '</b>';
      if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative'; stage.appendChild(o); setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); cb(); }, short ? 450 : 1300);
    }
    function count(el, from, to) { if (!el) return; if (calm || from === to) { el.textContent = to; return; }
      var t0 = performance.now(); (function step(t) { var q = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - q, 3); el.textContent = Math.round(from + (to - from) * e); if (q < 1) requestAnimationFrame(step); })(t0); }
    function confetti() {
      if (calm) return; var cv = document.createElement('canvas'), W = innerWidth, H = innerHeight, c = cv.getContext('2d'), P = [], cols = ['#ef5b5b', '#4ab0f5', '#3ecf7a', '#f5c537', '#a685f2', '#ff9a3c', '#ffffff'];
      cv.width = W; cv.height = H; cv.className = 'cpconf'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
      for (var i = 0; i < 150; i++) P.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 4, s: 6 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length] });
      var t0 = performance.now();
      (function frame(t) { c.clearRect(0, 0, W, H); var q = t - t0;
        P.forEach(function (p) { p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; c.save(); c.globalAlpha = Math.max(0, 1 - q / 3500); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore(); });
        if (q < 3500) requestAnimationFrame(frame); else cv.remove(); })(t0);
    }
    function podium(score) {
      var order = score.map(function (s, t) { return t; }).sort(function (a, b) { return score[b] - score[a]; }), top = order.slice(0, 3), max = Math.max(1, score[order[0]]);
      var slots = [top[1], top[0], top[2]], H = [140, 200, 105], medal = ['🥈', '🥇', '🥉'];
      return '<div class="cppod">' + slots.map(function (t, i) { if (t == null) return '<div></div>'; return '<div class="col" style="--c:' + TEAMS[t][1] + ';--h:' + Math.max(60, Math.round(H[i] * (0.55 + 0.45 * score[t] / max))) + 'px"><div class="who"><span class="m" aria-hidden="true">' + medal[i] + '</span><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><span class="n">' + score[t] + '</span></div><div class="blk">' + [2, 1, 3][i] + '</div></div>'; }).join('') + '</div>' +
        order.slice(3).map(function (t, i) { return '<div class="cpteam" style="--c:' + TEAMS[t][1] + ';max-width:520px;margin:8px auto"><span>' + (i + 4) + '.</span><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><span class="pts">' + score[t] + '</span></div>'; }).join('');
    }
    return { snd: snd, btn: btn, wire: wire, drum: drum, count: count, confetti: confetti, podium: podium };
  })();
  function say(text) { try { var s = window.speechSynthesis; if (!s) return; s.cancel(); var u = new SpeechSynthesisUtterance(plain(text)); u.rate = 0.95; s.speak(u); } catch (e) {} }
  function sayBtn(text) { return window.speechSynthesis ? '<button class="cpsay" data-say="' + esc(plain(text)) + '">🔊 Read Aloud</button>' : ''; }
  function wireSay(root) { [].forEach.call(root.querySelectorAll('[data-say]'), function (b) { b.onclick = function () { say(b.getAttribute('data-say')); }; }); }

  // ---------- the question bank ----------
  var SPECIAL = /\b(all|none|both|neither) of (the )?(above|these|them)\b|^\s*(both|neither)\b|\b[A-D] and [A-D]\b/i;
  function hidden(t) { var F = window.ASLF; return !!(F && F.hq && F.hq.length && F.qid && F.hq.indexOf(F.qid(t)) >= 0); }
  function prep(x) {      // one bank item -> a deck item: choices shuffled ("all of the above" kinds stay last), right index tracked
    var n = x.c.length, ord = range(n), norm = ord.filter(function (k) { return !SPECIAL.test(plain(x.c[k])); }), sp = ord.filter(function (k) { return SPECIAL.test(plain(x.c[k])); });
    ord = x.keep ? ord : shuffle(norm).concat(sp);      // keep: the site says the written order matters ("A or C", true/false)
    var w = x.w && x.w.length === n ? ord.map(function (k) { return strip(x.w[k] || ''); }) : null;
    return { q: x.q, c: ord.map(function (k) { return x.c[k]; }), a: ord.indexOf(x.a || 0), why: strip(x.why != null ? x.why : (x.w ? x.w[x.a || 0] : '')), w: w, unit: x.unit, fig: x.fig || '', fk: x.fig ? ikey(x) : '' };
  }
  function pool(units, gid) {      // gid: a site's own game may bring its own questions (g.bank)
    var out = [], g = gid && GAMES[gid], src = g && g.bank ? g.bank : CFG.bank;
    try { out = (src(units) || []).filter(function (x) { return x && x.q && x.c && x.c.length >= 2 && x.c.length <= 6 && !hidden(x.q); }); } catch (e) { console.error(e); }
    return out;
  }
  function deal(gid, units, n) {
    var g = GAMES[gid], all = shuffle(pool(units, gid)), seen = {}, out = [];
    all.forEach(function (x) { var k = plain(x.q) + '|' + plain(x.c[x.a || 0]); if (out.length < n && !seen[k]) { seen[k] = 1; out.push(x); } });
    return out.map(function (x, i) { var it = prep(x); if (g.deal) g.deal(it, i, out.length); return it; });
  }
  function right(it, v) { return v && v.a === it.a ? 1 : 0; }
  function teamMult(s, elig) { s.elig = elig; s.need = Math.ceil(elig / 2); s.den = Math.max(s.n, s.need); s.mult = s.den ? s.sum / s.den : 0; return s; }
  function vote(s, k, def) {      // the choice most of the team picked; a tie goes to the safe default
    var m = (s.vk || {})[k] || {}, ks = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; });
    if (!ks.length || (ks[1] != null && m[ks[0]] === m[ks[1]])) return def;
    return /^-?\d+$/.test(ks[0]) ? +ks[0] : ks[0];
  }
  function pct(x) { return Math.round(100 * x) + '%'; }

  // ---------- question on the board, answer pad on devices ----------
  function qHtml(it, big) {
    return '<div class="' + (big ? 'cpq' : 'cppq') + '">' + it.q + '</div>';
  }
  function boardQ(it, extra, solo) {
    return (extra || '') + qHtml(it, true) + (it.fig ? '<div class="cpfig">' + it.fig + '</div>' : '') +
      '<div class="cpch">' + it.c.map(function (c, k) { return '<div data-k="' + k + '"><b>' + LET(k) + '.</b> ' + c + '</div>'; }).join('') + '</div>' +
      (solo ? '' : '<p class="cpbig">📱 Answer on your device.</p>');
  }
  function markBoard(el, a) { [].forEach.call(el.querySelectorAll('.cpch div'), function (d) { d.className = +d.getAttribute('data-k') === a ? 'ok' : 'dim'; }); }
  function fkey(s) { var h = 5381; s = String(s || ''); for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); }      // short key for an item's picture
  function ikey(x) { return x.id != null ? 'i' + fkey(String(x.id)) : fkey(x.q + '\u0001' + (x.c || []).slice().sort().join('\u0001') + '\u0001' + (x.c || [])[x.a || 0]); }      // the item's own id if the bank has one; else question + choices (any order) + the right choice
  var FIGS = null;
  function figFor(fk) {      // a student device draws the picture from its own copy of the site's bank (pictures never go through the room)
    if (!fk) return '';
    if (!FIGS) { FIGS = {}; try { (CFG.bank((CFG.units || []).map(function (u) { return u.id; })) || []).forEach(function (x) { if (x && x.fig) FIGS[ikey(x)] = x.fig; }); } catch (e) {} }
    return FIGS[fk] || '';
  }
  function figBox(fk) { if (!fk) return ''; var f = figFor(fk); return f ? '<div class="cpfig">' + f + '</div>' : '<p class="cpsm">🖼️ Look at the board for the picture.</p>'; }
  function pad(q, el, send, mine, rows, opts) {      // q: { q, c, fig? }; rows: extra team votes [{key,title,def,opts:[[val,label]]}]
    opts = opts || {};
    var v = {}; if (mine && typeof mine === 'object') Object.keys(mine).forEach(function (k) { v[k] = mine[k]; });
    (rows || []).forEach(function (r) { if (v[r.key] == null && r.def != null) v[r.key] = r.def; });
    function draw(focus) {
      var left = opts.noQ ? '' : '<div class="cppq">' + q.q + sayBtn(q.q + '. ' + q.c.map(function (c, k) { return LET(k) + '. ' + plain(c); }).join('. ')) + '</div>' + figBox(q.fk);
      el.innerHTML = (opts.noQ ? '' : '<div class="cpsg"><div>' + left + '</div><div>') + (opts.pre || '') +
        '<div class="cppad" role="group" aria-label="Answer choices">' + q.c.map(function (c, k) { return '<button type="button" data-a="' + k + '" aria-pressed="' + (v.a === k) + '"><b>' + LET(k) + '.</b> ' + c + '</button>'; }).join('') + '</div>' +
        (rows || []).map(function (r) { return '<div class="cprowbox"><h4>' + r.title + '</h4><div class="cpseg" role="group" aria-label="' + esc(plain(r.title)) + '">' + r.opts.map(function (o) { return '<button type="button" data-r="' + r.key + '" data-v="' + o[0] + '" aria-pressed="' + (String(v[r.key]) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div></div>'; }).join('') + (opts.noQ ? '' : (opts.post || '') + '</div></div>');
      wireSay(el);
      [].forEach.call(el.querySelectorAll('[data-a]'), function (x) { x.onclick = function () { v.a = +x.getAttribute('data-a'); draw('[data-a="' + v.a + '"]'); send(v); }; });
      [].forEach.call(el.querySelectorAll('[data-r]'), function (x) { x.onclick = function () { var r = x.getAttribute('data-r'), val = x.getAttribute('data-v'); v[r] = /^-?\d+$/.test(val) ? +val : val; draw('[data-r="' + r + '"][data-v="' + val + '"]'); if (v.a != null) send(v); }; });
      if (focus) { var f = el.querySelector(focus); if (f) f.focus(); }
    }
    draw();
  }

  // =====================================================================================================
  // THE GAMES. Each: title, icon, blurb, how[], rounds, secs, init(G), deal(it, i, n), rows(q, G) (team votes),
  // pubx(q, it, G) (extra things students see), score(G, it, st) -> { pts, note }, board(G, it, phase) (html under the question).
  // =====================================================================================================
  var GAMES = {};

  // ---------- 🔨 HIGH BID: bid, then answer ----------
  GAMES.bid = { title: 'High Bid', icon: '🔨', rounds: 8, secs: 40,
    blurb: 'A lot goes up for auction every round. Your team bids on it, then has to prove it knows the answer. Big bids, big risks.',
    how: ['Every round, one lot goes up for auction. Some are 💎 rare lots that pay triple.', 'Everyone answers the question AND votes on a bid: 0, 25, 50, or 100. Your team’s bid is the one most of your team picked.', 'The highest bid wins the lot. If at least half of that team is right, it earns double its bid (triple for a rare lot). If not, it loses the bid. Tied top bids cancel out: no sale.', 'Every team also earns up to 50 points for right answers, so even a 0 bid pays.'],
    solo: ['Every round, one lot goes up for auction. Some are 💎 rare lots that pay triple.', 'Pick your answer AND your bid: 0, 25, 50, or 100.', 'Right: you earn double your bid (triple for a rare lot). Wrong: you lose your bid.', 'You also earn 50 points for every right answer, so even a 0 bid pays.'],
    deal: function (it, i) { it.rare = i > 0 && Math.random() < 0.25 ? 1 : 0; it.lot = 1 + Math.floor(Math.random() * 99); },
    rows: function () { return [{ key: 'b', title: '🔨 Your bid', def: 0, opts: [[0, '0'], [25, '25'], [50, '50'], [100, '100']] }]; },
    pubx: function (q, it) { q.rare = it.rare; q.lot = it.lot; },
    score: function (G, it, st, solo) {
      var bids = st.map(function (s) { return s.n ? vote(s, 'b', 0) : 0; }), max = Math.max.apply(null, bids), win = -1, note = [], mul = it.rare ? 3 : 2;
      if (max > 0) { var tops = bids.map(function (b, t) { return b === max ? t : -1; }).filter(function (t) { return t >= 0; }); if (tops.length === 1) win = tops[0]; else note.push('🤝 Tied top bids of ' + max + ': no sale'); }
      var pts = st.map(function (s, t) { var p = Math.round(50 * s.mult); if (t === win) { var ok = s.mult >= 0.5 - 1e-9; p += ok ? mul * max : -max; note.unshift('🔨 SOLD to ' + teamChip(t) + ' for ' + max + ': ' + (ok ? 'they knew it, +' + mul * max + '!' : 'not enough right, −' + max)); } return p; });
      G.sold = win >= 0 ? [win, max] : null;
      return { pts: pts, note: note.join(' · ') || 'No bids this round.' };
    },
    board: function (G, it, ph) { return '<div class="cplot' + (it.rare ? ' rare' : '') + '"><div class="k">' + (it.rare ? '💎 RARE LOT: pays triple' : '📦 Lot') + ' #' + it.lot + '</div><div class="n">' + (ph === 'show' ? (G.sold ? '🔨 SOLD to ' + tn(G, G.sold[0]) + ' for ' + G.sold[1] : '🔨 No sale') : '🔨 Going once… going twice…') + '</div></div>'; },
    pad: function (q) { return '<div class="cplot' + (q.rare ? ' rare' : '') + '"><div class="k">' + (q.rare ? '💎 RARE LOT: pays triple' : '📦 Lot #' + q.lot) + '</div></div>'; } };

  // ---------- 🟪 COLOR GRAB: claim and steal squares ----------
  var GRID = 20;
  function grabVal(k) { return [3, 11, 16].indexOf(k) >= 0 ? 60 : [0, 6, 8, 13, 19].indexOf(k) >= 0 ? 40 : 20; }
  GAMES.grab = { title: 'Color Grab', icon: '🟪', rounds: 10, secs: 35,
    blurb: 'Claim squares on the board by answering right. Steal another team’s square, if you dare.',
    how: ['The board has 20 squares. Most are worth 20; ⭐ squares are worth 40 and 💎 squares are worth 60.', 'Each round, 3 squares are up for grabs (A, B, and C). Answer the question, and vote on which square your team wants.', 'At least half your team right claims an empty square. Stealing another team’s square takes 75% right. If two teams go for the same square, the team with more right answers takes it.', 'Careful with 💎 squares: miss one and your team loses 20. Every team also earns up to 50 points for right answers.'],
    solo: ['The board has 20 squares. Most are worth 20; ⭐ squares are worth 40 and 💎 squares are worth 60.', 'Each round, 3 squares are up for grabs (A, B, and C). Pick your answer and the square you want.', 'A right answer claims the square. A wrong answer misses it, and missing a 💎 square costs 20.', 'You also earn 50 points for every right answer.'],
    init: function (G) { G.own = {}; },
    deal: function (it) { it.sq = shuffle(range(GRID)).slice(0, 3).sort(function (a, b) { return a - b; }); },
    rows: function (q) { var own = q.own || {}; return [{ key: 's', title: '🟪 Which square should your team go for?', def: 0, opts: q.sq.map(function (k, j) { var t = own[k]; return [j, LET(j) + ': ' + grabVal(k) + (t != null ? (q.solo ? ' (already yours)' : ' (' + TEAMS[t][2] + ' owns it: a steal needs 75%)') : '')]; }) }]; },
    pubx: function (q, it, G) { q.sq = it.sq; q.own = G.own || {}; if (G.solo) q.solo = 1; },
    score: function (G, it, st) {
      var want = {}, note = []; G.own = G.own || {}; G.lastSq = [];
      st.forEach(function (s, t) { if (!s.n) return; var j = vote(s, 's', 0), sq = it.sq[j] != null ? it.sq[j] : it.sq[0], cur = G.own[sq];
        if (cur === t) { note.push(teamChip(t) + ' already owns square ' + LET(it.sq.indexOf(sq))); return; }
        var need = cur != null ? 0.75 : 0.5; if (s.mult >= need - 1e-9) (want[sq] = want[sq] || []).push([t, s.mult]); else note.push(teamChip(t) + ' missed square ' + LET(it.sq.indexOf(sq)) + (cur != null ? ' (a steal needs 75%)' : '')); });
      var pts = st.map(function (s) { return Math.round(50 * s.mult); });
      st.forEach(function (s, t) { if (!s.n) return; var j = vote(s, 's', 0), sq = it.sq[j] != null ? it.sq[j] : it.sq[0]; if (grabVal(sq) === 60 && G.own[sq] !== t && !(want[sq] || []).some(function (x) { return x[0] === t; })) { pts[t] -= 20; note.push('💎 ' + teamChip(t) + ' missed a 💎 square: −20'); } });
      Object.keys(want).forEach(function (sq) { sq = +sq; var a = want[sq].sort(function (x, y) { return y[1] - x[1]; }), L = LET(it.sq.indexOf(sq));
        if (a[1] && a[1][1] === a[0][1]) { note.push('🤝 Square ' + L + ': a tie, nobody takes it'); return; }
        var t = a[0][0], prev = G.own[sq], v = grabVal(sq); G.own[sq] = t; G.lastSq.push(sq); pts[t] += v; if (prev != null) pts[prev] -= v;
        note.push(teamChip(t) + (prev != null ? ' STOLE square ' + L + ' from ' + teamChip(prev) : ' claimed square ' + L) + ' (' + v + ')'); });
      return { pts: pts, note: note.join(' · ') };
    },
    board: function (G, it, ph) { var own = G.own || {};
      return '<div class="cpmap" role="img" aria-label="The board of squares">' + range(GRID).map(function (k) { var t = own[k], j = it.sq.indexOf(k), v = grabVal(k);
        return '<div class="' + (j >= 0 ? 'offer ' : '') + (t != null ? 'own ' : '') + (ph === 'show' && (G.lastSq || []).indexOf(k) >= 0 ? 'new' : '') + '"' + (t != null ? ' style="--c:' + TEAMS[t][1] + '"' : '') + '>' +
          (j >= 0 ? '<span class="o">' + LET(j) + '</span> ' : '') + '<span class="v">' + (v === 60 ? '💎' : v === 40 ? '⭐' : '') + v + '</span>' + (t != null ? '<div>' + tn(G, t) + '</div>' : '') + '</div>'; }).join('') + '</div>'; } };

  // ---------- 🥾 TRAILBLAZER: a race with chance cards ----------
  var TRAIL = 16;
  var TCARDS = [['clear', '☀️ Clear skies', 'No surprises this round.'], ['head', '🌬️ Headwind', 'Walking needs 60% right this round.'], ['tail', '🍃 Tailwind', 'Every team that moves gets 1 extra space.'],
    ['rock', '🪨 Rockslide', 'Sprinting needs 90% right this round.'], ['short', '🗺️ Shortcut', 'Sprinting needs only 60% right this round.'], ['help', '🤝 Helping hand', 'Teams in last place move 1 space for free.']];
  GAMES.trail = { title: 'Trailblazer', icon: '🥾', rounds: 10, secs: 35,
    blurb: 'Race your team along the trail. A chance card flips every round. Walk it safe or sprint for it.',
    how: ['Each team has a hiker on a 16-space trail. Reach the 🚩 flag for a bonus, then start a new lap.', 'Each round, your team votes: 🚶 Walk (2 spaces if at least half the team is right) or 🏃 Sprint (4 spaces if at least 75% are right, but a missed sprint slides you back 2).', 'A chance card flips every round: a headwind, a tailwind, a rockslide, a shortcut…', 'Every space is worth 10 points. Every flag is worth 60 more.'],
    solo: ['Your hiker is on a 16-space trail. Reach the 🚩 flag for a bonus, then start a new lap.', 'Each round, pick your answer and your move: 🚶 Walk (2 spaces if you are right) or 🏃 Sprint (4 spaces if you are right, but a wrong answer slides you back 2).', 'A chance card flips every round: a tailwind gives you an extra space.', 'Every space is worth 10 points. Every flag is worth 60 more.'],
    init: function (G) { G.pos = G.score.map(function () { return 0; }); G.laps = G.score.map(function () { return 0; }); },
    deal: function (it, i) { it.card = i === 0 ? 0 : Math.floor(Math.random() * TCARDS.length); },
    rows: function () { return [{ key: 'm', title: '🥾 Your move', def: 'w', opts: [['w', '🚶 Walk: 2 spaces, needs 50%'], ['s', '🏃 Sprint: 4 spaces, needs 75% (miss: back 2)']] }]; },
    pubx: function (q, it) { q.card = it.card; },
    score: function (G, it, st) {
      var c = TCARDS[it.card][0], pts = [], note = [], min = Math.min.apply(null, G.score.map(function (s, t) { return G.laps[t] * TRAIL + G.pos[t]; }));
      st.forEach(function (s, t) {
        var sp = vote(s, 'm', 'w') === 's', need = sp ? (c === 'rock' ? 0.9 : c === 'short' ? 0.6 : 0.75) : (c === 'head' ? 0.6 : 0.5), mv = s.mult >= need - 1e-9 ? (sp ? 4 : 2) : sp && s.n ? -Math.min(2, G.pos[t]) : 0;
        if (mv > 0 && c === 'tail') mv++;
        if (c === 'help' && G.laps[t] * TRAIL + G.pos[t] === min && G.score.length > 1) mv++;
        var p = mv * 10; G.pos[t] += mv;
        if (G.pos[t] >= TRAIL) { G.pos[t] -= TRAIL; G.laps[t]++; p += 60; note.push('🚩 ' + teamChip(t) + ' reached the flag! +60'); }
        if (s.n) note.push(teamChip(t) + (sp ? ' sprinted' : ' walked') + ': ' + (mv > 0 ? '+' + mv + ' space' + (mv > 1 ? 's' : '') : (mv < 0 ? 'slid back ' + (-mv) : 'stayed put') + ' (needed ' + pct(need) + ')'));
        pts.push(p);
      });
      return { pts: pts, note: note.join(' · ') };
    },
    board: function (G, it) { var c = TCARDS[it.card];
      return '<div class="cpcard2">' + c[1] + ': ' + c[2] + '</div><div class="cptrack">' + G.score.map(function (s, t) {
        return '<div class="cplane" style="--n:' + (TRAIL + 1) + ';--c:' + TEAMS[t][1] + '"><span class="t">' + tn(G, t) + (G.laps[t] ? ' 🚩' + G.laps[t] : '') + '</span>' + range(TRAIL + 1).map(function (k) { return '<i class="' + (k === TRAIL ? 'fl ' : '') + (k === G.pos[t] ? 'me' : '') + '">' + (k === G.pos[t] ? '🥾' : k === TRAIL ? '🚩' : '') + '</i>'; }).join('') + '</div>'; }).join('') + '</div>'; },
    pad: function (q) { var c = TCARDS[q.card]; return '<div class="cpcard2">' + c[1] + ': ' + c[2] + '</div>'; } };

  // ---------- 🏔️ SUMMIT: climb or bank ----------
  var RUNGS = [0, 20, 50, 90, 140, 200, 270, 350, 450];
  GAMES.climb = { title: 'Peak', icon: '🏔️', rounds: 10, secs: 35,
    blurb: 'Climb the mountain one right answer at a time. The higher you go, the more you hold. Bank it, or risk a slip.',
    how: ['Each team has a climber at base camp. Every step up the mountain is worth more: 20, 50, 90, 140, 200, 270, 350, 450.', 'Each round, your team votes: ⬆️ Climb or 🚩 Bank.', 'Climb: at least half the team right moves you up one step. Fewer than half right is a slip: back to base camp, and what you held is gone. Above step 4 the air is thin: climbing needs 60%.', 'Bank: what you hold goes into your score for keeps, and your climber starts again from base camp. Reaching the top banks automatically. Anything not banked at the end of the game is lost!'],
    solo: ['Your climber starts at base camp. Every step up the mountain is worth more: 20, 50, 90, 140, 200, 270, 350, 450.', 'Each round, pick your answer and your move: ⬆️ Climb or 🚩 Bank.', 'Climb: a right answer moves you up one step. A wrong answer is a slip: back to base camp, and what you held is gone.', 'Bank: what you hold goes into your score for keeps, and you start again from base camp. Anything not banked at the end is lost!'],
    init: function (G) { G.rung = G.score.map(function () { return 0; }); },
    rows: function () { return [{ key: 'm', title: '🏔️ Your move', def: 'c', opts: [['c', '⬆️ Climb'], ['b', '🚩 Bank']] }]; },
    pubx: function (q, it, G) { q.rung = G.rung; q.last = G.i + 1 >= G.deck.length; },
    score: function (G, it, st, solo, last) {
      var pts = [], note = [];
      st.forEach(function (s, t) {
        var bank = vote(s, 'm', 'c') === 'b', r = G.rung[t], p = Math.round(20 * s.mult);
        if (!s.n) { pts.push(0); if (s.elig && G.rung[t]) note.push(teamChip(t) + ' had no answers and stayed put'); return; }
        if (bank) { if (RUNGS[r]) { p += RUNGS[r]; note.push('🚩 ' + teamChip(t) + ' banked ' + RUNGS[r]); } G.rung[t] = 0; }
        else { var need = r >= 4 ? 0.6 : 0.5;
          if (s.mult >= need - 1e-9) { G.rung[t] = r + 1; if (G.rung[t] >= RUNGS.length - 1) { p += RUNGS[RUNGS.length - 1]; note.push('🏔️ ' + teamChip(t) + ' reached the peak! +' + RUNGS[RUNGS.length - 1]); G.rung[t] = 0; } else note.push('⬆️ ' + teamChip(t) + ' climbed to ' + RUNGS[G.rung[t]]); }
          else { if (r) note.push('💨 ' + teamChip(t) + ' slipped and lost ' + RUNGS[r] + ' (needed ' + pct(need) + ')'); else note.push(teamChip(t) + ' stayed at base camp'); G.rung[t] = 0; } }
        pts.push(p);
      });
      if (last) G.score.forEach(function (s, t) { if (G.rung[t]) { note.push('⏹️ ' + teamChip(t) + ' did not bank ' + RUNGS[G.rung[t]] + ': it is lost'); G.rung[t] = 0; } });
      return { pts: pts, note: note.join(' · ') };
    },
    board: function (G, it, ph) { var last = G.i + 1 >= G.deck.length;
      return (ph === 'ask' && last ? '<span class="cptag red">⚠️ Last round: anything not banked is lost!</span>' : ph === 'ask' && G.i + 2 === G.deck.length ? '<span class="cptag gold">⚠️ Two rounds left: think about banking.</span>' : '') +
        '<div class="cptrack">' + G.score.map(function (s, t) { var r = G.rung[t];
          return '<div class="cplane" style="--n:' + RUNGS.length + ';--c:' + TEAMS[t][1] + '"><span class="t">' + tn(G, t) + '</span>' + RUNGS.map(function (v, k) { return '<i class="' + (k === r ? 'me' : k < r ? 'below' : '') + '">' + (k === r ? '🧗' + (k ? v : '') : k ? v : '⛺') + '</i>'; }).join('') + '</div>'; }).join('') + '</div>'; },
    pad: function (q, t) { if (t == null || !q.rung) return ''; var r = q.rung[t] || 0; return '<p class="cpbig">🧗 Your team holds <b>' + RUNGS[r] + '</b> (step ' + r + ').' + (q.last ? ' <b>Last round: bank it or lose it!</b>' : '') + '</p>'; } };

  // ---------- 🍀 LUCKY POT: push your luck ----------
  var PCARDS = { a: ['💰 +30', 30], b: ['💰 +50', 50], c: ['💰 +80', 80], d: ['✨ Double', 0], x: ['🌪️ Storm', 0] };
  function stormChance(i, n) { return Math.min(0.4, 0.08 + 0.32 * (n > 1 ? i / (n - 1) : 0)); }
  GAMES.pot = { title: 'Lucky Pot', icon: '🍀', rounds: 10, secs: 35,
    blurb: 'Fill your team’s pot with right answers, but a storm card can blow it all away. Stay in or cash out?',
    how: ['Each team has a pot. Each round, your team votes: 🍀 Stay in or 💼 Cash out.', 'After the answer, a card is drawn: 💰 coins (30, 50, or 80), ✨ Double, or 🌪️ Storm. The chance of a storm grows every round, and the board shows it.', 'Teams that stay in add the coins to their pot, times their share of right answers (a Double grows the pot by that share). A storm empties the pot of every team still in.', 'Cash out: your pot goes into your score for keeps. Every team also earns up to 30 points for right answers. Pots cash out by themselves at the end.'],
    solo: ['You have a pot. Each round, pick your answer and your move: 🍀 Stay in or 💼 Cash out.', 'After the answer, a card is drawn: 💰 coins (30, 50, or 80), ✨ Double, or 🌪️ Storm. The chance of a storm grows every round.', 'Stay in and answer right: the coins go into your pot (a Double doubles it). A wrong answer adds nothing. A storm empties your pot.', 'Cash out: your pot goes into your score for keeps. You also earn 30 points for every right answer.'],
    init: function (G) { G.pot = G.score.map(function () { return 0; }); },
    deal: function (it, i, n) { var p = stormChance(i, n); it.risk = Math.round(p * 100); it.card = Math.random() < p ? 'x' : pick(['a', 'a', 'b', 'b', 'c', 'd']); },
    rows: function () { return [{ key: 'm', title: '🍀 Your move', def: 's', opts: [['s', '🍀 Stay in'], ['c', '💼 Cash out']] }]; },
    pubx: function (q, it, G) { q.risk = it.risk; q.pot = G.pot; },
    score: function (G, it, st, solo, last) {
      var C = PCARDS[it.card], pts = [], note = [];
      st.forEach(function (s, t) {
        var out = vote(s, 'm', 's') === 'c', p = Math.round(30 * s.mult);
        if (out) { if (G.pot[t]) note.push('💼 ' + teamChip(t) + ' cashed out ' + G.pot[t]); p += G.pot[t]; G.pot[t] = 0; }
        else if (it.card === 'x') { if (G.pot[t]) note.push('🌪️ ' + teamChip(t) + ' lost a pot of ' + G.pot[t]); G.pot[t] = 0; }
        else if (it.card === 'd') G.pot[t] = Math.round(G.pot[t] * (1 + s.mult));
        else G.pot[t] += Math.round(C[1] * s.mult);
        pts.push(p);
      });
      if (last) G.score.forEach(function (s, t) { if (G.pot[t]) { pts[t] += G.pot[t]; note.push('💼 ' + teamChip(t) + '’s pot of ' + G.pot[t] + ' cashed out at the end'); G.pot[t] = 0; } });
      G.drawn = it.card;
      return { pts: pts, note: note.join(' · ') };
    },
    board: function (G, it, ph) {
      return (ph === 'show' ? '<div class="cpdrawn" style="color:' + (it.card === 'x' ? '#ff6b6b' : '#f5c537') + '">' + PCARDS[it.card][0] + '</div>' : '<div><b>🌪️ Chance of a storm this round: ' + it.risk + '%</b><div class="cprisk" aria-hidden="true"><i style="width:' + it.risk + '%"></i></div></div>') +
        '<div class="cppots">' + G.score.map(function (s, t) { return '<div style="--c:' + TEAMS[t][1] + '"><b>' + tn(G, t) + '</b><div class="pv">' + G.pot[t] + '</div><div class="cpsm">in the pot</div></div>'; }).join('') + '</div>'; },
    pad: function (q, t) { return '<p><b>🌪️ Storm chance: ' + q.risk + '%</b>' + (t != null && q.pot ? ' · Your pot: <b>' + (q.pot[t] || 0) + '</b>' : '') + '</p>'; } };

  var ORDER = ['bid', 'grab', 'trail', 'climb', 'pot'];

  // =====================================================================================================
  // THE PROJECTOR (host)
  // =====================================================================================================
  var H = null;
  function save(G) { try { localStorage.setItem(key('game'), JSON.stringify(G)); } catch (e) {} }
  function load() { try { var G = JSON.parse(localStorage.getItem(key('game')) || 'null'); return G && GAMES[G.gid] && now() - G.made < 7.5 * 3600e3 ? G : null; } catch (e) { return null; } }
  function drop() { try { localStorage.removeItem(key('game')); } catch (e) {} }
  function stopHost() { if (!H) return; clearInterval(H.tick); clearInterval(H.ping); clearTimeout(H.soon); if (H.conn) H.conn.close(); H = null; }
  function back(href, label) { return '<a class="cpback" href="' + esc(href) + '">← ' + esc(label) + '</a>'; }
  function unitPick(prefix, fold) {      // fold: tucked away under "Questions from: all units (change)" (solo)
    var u = CFG.units || [];
    if (u.length < 2) return '<p class="cpsm" id="' + prefix + 'n" role="status"></p>';
    var box = '<div class="cpunits" id="' + prefix + 'u">' + u.map(function (x) { return '<label><input type="checkbox" value="' + esc(x.id) + '" checked> ' + esc(x.name) + '</label>'; }).join('') + '</div>' +
      '<div class="cprow"><button type="button" class="cpbtn txt" data-all="1">Pick all</button><button type="button" class="cpbtn txt" data-all="0">Clear</button>' + (fold ? '' : '<span class="cpsm" id="' + prefix + 'n" role="status"></span>') + '</div>';
    return fold ? '<details class="cprowbox"><summary style="cursor:pointer;min-height:32px"><b>Questions from:</b> <span id="' + prefix + 'n" role="status"></span> <span class="cpsm">(change)</span></summary>' + box + '</details>'
      : '<h4 style="margin:10px 0 4px">Which units?</h4>' + box;
  }
  function wireUnits(box, prefix, onChange, gid) {
    function sel() { var c = box.querySelectorAll('#' + prefix + 'u input'); if (!c.length) return (CFG.units || []).map(function (x) { return x.id; }); return [].filter.call(c, function (x) { return x.checked; }).map(function (x) { return x.value; }); }
    function upd() { var s = sel(), n = pool(s, gid).length, el = box.querySelector('#' + prefix + 'n'), U = (CFG.units || []).length;
      if (el) el.textContent = (U > 1 && !(gid && GAMES[gid] && GAMES[gid].bank) ? (s.length === U ? 'all ' + U + ' units, ' : s.length + ' of ' + U + ' units, ') : '') + n + ' question' + (n === 1 ? '' : 's') + ' to play from'; if (onChange) onChange(n); }
    [].forEach.call(box.querySelectorAll('#' + prefix + 'u input'), function (x) { x.onchange = upd; });
    [].forEach.call(box.querySelectorAll('[data-all]'), function (b) { b.onclick = function () { [].forEach.call(box.querySelectorAll('#' + prefix + 'u input'), function (x) { x.checked = b.getAttribute('data-all') === '1'; }); upd(); }; });
    upd(); return sel;
  }
  function host(main) {
    css(); stopHost(); stopPlayer(); wide(main, true);
    var old = load();
    main.innerHTML = '<div class="cpw">' + back(CFG.r.home, 'Home') + '<div class="cpbox"><h2>👥 Class games</h2><p>For the whole class, on the projector. Students join on Chromebooks or phones at <b>' + esc(CFG.url) + '</b> › <b>🙋 Join a class game</b>, with the code this screen shows. No sign-in and no names: everyone is put on a color team.</p>' +
      '<p class="cpsm">👥 Teams score by the share of their members who get it right, so everyone counts and no one player can sink a team.</p>' +
      (old ? '<div class="cpfb ok"><b>A game is still open:</b> ' + GAMES[old.gid].icon + ' ' + esc(GAMES[old.gid].title) + ' · code ' + esc(old.code) + ' · ' + (old.phase === 'lobby' ? 'waiting to start' : old.phase === 'end' ? 'finished' : 'round ' + (old.i + 1) + ' of ' + old.deck.length) + '<div class="cprow" style="margin-top:8px"><button class="cpbtn pri" id="cpcont">▶ Go back to it</button><button class="cpbtn" id="cpdrop">✖ Close it</button></div></div>' : '') +
      '<h3>Pick a game</h3><div class="cpcards">' + ORDER.map(function (id) { var g = GAMES[id]; return '<button type="button" class="cpcard" data-g="' + id + '" aria-pressed="false"><b>' + g.icon + ' ' + esc(g.title) + '</b><span>' + esc(g.blurb) + '</span></button>'; }).join('') + '</div>' +
      '<div id="cpset"></div></div>' + (CFG.r.solo ? '<p class="cpsm">Students can also play these games alone, any time: <a href="' + esc(CFG.r.solo) + '">🎮 Play solo</a>.</p>' : '') + '</div>';
    if (old) { main.querySelector('#cpcont').onclick = function () { run(main, old); };
      main.querySelector('#cpdrop').onclick = function () { api(old.code, 'end', { k: old.k }).catch(function () {}); drop(); host(main); }; }
    [].forEach.call(main.querySelectorAll('[data-g]'), function (b) { b.onclick = function () {
      [].forEach.call(main.querySelectorAll('[data-g]'), function (x) { x.setAttribute('aria-pressed', x === b); });
      var id = b.getAttribute('data-g'), g = GAMES[id], box = main.querySelector('#cpset');
      box.innerHTML = '<div class="cpbox cpset" style="margin-top:14px;background:var(--cpc2)"><h3 style="margin-top:0">' + g.icon + ' ' + esc(g.title) + '</h3><ol>' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' + (g.bank ? '<p class="cpsm">' + esc(g.qfrom || '') + ' <span id="cphn" role="status"></span></p>' : unitPick('cph')) +
        '<div class="cprow" style="margin-top:8px"><label>Teams: <select id="cpnt">' + [2, 3, 4, 5, 6].map(function (n) { return '<option' + (n === 4 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        '<label>Rounds: <select id="cpnr">' + [5, 6, 8, 10, 12, 15].map(function (n) { return '<option' + (n === g.rounds ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        '<label>Time to answer: <select id="cpns">' + [[20, '20 seconds'], [30, '30 seconds'], [35, '35 seconds'], [40, '40 seconds'], [45, '45 seconds'], [60, '1 minute'], [90, '90 seconds'], [0, 'No timer (I show the answer)']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === g.secs ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
        '<span class="cpgrow"></span><button class="cpbtn pri" id="cpmake">Open the game ➜</button></div><div id="cperr" class="cpsm" role="status"></div></div>';
      var mk = box.querySelector('#cpmake'), sel = wireUnits(box, 'cph', function (n) { mk.disabled = n < 3; }, id);
      mk.onclick = function () { var nr = +box.querySelector('#cpnr').value || g.rounds, units = sel(), avail = pool(units, id).length;
        if (avail < 3) { box.querySelector('#cperr').textContent = 'Pick at least one unit with questions.'; return; }
        this.disabled = true; make(main, id, +box.querySelector('#cpnt').value, Math.min(nr, avail), +box.querySelector('#cpns').value, units, box.querySelector('#cperr'), this); };
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }; });
  }
  function make(main, gid, nt, nr, secs, units, err, btn) {
    var k = hex(32), tries = 0;
    (function attempt() {
      var code = String(10000 + Math.floor(Math.random() * 90000));
      api(code, 'setup', { k: k }).then(function (j) {
        if (j.ok) { var G = { gid: gid, code: code, k: k, made: now(), nt: nt, secs: secs, units: units, teamOf: {}, score: [], phase: 'lobby', i: -1, deck: deal(gid, units, nr), ans: {} };
          for (var t = 0; t < nt; t++) G.score.push(0); if (GAMES[gid].init) GAMES[gid].init(G); save(G); run(main, G); }
        else if (j.status === 409 && ++tries < 6) attempt();
        else { err.textContent = '⚠ Could not open a game room (' + (j.error || j.status) + '). Check the internet and try again.'; btn.disabled = false; }
      }).catch(function () { err.textContent = '⚠ Could not reach asl.cool. Check the internet and try again.'; btn.disabled = false; });
    })();
  }
  function pubQ(it, G) { var g = GAMES[G.gid], q = { q: it.q, c: it.c }; if (it.fig && it.fk) q.fk = it.fk; if (g.pubx) g.pubx(q, it, G); return q; }

  function run(main, G) {
    css(); stopHost(); wide(main, true);
    var g = GAMES[G.gid];
    H = { G: G, on: {} };
    main.innerHTML = '<div class="cpw"><div class="cpbar"><span style="font-size:26px" aria-hidden="true">' + g.icon + '</span><b style="font-size:21px">' + esc(g.title) + '</b><span class="cpsm">Join at <b>' + esc(CFG.url) + '</b> › 🙋 Join a class game · code</span><span class="cpcode">' + esc(G.code) + '</span>' +
      '<span class="cpgrow"></span><span id="cpnet" class="cpsm">…</span><span id="cpcount" class="cpsm" aria-live="polite"></span>' + FX.btn() + '<span class="cptime" id="cptime" aria-label="Seconds left"></span></div>' +
      '<div class="cpgrid"><div class="cpstage" id="cpstage"></div><div class="cpside"><div id="cpteams" style="display:grid;gap:8px"></div><div id="cpctl" style="display:grid;gap:8px"></div></div></div></div>';
    var stage = main.querySelector('#cpstage'); FX.wire(main);
    H.conn = Conn(wsUrl(G.code, 'role=host&k=' + G.k), onMsg, function (up) { var n = main.querySelector('#cpnet'); if (n) n.textContent = up ? '🟢 connected' : '🟠 reconnecting…'; if (up) publish(); });
    function onMsg(m) {
      if (m.t === 'roster') { H.on = m.on || {}; (m.ids || []).forEach(assign); if (m.r != null && m.r === rkey() && m.ans) Object.keys(m.ans).forEach(function (id) { G.ans[id] = m.ans[id]; }); save(G); publish(); side(); }
      if (m.t === 'join') { H.on[m.id] = 1; if (assign(m.id)) { save(G); publish(); } side(); }
      if (m.t === 'left') { delete H.on[m.id]; side(); }
      if (m.t === 'ans' && m.r === rkey() && G.phase === 'ask') { G.ans[m.id] = m.v; save(G); side(); }
      if (m.t === 'over') { drop(); stage.innerHTML = '<p>This game was closed.</p><a class="cpbtn pri" href="' + esc(CFG.r.host) + '">New game</a>'; }
    }
    function assign(id) {
      if (G.teamOf[id] != null) return false;
      var c = G.score.map(function () { return 0; }); Object.keys(G.teamOf).forEach(function (x) { c[G.teamOf[x]]++; });
      var min = Math.min.apply(null, c), opts = []; c.forEach(function (n, t) { if (n === min) opts.push(t); }); G.teamOf[id] = pick(opts); return true;
    }
    function rkey() { return G.code + '-' + G.i + '-ask'; }
    function online() { return Object.keys(H.on).filter(function (id) { return G.teamOf[id] != null; }); }
    function publish() {
      var it = G.deck[G.i], live = G.phase === 'ask' || G.phase === 'show';
      H.conn.send({ a: 'pub', s: { site: CFG.site, r: G.phase === 'lobby' || G.phase === 'end' ? G.code + '-' + G.phase : rkey(), g: G.gid, ph: G.phase, open: G.phase === 'ask', ends: G.secs ? G.ends || 0 : 0, secs: G.secs, n: G.i + 1, of: G.deck.length,
        q: live ? pubQ(it, G) : null, res: G.phase === 'show' ? G.res : null, nt: G.nt, teamOf: G.teamOf, score: G.score } });
    }
    function side() {
      var tb = main.querySelector('#cpteams'); if (!tb) return;
      var mem = G.score.map(function () { return []; }); Object.keys(G.teamOf).forEach(function (id) { mem[G.teamOf[id]].push(id); });
      var order = G.score.map(function (s, t) { return t; }); if (G.phase !== 'lobby') order.sort(function (a, b) { return G.score[b] - G.score[a]; });
      tb.innerHTML = order.map(function (t) { var on = mem[t].filter(function (id) { return H.on[id]; });
        return '<div class="cpteam" style="--c:' + TEAMS[t][1] + '"><div><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><div class="sub">' + on.length + ' playing</div>' +
          (G.phase === 'ask' ? '<div class="cpdots" aria-hidden="true">' + on.map(function (id) { return '<i' + (G.ans[id] !== undefined ? ' class="y"' : '') + '></i>'; }).join('') + '</div>' : '') + '</div><span class="pts" data-t="' + t + '">' + G.score[t] + '</span></div>'; }).join('');
      var sh = H.shown || G.score.slice(); [].forEach.call(tb.querySelectorAll('.pts[data-t]'), function (p) { var t = +p.getAttribute('data-t'), d = G.score[t] - (sh[t] || 0); if (!d) return; FX.count(p, sh[t] || 0, G.score[t]); p.parentNode.insertAdjacentHTML('beforeend', '<span class="cpplus' + (d < 0 ? ' neg' : '') + '">' + (d > 0 ? '+' : '') + d + '</span>'); }); H.shown = G.score.slice();
      var on = online(), done = on.filter(function (id) { return G.ans[id] !== undefined; }).length;
      main.querySelector('#cpcount').textContent = G.phase === 'ask' ? '✋ ' + done + ' of ' + on.length + ' answered' : '👥 ' + on.length + ' playing';
      if (G.phase === 'ask' && G.secs && on.length && done >= on.length && !H.soon) { H.soon = setTimeout(function () { H.soon = null; if (G.phase === 'ask' && online().every(function (id) { return G.ans[id] !== undefined; })) reveal(); }, 1500); }
    }
    function ctl(html) { main.querySelector('#cpctl').innerHTML = html; }
    function draw() {
      var it = G.deck[G.i];
      if (G.phase === 'lobby') {
        stage.innerHTML = '<div style="text-align:center"><div class="cpq">Join the game!</div><p class="cpbig">On a Chromebook or phone, go to</p><div style="font-size:46px;font-weight:900">' + esc(CFG.url) + '</div><p class="cpbig">and tap <b>🙋 Join a class game</b>. The code is</p><div class="cpcode" style="font-size:88px">' + esc(G.code) + '</div>' +
          '<h3>' + g.icon + ' How to play ' + esc(g.title) + '</h3><ol style="text-align:left;max-width:760px;margin:0 auto" class="cpbig">' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
          '<p style="max-width:760px;margin:10px auto 0">👥 <b>Everyone counts:</b> your team’s score is its right answers out of everyone who answered, or out of half the team, whichever is bigger. One player can’t carry the team or sink it, so everybody answer!</p></div>';
        ctl('<button class="cpbtn pri" id="cpgo">▶ Start the game</button><button class="cpbtn" id="cpmix">🔀 Mix the teams</button><button class="cpbtn" id="cpend">✖ Close the game</button>');
        main.querySelector('#cpgo').onclick = function () { G.i = 0; ask(); };
        main.querySelector('#cpmix').onclick = function () { var ids = shuffle(Object.keys(G.teamOf)); G.teamOf = {}; ids.forEach(function (id, k) { G.teamOf[id] = k % G.nt; }); save(G); publish(); side(); };
      } else if (G.phase === 'ask' || G.phase === 'show') {
        stage.innerHTML = '<div class="cpsm">Round ' + (G.i + 1) + ' of ' + G.deck.length + '</div>' + boardQ(it, '', G.phase === 'show') + g.board(G, it, G.phase);
        if (G.phase === 'show') {
          markBoard(stage, it.a); var r = G.res;
          (stage.querySelector('.cpch') || stage).insertAdjacentHTML('afterend', '<div class="cpfb ok"><div class="cpbig"><b>✅ ' + LET(it.a) + '. ' + it.c[it.a] + '</b></div>' + (r.why ? '<div>' + r.why + '</div>' : '') +
            '<div style="margin-top:8px">' + G.score.map(function (s, t) { return teamChip(t) + ' ' + (r.pts[t] >= 0 ? '+' : '') + r.pts[t]; }).join(' · ') + '</div>' + (r.note ? '<div class="cpsm" style="margin-top:4px">' + r.note + '</div>' : '') + '</div>');
          var last = G.i + 1 >= G.deck.length;
          ctl('<button class="cpbtn pri" id="cpnext">' + (last ? '🏆 Final scores' : 'Next Question ➜') + '</button><button class="cpbtn" id="cpend">✖ Close the game</button>');
          main.querySelector('#cpnext').onclick = next; main.querySelector('#cpnext').focus({ preventScroll: true });
        } else {
          ctl('<button class="cpbtn pri" id="cprev">👀 Show the answer now</button>' + (G.secs ? '<button class="cpbtn" id="cpmore">⏱ +15 seconds</button>' : '') + '<button class="cpbtn" id="cpend">✖ Close the game</button>');
          main.querySelector('#cprev').onclick = reveal;
          var mo = main.querySelector('#cpmore'); if (mo) mo.onclick = function () { G.ends = Math.max(G.ends, now()) + 15000; save(G); publish(); };
        }
      } else if (G.phase === 'end') {
        if (G.view === 'stats') stage.innerHTML = statsHtml(G);
        else { stage.innerHTML = '<div style="text-align:center"><div class="cpq">🏆 Final scores</div>' + FX.podium(G.score) + '</div>'; if (!G.cheered) { G.cheered = 1; save(G); FX.snd('fanfare'); setTimeout(FX.confetti, 900); } }
        ctl('<button class="cpbtn pri" id="cpview">' + (G.view === 'stats' ? '🏆 Final scores' : '📊 Class results') + '</button><a class="cpbtn" href="' + esc(CFG.r.host) + '" id="cpanother">🎮 Play another game</a><button class="cpbtn" id="cpend">✖ Close the game</button>');
        main.querySelector('#cpview').onclick = function () { G.view = G.view === 'stats' ? '' : 'stats'; save(G); draw(); };
        main.querySelector('#cpanother').onclick = function (e) { e.preventDefault(); api(G.code, 'end', { k: G.k }).catch(function () {}); drop(); stopHost(); host(main); };
      }
      var ce = main.querySelector('#cpend'); if (ce) ce.onclick = function () { if (G.phase !== 'end' && !confirm('Close this game for everyone?')) return; api(G.code, 'end', { k: G.k }).catch(function () {}); drop(); stopHost(); host(main); };
      side();
    }
    function ask() { G.phase = 'ask'; G.ans = {}; G.elig = G.score.map(function () { return 0; }); online().forEach(function (id) { G.elig[G.teamOf[id]]++; }); G.ends = now() + G.secs * 1000; save(G); draw(); publish(); }
    function reveal() {
      if (G.phase !== 'ask') return;
      var it = G.deck[G.i], st = G.score.map(function () { return { n: 0, sum: 0, vk: {} }; }), ok = {}, picks = {};
      Object.keys(G.ans).forEach(function (id) { var t = G.teamOf[id], v = G.ans[id]; if (t == null || !st[t] || !v || v.a == null) return; var r = right(it, v); ok[id] = r;
        var s = st[t]; s.n++; s.sum += r; picks[v.a] = (picks[v.a] || 0) + 1;
        Object.keys(v).forEach(function (k) { var x = v[k]; if (x == null || typeof x === 'object') return; s.vk[k] = s.vk[k] || {}; s.vk[k][x] = (s.vk[k][x] || 0) + 1; }); });
      st.forEach(function (s, t) { teamMult(s, Math.max((G.elig || [])[t] || 0, s.n)); });
      var last = G.i + 1 >= G.deck.length, sc = g.score(G, it, st, false, last);
      sc.pts.forEach(function (p, t) { G.score[t] = Math.max(0, G.score[t] + p); });
      var n = 0, sum = 0; Object.keys(ok).forEach(function (id) { n++; sum += ok[id]; });
      G.stats = (G.stats || []).filter(function (x) { return x.i !== G.i; }).concat([{ i: G.i, n: n, sum: sum, on: online().length, picks: picks }]);
      G.res = { ok: ok, a: it.a, why: it.why, w: it.w, pts: sc.pts, note: sc.note || '' };
      G.phase = 'show'; save(G); FX.drum(stage, function () { if (!H || H.G !== G) return; draw(); publish(); FX.snd('ding'); });
    }
    function next() { G.i++; if (G.i >= G.deck.length) { G.phase = 'end'; save(G); draw(); publish(); return; } ask(); }
    H.tick = setInterval(function () {
      var tm = main.querySelector('#cptime'); if (!tm) { stopHost(); return; }
      if (G.phase === 'ask' && G.secs) { var left = Math.max(0, Math.ceil((G.ends - now()) / 1000)); tm.textContent = '⏱ ' + left; tm.classList.toggle('low', left <= 5);
        if (left <= 5 && left > 0 && H.lastTick !== left) { H.lastTick = left; FX.snd('tick'); } if (left <= 0) reveal(); }
      else tm.textContent = '';
    }, 250);
    H.ping = setInterval(function () { if (H && H.G === G) H.conn.send({ a: 'ping' }); }, 25000);
    draw();
  }

  // 📊 Class results: a tally of each round, kept on the projector only. No names; gone when the game is closed.
  function statsHtml(G) {
    var S = (G.stats || []).filter(function (r) { return r.n; }).sort(function (a, b) { return a.i - b.i; });
    if (!S.length) return '<div class="cpq">📊 Class results</div><p class="cpbig">No answers came in during this game.</p>';
    var N = 0, SUM = 0; S.forEach(function (r) { N += r.n; SUM += r.sum; });
    var joined = Object.keys(G.teamOf).length, tile = function (b, s) { return '<div><b>' + b + '</b><span>' + s + '</span></div>'; };
    var out = '<div class="cpq">📊 Class results</div>' + (joined < 5 ? '<p class="cpfb no">⚠️ Only ' + joined + ' student' + (joined === 1 ? '' : 's') + ' joined, so these numbers are too small to say much about the class.</p>' : '') +
      '<div class="cpst">' + tile(Math.round(100 * SUM / N) + '%', 'class average (' + SUM + ' of ' + N + ' answers right)') + tile(joined, 'students joined') + tile(S.length, 'rounds with answers') + '</div>' +
      '<h3>Round by round</h3><div class="cpbars">' + S.map(function (r) { var p = Math.round(100 * r.sum / r.n); return '<div title="Round ' + (r.i + 1) + '"><span>' + p + '%</span><i class="' + (p < 60 ? 'lo' : '') + '" style="height:' + Math.max(2, p) + '%"></i></div>'; }).join('') + '</div>';
    var hard = S.slice().sort(function (a, b) { return a.sum / a.n - b.sum / b.n; }).slice(0, 3);
    out += '<h3>🔁 Reteach these</h3>' + hard.map(function (r) { var it = G.deck[r.i], w = null, wn = 0; Object.keys(r.picks || {}).forEach(function (k) { if (+k !== it.a && r.picks[k] > wn) { wn = r.picks[k]; w = +k; } });
      return '<div class="cphard"><div class="cpsm">Round ' + (r.i + 1) + ' · ' + Math.round(100 * r.sum / r.n) + '% right (' + r.sum + ' of ' + r.n + ')</div><div style="font-weight:800;margin:4px 0">' + plain(it.q) + '</div><div>✅ ' + LET(it.a) + '. ' + it.c[it.a] + '</div>' +
        (w != null ? '<div>❌ Most common wrong answer: ' + LET(w) + '. ' + it.c[w] + ' (' + wn + ' picked it)</div>' : '') + '</div>'; }).join('');
    return out + '<p class="cpsm">No names, and nothing is saved: these numbers disappear when you close the game.</p>';
  }

  // =====================================================================================================
  // A STUDENT (join)
  // =====================================================================================================
  var P = null;
  function stopPlayer() { if (P) { if (P.conn) P.conn.close(); clearInterval(P.tick); P = null; } }
  function join(main) {
    css(); stopHost(); stopPlayer(); wide(main, false);
    var code = (/[?&]c=(\d{5})/.exec(location.hash) || [])[1] || '';
    main.innerHTML = '<div class="cpw cpp">' + back(CFG.r.home, 'Home') + '<div class="cpbox"><h2>🙋 Join a class game</h2><p>Type the 5-digit code on the board.</p><form id="cpjf" class="cprow"><input id="cpjc" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" value="' + esc(code) + '" style="font:inherit;font-size:34px;font-weight:900;letter-spacing:8px;width:210px;padding:8px 12px;border-radius:12px;border:2px solid var(--cpl);background:var(--cpc2);color:var(--cpi)" aria-label="Game code, 5 numbers">' +
      '<button class="cpbtn pri" style="font-size:20px">Join ➜</button></form><div id="cpjerr" class="cpsm" style="margin-top:8px" role="status"></div><p class="cpsm">No sign-in and no names. You’ll be put on a color team.</p></div>' +
      (CFG.r.solo ? '<p class="cpsm">No class game right now? <a href="' + esc(CFG.r.solo) + '">🎮 Play a game solo</a>.</p>' : '') + '</div>';
    var inp = main.querySelector('#cpjc'), er = main.querySelector('#cpjerr');
    main.querySelector('#cpjf').onsubmit = function (e) { e.preventDefault(); var c = inp.value.replace(/\D/g, ''); if (c.length !== 5) { er.textContent = 'The code has 5 numbers.'; return; }
      er.textContent = 'Looking for the game…';
      api(c, 'peek').then(function (j) { if (j.ok) { try { history.replaceState(null, '', CFG.r.join + '?c=' + c); } catch (x) {} play(main, c); } else er.textContent = '⚠ No game with that code. Check the board and try again.'; })
        .catch(function () { er.textContent = '⚠ Could not reach asl.cool. Check the internet.'; }); };
    if (code.length === 5) main.querySelector('#cpjf').onsubmit({ preventDefault: function () {} }); else inp.focus();
  }
  function play(main, code) {
    var tok = null; try { tok = localStorage.getItem('aslcool-cp-tok'); if (!tok) { tok = hex(24); localStorage.setItem('aslcool-cp-tok', tok); } } catch (e) { tok = hex(24); }
    P = { me: null, s: null, r: null, mine: undefined, ends: 0 };
    main.innerHTML = '<div class="cpw cpp"><div class="cpban" id="cpban">⏳ Joining…</div><div class="cpbox" id="cpbody" aria-live="polite"><p>Connecting…</p></div><p class="cpsm" style="text-align:center">Game ' + esc(code) + ' · <span id="cpnet">…</span> · ' + FX.btn('p') + '</p></div>'; FX.wire(main);
    var body = main.querySelector('#cpbody');
    P.conn = Conn(wsUrl(code, 'role=p&tok=' + tok), function (m) {
      if (m.t === 'me') P.me = m.id;
      if (m.t === 's') render(m.s);
      if (m.t === 'got' && P.s && m.r === P.s.r) { var none = P.mine === undefined; if (none) P.mine = m.v; if (none && P.s.ph === 'ask') { var s0 = P.s; P.s = null; render(s0); } var g = main.querySelector('#cpsent'); if (g) g.textContent = '✓ Sent! You can change it until time is up.'; }
      if (m.t === 'over') { body.innerHTML = '<p>The game is over. Thanks for playing!</p><a class="cpbtn" href="' + esc(CFG.r.home) + '">🏠 Home</a>'; main.querySelector('#cpban').textContent = '🏁 Game over'; }
    }, function (up) { var n = main.querySelector('#cpnet'); if (n) n.textContent = up ? '🟢 connected' : '🟠 reconnecting…'; });
    P.tick = setInterval(function () { var tm = main.querySelector('#cptm'); if (!tm || !P || !P.s || P.s.ph !== 'ask' || !P.s.secs) return; tm.textContent = '⏱ ' + Math.max(0, Math.ceil((P.ends - now()) / 1000)); }, 250);
    function render(s) {
      if (s.site && s.site !== CFG.site) { body.innerHTML = '<p>⚠ This code is for a game on <b>asl.cool/' + esc(s.site) + '</b>, not this site.</p><a class="cpbtn pri" href="/' + esc(s.site) + '/' + esc(CFG.r.join.replace(/^#\/?/, '#')) + '?c=' + esc(code) + '">Go there ➜</a>'; return; }
      var newRound = !P.s || s.r !== P.s.r || s.ph !== P.s.ph; P.s = s;
      if (s.ph === 'ask') P.ends = Math.min(now() + s.secs * 1000 + 2000, Math.max(now(), s.ends || 0));
      if (P.r !== s.r) { P.r = s.r; P.mine = undefined; }
      var t = s.teamOf ? s.teamOf[P.me] : null, ban = main.querySelector('#cpban'), g = GAMES[s.g];
      if (t != null) { ban.style.background = TEAMS[t][1]; ban.style.color = '#111'; ban.innerHTML = '<span aria-hidden="true">' + TEAMS[t][2] + '</span><span class="cpgrow">' + TEAMS[t][0] + ' team</span><span>' + s.score[t] + ' pts</span>' + (s.ph === 'ask' && s.secs ? '<span id="cptm"></span>' : ''); }
      if (!newRound && s.ph === 'ask') return;
      if (s.ph === 'lobby') body.innerHTML = '<div class="cpnar"><div class="cpres">' + (g ? g.icon + ' ' + esc(g.title) : '') + '</div><p style="text-align:center">You’re in! 👀 Look at the board. The game starts soon.</p>' + (g ? '<ol class="cpsm">' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '') + '</div>';
      else if (s.ph === 'ask' && g && s.q) { body.innerHTML = '<div class="cpsm">Round ' + s.n + ' of ' + s.of + '</div><div id="cppad"></div>';
        pad(s.q, body.querySelector('#cppad'), function (v) { P.mine = JSON.parse(JSON.stringify(v)); FX.snd('pop', 'p'); P.conn.send({ a: 'ans', r: s.r, v: v }); var x = body.querySelector('#cpsent'); if (x) x.textContent = 'Sending…'; }, P.mine, g.rows ? g.rows(s.q) : [], { pre: g.pad ? g.pad(s.q, t) : '', post: '<div class="cpsent" id="cpsent" role="status"></div>' }); }
      else if (s.ph === 'show' && s.res && s.q) { var ok = s.res.ok ? s.res.ok[P.me] : undefined, mine = P.mine && P.mine.a, a = s.res.a;
        body.innerHTML = '<div class="cpsg"><div><div class="cppq">' + s.q.q + '</div>' + figBox(s.q.fk) + '<div class="cpch cpchs">' + s.q.c.map(function (c, k) { return '<div class="' + (k === a ? 'ok' : 'dim') + '"><b>' + LET(k) + '.</b> ' + c + (k === mine && k !== a ? ' <span class="cpsm">(your pick)</span>' : '') + '</div>'; }).join('') + '</div></div><div>' +
          '<div class="cpres">' + (ok === undefined ? '⏰ You didn’t answer this one.' : ok >= 1 ? '✅ You got it!' : '❌ Not this time') + '</div>' +
          (ok === 0 && mine != null && s.q.c[mine] != null ? '<div class="cpfb no"><b>You picked ' + LET(mine) + '. ' + s.q.c[mine] + '</b>' + (s.res.w && s.res.w[mine] ? '<div>' + s.res.w[mine] + '</div>' : '') + '</div>' : '') +
          '<div class="cpfb ok"><b>✅ ' + LET(a) + '. ' + s.q.c[a] + '</b>' + (s.res.why ? '<div>' + s.res.why + '</div>' : '') + sayBtn(plain(s.q.c[a]) + '. ' + plain(s.res.why)) + '</div>' +
          (t != null && s.res.pts ? '<p style="text-align:center;font-size:20px">Your team: <b>' + (s.res.pts[t] >= 0 ? '+' : '') + s.res.pts[t] + '</b></p>' : '') + '<p class="cpsm" style="text-align:center">👀 Look at the board.</p></div></div>';
        wireSay(body); if (P.fx !== s.r + 'show') { P.fx = s.r + 'show'; if (ok >= 1) FX.snd('ding', 'p'); else if (ok !== undefined) FX.snd('buzz', 'p'); } }
      else if (s.ph === 'end') { var order = s.score.map(function (x, k) { return k; }).sort(function (a2, b2) { return s.score[b2] - s.score[a2]; }), place = t != null ? order.indexOf(t) : -1;
        body.innerHTML = '<div class="cpres">' + (place === 0 ? '🏆 Your team won!' : place === 1 ? '🥈 2nd place!' : place === 2 ? '🥉 3rd place!' : place > 2 ? 'Your team came in ' + (place + 1) + 'th.' : '🏁 Game over') + '</div>' + order.map(function (k, n) { return '<div>' + (n + 1) + '. ' + teamChip(k) + ' · ' + s.score[k] + '</div>'; }).join('') +
          '<p class="cpsm" style="margin-top:10px">Thanks for playing!' + (CFG.r.solo ? ' Want more? <a href="' + esc(CFG.r.solo) + '">🎮 Play solo</a>.' : '') + '</p>'; if (P.fx !== 'end') { P.fx = 'end'; if (place === 0) { FX.confetti(); FX.snd('fanfare', 'p'); } } }
      else body.innerHTML = '<p>👀 Look at the board…</p>';
    }
  }

  // =====================================================================================================
  // 🎮 SOLO: the same games, one player, no timer, nothing sent anywhere. The player is a team of one.
  // =====================================================================================================
  var SOLO_NOTE = { bid: 'Bid on every lot: a right answer pays double your bid (triple for a rare lot), a wrong one loses it.', grab: 'Claim as many squares as you can. Bigger squares are worth more.', trail: 'How many flags can you reach?', climb: 'Climb high, but bank before you slip. Anything not banked at the end is lost.', pot: 'Watch the storm chance grow. When will you cash out?' };
  function soloBest() { try { return JSON.parse(localStorage.getItem(key('solo')) || '{}'); } catch (e) { return {}; } }
  function solo(main) {
    css(); stopHost(); stopPlayer(); wide(main, true);
    var m = new RegExp('^' + CFG.r.solo.replace(/[#\/]/g, function (c) { return '\\' + c; }) + '\\/(\\w+)').exec(location.hash), gid = m && m[1], best = soloBest();
    if (!gid || !GAMES[gid]) {
      main.innerHTML = '<div class="cpw">' + back(CFG.r.home, 'Home') + '<div class="cpbox"><h2>🎮 Play solo</h2><p>The class games, just for you. No timer and no code: take your time, read every explanation, and try to beat your best score.</p><div class="cpcards">' +
        ORDER.map(function (id) { var g = GAMES[id], b = best[id]; return '<a class="cpcard" href="' + esc(CFG.r.solo + '/' + id) + '"><b>' + g.icon + ' ' + esc(g.title) + '</b><span>' + esc(g.blurb) + '</span>' + (b ? '<div class="cpsm" style="margin-top:6px">⭐ Your best: ' + b.s + ' (' + b.p + '% right)</div>' : '') + '</a>'; }).join('') + '</div></div></div>';
      return;
    }
    var g = GAMES[gid], G, cur, sel;
    function intro() {
      main.innerHTML = '<div class="cpw cpp" style="max-width:820px">' + back(CFG.r.solo, 'Solo games') + '<div class="cpbox"><h2>' + g.icon + ' ' + esc(g.title) + ' <span class="cpsm">solo</span></h2><p>' + esc(SOLO_NOTE[gid] || g.soloNote || '') + '</p><h3>How to play</h3><ol>' + g.solo.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
        (g.bank ? '<p class="cpsm">' + esc(g.qfrom || '') + ' <span id="cpsn" role="status"></span></p>' : unitPick('cps', true)) + '<div class="cprowbox"><h4>How many rounds?</h4><div class="cpseg" id="soro">' + [5, 10, 15].map(function (n) { return '<button type="button" data-n="' + n + '" aria-pressed="' + (n === 10) + '">' + n + '</button>'; }).join('') + '</div></div>' +
        (best[gid] ? '<p>⭐ Your best: <b>' + best[gid].s + '</b> (' + best[gid].p + '% right)</p>' : '') + '<button class="cpbtn pri" id="sogo" style="font-size:20px;width:100%;margin-top:12px">▶ Start</button><div id="soerr" class="cpsm" role="status"></div></div></div>';
      var n = 10, go = main.querySelector('#sogo');
      sel = wireUnits(main, 'cps', function (k) { go.disabled = k < 3; }, gid);
      [].forEach.call(main.querySelectorAll('#soro [data-n]'), function (b) { b.onclick = function () { n = +b.getAttribute('data-n'); [].forEach.call(main.querySelectorAll('#soro [data-n]'), function (x) { x.setAttribute('aria-pressed', x === b); }); }; });
      go.onclick = function () { var units = sel(), avail = pool(units, gid).length; if (avail < 3) { main.querySelector('#soerr').textContent = 'Pick at least one unit with questions.'; return; } start(units, Math.min(n, avail)); };
    }
    function start(units, n) { G = { gid: gid, solo: 1, deck: deal(gid, units, n), i: 0, score: [0], teamOf: { me: 0 }, nt: 1, right: 0 }; if (g.init) g.init(G); ask(); }
    function frame(inner) {
      main.innerHTML = '<div class="cpw">' + back(CFG.r.solo, 'Solo games') + '<div class="cpban" style="background:var(--cpa);color:#111"><span aria-hidden="true">' + g.icon + '</span><span class="cpgrow">' + esc(g.title) + ' · Question ' + (G.i + 1) + ' of ' + G.deck.length + '</span><span>⭐ <b id="sosc">' + G.score[0] + '</b></span>' + FX.btn() + '</div>' + inner + '</div>'; FX.wire(main);
    }
    function ask() {
      cur = undefined; var it = G.deck[G.i], q = pubQ(it, G); delete q.fk;
      frame('<div class="cpsolo"><div class="cpstage" id="sob">' + qHtml(it, true) + sayBtn(it.q + '. ' + it.c.map(function (c, k) { return LET(k) + '. ' + plain(c); }).join('. ')) + (it.fig ? '<div class="cpfig">' + it.fig + '</div>' : '') + g.board(G, it, 'ask') + '</div>' +
        '<div class="cpbox" id="sop"><div id="cppad"></div><button class="cpbtn pri" id="sochk" style="width:100%;font-size:20px;margin-top:12px" disabled>✔ Check Answer</button></div></div>');
      wireSay(main);
      var chk = main.querySelector('#sochk');
      pad(q, main.querySelector('#cppad'), function (v) { cur = v; chk.disabled = false; }, undefined, g.rows ? g.rows(q) : [], { noQ: true });
      chk.onclick = function () { if (cur === undefined) return; chk.disabled = true; FX.drum(main.querySelector('#sop'), check, true); };
      var f = main.querySelector('#cppad [data-a]'); if (f) f.focus({ preventScroll: true });
    }
    function check() {
      var it = G.deck[G.i], r = right(it, cur), s = { n: 1, sum: r, vk: {} };
      Object.keys(cur).forEach(function (k) { var x = cur[k]; if (x == null || typeof x === 'object') return; s.vk[k] = {}; s.vk[k][x] = 1; });
      teamMult(s, 1);
      var old = G.score[0], last = G.i + 1 >= G.deck.length, sc = g.score(G, it, [s], true, last), p = sc.pts[0] || 0;
      G.score[0] = Math.max(0, G.score[0] + p); G.right += r;
      var note = (sc.note || '').split(teamChip(0)).join('<b>You</b>');
      frame('<div class="cpsolo"><div class="cpstage" id="sob">' + boardQ(it, '', true) + g.board(G, it, 'show') + '</div><div class="cpbox" id="sop"><div class="cpres" role="status">' + (r ? '✅ You got it!' : '❌ Not this time') + '</div>' +
        '<p style="text-align:center;font-size:22px"><b>' + (p >= 0 ? '+' : '') + p + '</b> points</p>' + (note ? '<div class="cpsm" style="text-align:center">' + note + '</div>' : '') +
        (!r && it.c[cur.a] != null ? '<div class="cpfb no"><b>You picked ' + LET(cur.a) + '. ' + it.c[cur.a] + '</b>' + (it.w && it.w[cur.a] ? '<div>' + it.w[cur.a] + '</div>' : '') + '</div>' : '') +
        '<div class="cpfb ok"><b>✅ ' + LET(it.a) + '. ' + it.c[it.a] + '</b>' + (it.why ? '<div>' + it.why + '</div>' : '') + sayBtn(plain(it.c[it.a]) + '. ' + plain(it.why)) + '</div>' +
        '<button class="cpbtn pri" id="sonext" style="width:100%;font-size:20px;margin-top:12px">' + (last ? '🏁 See my score' : 'Next Question ➜') + '</button></div></div>');
      markBoard(main.querySelector('#sob'), it.a); wireSay(main);
      var nx = main.querySelector('#sonext'); nx.onclick = function () { if (last) end(); else { G.i++; ask(); } }; nx.focus({ preventScroll: true });
      FX.snd(r ? 'ding' : 'buzz'); FX.count(main.querySelector('#sosc'), old, G.score[0]);
    }
    function end() {
      var pc = Math.round(100 * G.right / G.deck.length), bs = soloBest(), old = bs[gid], isBest = !old || G.score[0] > old.s;
      if (isBest) { bs[gid] = { s: G.score[0], p: pc }; try { localStorage.setItem(key('solo'), JSON.stringify(bs)); } catch (e) {} }
      var others = ORDER.filter(function (id) { return id !== gid; }), nextG = others[Math.floor(Math.random() * others.length)];
      main.innerHTML = '<div class="cpw cpp" style="max-width:720px;text-align:center">' + back(CFG.r.solo, 'Solo games') + '<div class="cpbox"><div style="font-size:56px" aria-hidden="true">' + (pc >= 80 ? '🏆' : pc >= 60 ? '🎉' : '💪') + '</div><h2>' + g.icon + ' ' + esc(g.title) + ': done!</h2>' +
        '<div class="cpres">⭐ ' + G.score[0] + ' points</div><p style="font-size:20px">You got <b>' + G.right + ' of ' + G.deck.length + '</b> right (' + pc + '%).' + (isBest ? (old ? ' 🎊 A new best score!' : '') : ' Your best is ' + old.s + '.') + '</p>' +
        '<p>' + (pc >= 80 ? 'Excellent work. Try a different game next!' : pc >= 60 ? 'Good work. Play again to lock it in.' : 'Every round teaches something. Play again and read each explanation.') + '</p>' +
        '<div class="cprow" style="justify-content:center"><button class="cpbtn pri" id="soagain">🔁 Play again</button><a class="cpbtn" href="' + esc(CFG.r.solo + '/' + nextG) + '">' + GAMES[nextG].icon + ' Try ' + esc(GAMES[nextG].title) + '</a><a class="cpbtn txt" href="' + esc(CFG.r.home) + '">All Units</a></div></div></div>';
      main.querySelector('#soagain').onclick = intro; main.querySelector('#soagain').focus();
      if (pc >= 60) { FX.confetti(); FX.snd('fanfare'); }
    }
    intro();
  }

  var LEFT = false;
  function leave() { if (!CFG) return; var h = location.hash; if (h.indexOf(CFG.r.host) !== 0) stopHost(); if (h.indexOf(CFG.r.join) !== 0) stopPlayer(); if (h.indexOf(CFG.r.host) !== 0 && h.indexOf(CFG.r.join) !== 0 && h.indexOf(CFG.r.solo) !== 0 && CFG.main) CFG.main.style.maxWidth = ''; }
  window.CLASSPACK = {
    open: function (main, mode, cfg) {
      CFG = cfg; CFG.main = main; CFG.r = CFG.r || {}; ['home', 'host', 'join', 'solo'].forEach(function (k) { if (CFG.r[k] == null) CFG.r[k] = { home: '#', host: '#classgames', join: '#join', solo: '#solo' }[k]; });
      if (typeof cfg.games === 'function' && !cfg._reg) {      // a site's own games: cfg.games(api) -> { id: game }, added after the shared ones
        cfg._reg = 1; var mine = cfg.games({ TEAMS: TEAMS, teamChip: teamChip, tn: tn, vote: vote, pct: pct, range: range, shuffle: shuffle, pick: pick, esc: esc, plain: plain, calm: function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.classList.contains('still'); } }) || {};
        Object.keys(mine).forEach(function (id) { GAMES[id] = mine[id]; if (ORDER.indexOf(id) < 0) ORDER.push(id); });
      }
      if (!LEFT) { LEFT = true; window.addEventListener('hashchange', leave); }
      try { window.scrollTo(0, 0); } catch (e) {}
      if (mode === 'join') return join(main);
      if (mode === 'solo') return solo(main);
      return host(main);
    },
    games: GAMES, order: ORDER,
    _t: { prep: prep, teamMult: teamMult, vote: vote, deal: deal, ikey: ikey, setCfg: function (c) { CFG = c; }, cfg: function () { return CFG; } }      // for tests
  };
})();

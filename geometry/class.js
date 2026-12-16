/* Geometry class games (asl.cool/geometry #/class, #/join, and #/solo, 2026-12-11, Colleen: "build all seven", for the whole class).
   The teacher's projector (#/class) runs the game; students join on Chromebooks or phones (#/join) with a 5-digit code.
   Forked from the Algebra 2 class-game engine (algebra2/class.js, itself from apgov/class.js and dmv/class.js) and its small room on asl.cool
   (rt/dmv-room.js, /rt/dmv/<code>/...), which only passes messages along. No sign-in and no names: a student is a number (p1, p2...) on a color team.
   Teams score by the SHARE of their members who get it right (out of the larger of answers or half the team), so no one student can sink a team.
   Content is made in code from the course's lessons (every angle, length, slope, and image is computed, so the answers are always right);
   figures are drawn with GEO.fig (geometry/fig.js), and the transversal and triangle-pair pictures follow geometry/u3.js and u5.js.
   Games: Angle Vault, Angle Pair Tug-of-War, Shortcut Showdown, Land the Shape, Proof Doctor, Stick Gamble, Coordinate Climb, and (2026-12-14) Mystery Quadrilateral
   and Reason Builder. Each also plays solo (#/solo). Optional game hooks: tick (projector clock), stamp (projector adds to an answer), step (pad update mid-round), sent (pad message).
   app.js loads this file lazily and calls window.GEOGAMES.host(app), .join(app), or .solo(app). Teacher Portal: one switch per game, "games.<id>". */
(function () {
  'use strict';
  var KEY = 'aslcool-geometry-class', TOKK = 'aslcool-geometry-ctok';
  var TEAMS = [['Red', '#ef5b5b', '🔴'], ['Blue', '#4ab0f5', '🔵'], ['Green', '#3ecf7a', '🟢'], ['Gold', '#f5c537', '🟡'], ['Purple', '#a685f2', '🟣'], ['Orange', '#ff9a3c', '🟠']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function hex(n) { var a = new Uint8Array(n / 2); (window.crypto || window.msCrypto).getRandomValues(a); return [].map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function now() { return Date.now(); }
  function rich(s) { return esc(s).replace(/&lt;(\/?)(i|b|em|strong|sup|sub|br)&gt;/g, '<$1$2>').replace(/&lt;span class=&quot;ov&quot;&gt;/g, '<span class="ov">').replace(/&lt;\/span&gt;/g, '</span>'); }      // keeps simple formatting and segment bars
  var LET = 'ABCDEF';
  function shallow(o) { var n = {}; for (var k in o) n[k] = o[k]; return n; }
  function strip(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/^(Right|Correct|Yes)[.!]\s*/i, ''); }
  function ref(src) { return src ? '<div class="cgref">📖 ' + esc(src) + '</div>' : ''; }
  function api(code, op, body) {
    return fetch(rtBase() + '/rt/dmv/' + code + '/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  function rtBase() { return window.GEO_RT || window.GOV_RT || (/^https?:/.test(location.protocol) && /asl\.cool$/.test(location.hostname) ? location.origin : 'https://asl.cool'); }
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
      '.cgcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.cgcard{text-align:left;background:var(--card2);border:2px solid var(--line);border-radius:16px;padding:14px;color:inherit;font:inherit;cursor:pointer}.cgcard:hover,.cgcard.on{border-color:var(--purple)}'+
      '.cgart{display:block;width:100%;height:auto;aspect-ratio:3/2;border-radius:10px;margin-bottom:10px;background:#12142a}.cgcard b{font-size:20px;display:block;margin-bottom:4px}' +
      '.cgstamp{display:inline-block;font-size:40px;font-weight:900;padding:6px 22px;border:6px solid;border-radius:14px;transform:rotate(-4deg);margin:8px 0}.cgstamp.ok{color:#3ecf7a}.cgstamp.no{color:#ff5b5b}' +
      '.cgtrack{display:grid;gap:8px;margin-top:12px}.cgdots{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}.cgdots i{width:10px;height:10px;border-radius:50%;background:#fff3}.cgdots i.y{background:var(--c)}' +
      '.cgsvg svg{width:100%;max-height:38vh;display:block;margin:0 auto}' +
      /* game boards */
      '.cgvault{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px}.cgvault>div{background:var(--card2);border-radius:14px;padding:10px;border-top:6px solid var(--c);text-align:center}.cgvault .door{font-size:40px}.cgvault .bar{height:12px;background:#fff2;border-radius:6px;overflow:hidden;margin-top:6px}.cgvault .bar i{display:block;height:100%;background:var(--c)}' +
      '.cgrope{position:relative;height:90px;margin:16px 0;background:linear-gradient(90deg,#ef5b5b22,transparent 40%,transparent 60%,#4ab0f522);border-radius:14px}.cgrope .ln{position:absolute;left:4%;right:4%;top:43px;height:6px;background:#c9a46a;border-radius:3px}.cgrope .mid{position:absolute;left:50%;top:10px;bottom:10px;border-left:3px dashed #fff6}.cgrope .knot{position:absolute;top:26px;font-size:34px;transition:left 1s ease;transform:translateX(-50%)}' +
      '.cgmeter{height:22px;background:#fff1;border-radius:11px;overflow:hidden;margin:8px 0}.cgmeter i{display:block;height:100%;transition:width 1s ease}' +
      '.cgdbl{display:inline-block;font-weight:900;padding:4px 12px;border-radius:999px;background:#a685f233;color:#cdb9ff}' +
      '.cgcrisis{display:inline-block;font-weight:900;padding:4px 12px;border-radius:999px;background:#ff8a5b33;color:#ffb48a}' +
      '.cgsolob{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(300px,1fr);gap:14px;align-items:start;margin-top:10px}.cgsolob .stage{min-height:0;padding:16px;overflow:auto}#sop svg{display:none}.cgsolo .cgban{margin-bottom:0}a.cgcard{display:block;text-decoration:none;color:var(--ink)}' +
      '.cgq{animation:cgin .5s ease both}.cgch div{animation:cgin .45s ease both;transition:opacity .6s,transform .6s}.cgch div:nth-child(2){animation-delay:.08s}.cgch div:nth-child(3){animation-delay:.16s}.cgch div:nth-child(4){animation-delay:.24s}.cgch .dim{transform:scale(.97)}.cgshow .cgq,.cgshow .cgch div{animation:none}.cgshow .cgch .ok,.cgch .ok{animation:cgpulse .9s ease 2}' +
      '@keyframes cgin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes cgpulse{50%{transform:scale(1.04);box-shadow:0 0 0 6px #3ecf7a55}}@keyframes cgpop{from{opacity:0;transform:scale(.3)}70%{transform:scale(1.15)}to{opacity:1;transform:none}}@keyframes cgshake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}@keyframes cgfade{from{opacity:0}}' +
      '.cgstamp{animation:cgslam .6s cubic-bezier(.2,1.5,.4,1) both}@keyframes cgslam{from{opacity:0;transform:scale(2.6) rotate(-14deg)}to{opacity:1;transform:rotate(-4deg)}}' +
      '.cgdrum{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0b0f1ae8;border-radius:18px;z-index:5;font-size:34px;animation:cgfade .2s}.cgdrum .d{font-size:90px;animation:cgdrumk .12s linear infinite alternate}@keyframes cgdrumk{from{transform:rotate(-8deg)}to{transform:rotate(8deg) translateY(-6px)}}' +
      '.cgring{position:relative;width:64px;height:64px;display:inline-flex;align-items:center;justify-content:center}.cgring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}.cgring circle{fill:none;stroke-width:5}.cgring .bg{stroke:#ffffff22}.cgring .fg{stroke:#3ecf7a;stroke-linecap:round;transition:stroke-dasharray .25s linear,stroke .3s}.cgring.low .fg{stroke:#ff6b6b}.cgring.low{animation:cgbeat 1s ease infinite}.cgring .cgtime{font-size:24px;min-width:0}@keyframes cgbeat{50%{transform:scale(1.12)}}.cgring.off{visibility:hidden}' +
      '.cgteam{position:relative}.cgplus{position:absolute;right:14px;top:-10px;font-size:18px;font-weight:900;color:#3ecf7a;animation:cgplus 1.8s ease forwards;pointer-events:none}.cgplus.neg{color:#ff6b6b}@keyframes cgplus{from{opacity:0;transform:translateY(8px)}20%{opacity:1}to{opacity:0;transform:translateY(-30px)}}.cgteam.gain{animation:cgglow 1.2s ease}@keyframes cgglow{30%{box-shadow:0 0 0 4px var(--c)}}' +
      '.cgpod{display:grid;grid-template-columns:repeat(3,minmax(0,200px));justify-content:center;align-items:end;gap:12px;margin:20px auto 10px;min-height:330px}.cgpod .col{display:flex;flex-direction:column;align-items:center}.cgpod .who{text-align:center;display:flex;flex-direction:column;align-items:center;animation:cgpop .6s both;animation-delay:calc(var(--d) + .5s)}.cgpod .m{font-size:46px}.cgpod .who b{font-size:20px}.cgpod .n{font-size:30px;font-weight:900}.cgpod .blk{width:100%;height:var(--h);background:linear-gradient(var(--c),color-mix(in srgb,var(--c) 40%,#0b0f1a));border-radius:12px 12px 0 0;display:flex;align-items:flex-start;justify-content:center;font-size:44px;font-weight:900;color:#111;padding-top:8px;transform-origin:bottom;animation:cgrise .8s cubic-bezier(.2,1.2,.4,1) both;animation-delay:var(--d)}@keyframes cgrise{from{transform:scaleY(0)}}.cgconf{position:fixed;inset:0;pointer-events:none;z-index:9999}' +
      '.cgvault .door{display:inline-block;animation:cgwob 2.4s ease-in-out infinite}@keyframes cgwob{0%,30%,100%{transform:rotate(0)}10%{transform:rotate(-12deg)}20%{transform:rotate(10deg)}}.cgvault .bar i,.cgmeter i{animation:cgfill 1.2s ease both}@keyframes cgfill{from{width:var(--from,0)}}.cgnum img{animation:cgzoom .7s ease both}@keyframes cgzoom{from{opacity:0;transform:scale(.6) rotate(-6deg)}}.cgmeter.drop{animation:cgshake .45s 2}' +
      '.cgrope .knot{animation:cgknot 1.5s cubic-bezier(.3,1.4,.5,1) both}@keyframes cgknot{from{left:var(--from)}}.cgrope .pl{position:absolute;top:30px;font-size:32px}.cgrope .pl.l{left:1%;animation:cgleanl .7s ease-in-out infinite alternate}.cgrope .pl.r{right:1%;animation:cgleanr .7s ease-in-out infinite alternate}@keyframes cgleanl{from{transform:rotate(-14deg)}to{transform:rotate(4deg)}}@keyframes cgleanr{from{transform:scaleX(-1) rotate(-14deg)}to{transform:scaleX(-1) rotate(4deg)}}' +
      '.cgdraw{stroke-dasharray:1;stroke-dashoffset:1;animation:cgdraw 1.6s ease forwards}@keyframes cgdraw{to{stroke-dashoffset:0}}.cgbarg{transform-box:fill-box;transform-origin:bottom;animation:cgbarg .9s cubic-bezier(.2,1.2,.4,1) both}@keyframes cgbarg{from{transform:scaleY(0)}}.cgshow .cgdraw,.cgshow .cgbarg{animation:none;stroke-dashoffset:0}' +
      '.cgres.yay{animation:cgpop .6s both}.cgres.nah{animation:cgshake .45s 2}.cgsnd{background:none;border:0;font-size:22px;cursor:pointer;min-width:44px;min-height:44px;color:inherit}' +
      '@media (prefers-reduced-motion:reduce){.cg *,.cgp *,.cgsolo *,.cgpod *{animation:none!important;transition:none!important}.cgdraw,.cgtri polygon{stroke-dashoffset:0!important}}' +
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
      '@media (max-width:900px){.cgsolob{grid-template-columns:1fr}.cgrmap{grid-template-columns:repeat(4,1fr)}.cgslide{grid-template-columns:1fr 1fr}.cg{grid-template-columns:1fr}.cgnum{grid-template-columns:1fr}.cgstates{grid-template-columns:1fr}}';
    st.textContent += ':root{--card:var(--k-surface);--card2:var(--k-surface2);--line:var(--k-line);--ink:var(--k-ink);--yellow:#f5c537;--green:#3ecf8e;--purple:#a685f2;--bg:var(--k-bg)}' +
      '.small{font-size:15px}.crumbs{margin:0 0 10px}.crumbs .back{color:var(--k-mute);font-weight:700;text-decoration:none}.crumbs .back:hover{color:var(--k-ink);text-decoration:underline}' +
      '.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:8px;border:2px solid var(--k-line);background:transparent;color:var(--k-ink);font:inherit;font-weight:700;cursor:pointer;text-decoration:none}.btn:hover{border-color:var(--k-accent);background:var(--k-accent-soft)}.btn.primary{background:var(--k-accent);border-color:var(--k-accent);color:var(--k-accent-ink)}.btn[disabled]{opacity:.45;cursor:default}' +
      '.cgmath{font-variant-numeric:tabular-nums}.cgmath sup,.cgpad sup,.cgq sup{font-size:.7em}' +
      '.cgdisp{font-size:34px;font-weight:900;text-align:center;background:var(--card2);border:2px solid var(--line);border-radius:12px;padding:8px;min-height:60px;margin:6px 0}.cgdisp .mute{font-size:18px;font-weight:600}' +
      '.cgnpad{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.cgnpad button{font:inherit;font-size:24px;font-weight:900;min-height:54px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer}.cgnpad button:active{transform:scale(.96)}' +
      '.cgenter{display:block;width:100%;margin-top:8px;font:inherit;font-size:20px;font-weight:900;min-height:54px;border-radius:12px;border:0;background:var(--k-accent);color:var(--k-accent-ink);cursor:pointer}' +
      '.cggm{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.cggm>div,.cggm>button{position:relative;background:var(--card2);border:3px solid var(--line);border-radius:14px;padding:6px;transition:opacity .6s}.cggm b{position:absolute;left:10px;top:6px;font-size:22px;background:#0b0f1acc;border-radius:8px;padding:0 8px}.cggm svg{width:100%;height:auto;max-height:24vh;display:block}.cggm .ok{border-color:#3ecf7a;background:#3ecf7a26}.cggm .dim{opacity:.35}' +
      '.cggmp button{cursor:pointer;font:inherit;color:var(--ink)}.cggmp button.on{border-color:var(--purple);background:#a685f233}.cggmp svg{max-height:none}#sop .cggmp button{min-height:70px}#sop .cggmp b{position:static;font-size:28px;background:none}' +
      '.cgfig svg{max-height:40vh}.cglaunch svg{width:100%;max-height:52vh}' +
      '.cgwork{font-size:24px;line-height:1.4;margin:8px 0;padding-left:1.6em}.cgwork li{padding:6px 10px;border-radius:10px;margin:4px 0;border:2px solid transparent}.cgwork li.bad{border-color:#ff5b5b;background:#ff5b5b1f;text-decoration:line-through;text-decoration-color:#ff5b5b88}.cgwork li.good{border-color:#3ecf7a66}.cgwork .fixd{text-decoration:none;display:block;color:#9ff0c9;font-weight:800;margin-top:4px}' +
      '.cgzrow{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;margin:14px 0}.cgzrow>div{background:var(--card2);border:3px solid var(--line);border-radius:14px;padding:10px 4px;text-align:center;display:flex;flex-direction:column;gap:2px}.cgzrow b{font-size:28px}.cgzrow .st{color:var(--yellow);font-size:14px}.cgzrow .rm{font-size:14px;font-weight:800}.cgzrow .pk{font-size:12px;opacity:.85}.cgzrow .z{border-color:#3ecf7a;background:#3ecf7a26;animation:cgpop .6s both}.cgzrow .nz{opacity:.6}' +
      '.cgkeys small{font-size:11px;color:var(--yellow)}' +
      '.cgladder{display:grid;gap:4px;margin-top:10px}.cgladder .rg{display:flex;align-items:center;gap:10px;background:var(--card2);border-radius:10px;padding:5px 10px;min-height:34px;border-left:6px solid #c9a46a}.cgladder .rv{width:130px;font-weight:800;font-size:14px;flex:none}.cgladder .dots{display:flex;flex-wrap:wrap;gap:4px}.cgladder i{width:16px;height:16px;border-radius:50%;box-shadow:0 0 0 2px #0008;animation:cgpop .4s both}' +
      '.cgtwo{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;align-items:start}.cgtwo2{grid-template-columns:minmax(240px,.8fr) minmax(320px,1.4fr)}' +
      '.cgfig .gfig{width:100%;height:auto;max-height:44vh;margin:0 auto}.cgfig.cgwide .gfig{max-height:36vh}.cgfig.cgsmall .gfig{max-height:26vh}.cgpfig .gfig{max-height:30vh}#sop .cgpfig{display:none}' +
      '.cgch1{grid-template-columns:1fr}.cgch1 div{font-size:19px;padding:9px 12px}.cgch3{grid-template-columns:repeat(3,1fr)}.cgch3 div{text-align:center;font-weight:800;font-size:22px}' +
      '.cgtal{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:14px}.cgtal i{display:block;height:10px;border-radius:5px;background:var(--purple);min-width:6px;animation:cgfill 1s ease both}.cgtal span{white-space:nowrap;opacity:.9}' +
      '.cgpq{font-size:18px;line-height:1.5;background:var(--card2);border-radius:12px;padding:10px 12px;margin-bottom:8px}' +
      '.cgproof{width:100%;border-collapse:collapse;font-size:19px}.cgproof th{text-align:left;font-size:14px;opacity:.8;padding:4px 8px;border-bottom:2px solid var(--line)}.cgproof td{padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}.cgproof td:last-child{color:#cfe3ff}' +
      '.cgproof tr.bad td{background:#ff5b5b1f}.cgproof tr.bad td:last-child{text-decoration:line-through;text-decoration-color:#ff5b5b}.cgproof tr.good td{background:#3ecf7a14}.cgproof .fixd{text-decoration:none;display:block;color:#9ff0c9;font-weight:800;margin-top:4px}' +
      '.cgpfline .rs{display:block;font-size:15px;font-weight:600;color:#cfe3ff;margin-top:3px}' +
      '.cgstk{width:100%;max-height:46vh;display:block}.cgsticks{display:grid;gap:6px}.cgsticks button{position:relative;display:flex;align-items:center;gap:10px;font:inherit;min-height:44px;padding:6px 10px;border-radius:12px;border:3px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer;text-align:left}.cgsticks button.on{border-color:var(--yellow);background:#f5c53722}.cgsticks .stk{display:block;height:16px;border-radius:5px;background:#c9a46a;flex:none;max-width:78%}.cgsticks b{font-size:20px}' +
      '.cgladder .rt{font-size:13px;opacity:.75;width:190px;flex:none}' +
      '.mqcl{list-style:none;padding:0;margin:6px 0;display:grid;gap:6px}.mqcl li{background:var(--card2);border:2px solid var(--line);border-radius:12px;padding:9px 12px;font-size:20px;line-height:1.35}.mqcl li.on{border-color:var(--yellow);animation:cgin .5s ease both}.mqcl li.off{opacity:.55;font-size:17px}.mqnext{font-size:14px;opacity:.9}.mqx{display:block;font-size:15px;font-weight:800;color:#ffb48a;margin-top:3px}' +
      '.mqworth{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}.mqworth span{text-align:center;background:var(--card2);border:2px solid var(--line);border-radius:10px;padding:4px 2px;font-size:13px}.mqworth b{display:block;font-size:22px}.mqworth .on{border-color:#3ecf7a;background:#3ecf7a26}.mqworth .gone{opacity:.35;text-decoration:line-through}.mqworth .me{outline:3px solid var(--purple)}' +
      '.mqhide{font-size:120px;text-align:center;line-height:1.1;border:4px dashed var(--line);border-radius:18px;padding:16px 0}.mqhide span{display:inline-block;animation:cgwob 2.4s ease-in-out infinite}.mqshapes{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.mqshapes span{background:var(--card2);border:2px solid var(--line);border-radius:999px;padding:4px 10px;font-size:15px;font-weight:700;transition:opacity .6s}.mqshapes .ok{border-color:#3ecf7a;background:#3ecf7a26}.mqshapes .dim{opacity:.4}' +
      '.mqpick{grid-template-columns:1fr 1fr}.mqpick button[disabled]{opacity:.55;cursor:default}.rbcols{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rbcols h4{margin:4px 0;font-size:16px;letter-spacing:2px;color:var(--yellow)}.rbt{background:var(--card2);border:2px solid var(--line);border-radius:12px;padding:8px 10px;margin:6px 0;font-size:17px;line-height:1.3;transition:opacity .6s}.rbt.ok{border-color:#3ecf7a;background:#3ecf7a26}.rbt.dim{opacity:.4}' +
      '@media (min-width:901px){#sop .mqcl,#sop .mqworth{display:none}}.rbbuilt{margin-top:10px;background:var(--card2);border:2px dashed var(--purple);border-radius:12px;padding:10px 12px;font-size:18px;font-weight:700;min-height:48px}.rbst{color:var(--yellow);font-weight:800}' +
      '@media (max-width:700px){.mqpick{grid-template-columns:1fr}.rbcols{grid-template-columns:1fr}.mqcl li{font-size:17px}.cgzrow{grid-template-columns:repeat(4,1fr)}.cgwork{font-size:19px}.cgch3{grid-template-columns:1fr 1fr}.cgproof{font-size:16px}.cgladder .rt{display:none}.cgtwo2{grid-template-columns:1fr}}';
    document.head.appendChild(st);
  }
  function teamChip(t) { return '<span style="color:' + TEAMS[t][1] + ';font-weight:900">' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</span>'; }
  function top(s, key) { var m = (s.vk || {})[key] || {}, ks = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }); if (!ks.length || (ks[1] != null && m[ks[0]] === m[ks[1]])) return null; return ks[0]; }
  function flat(pts, G) { return pts; }
  // ---------- shared pieces for multiple-choice rounds ----------
  function mcBoard(q, el, extra) {
    el.innerHTML = (extra || '') + '<div class="cgq">' + rich(q.text) + '</div><div class="cgch">' + q.ch.map(function (c, k) { return '<div data-k="' + k + '"><b>' + LET[k] + '.</b> ' + rich(c) + '</div>'; }).join('') + '</div><p class="cgbig">📱 Answer on your device.</p>';
  }
  function mcShow(el, rightPos) { [].forEach.call(el.querySelectorAll('.cgch div'), function (d) { d.className = +d.getAttribute('data-k') === rightPos ? 'ok' : 'dim'; }); }
  function mcPad(q, el, send, mine, rest) {      // rest: extra rows below the choices (a risk pick, a state...): [{key, title, opts:[[val,label]]}]
    var v = {}; if (mine && typeof mine === 'object') Object.keys(mine).forEach(function (k) { v[k] = mine[k]; });
    (rest || []).forEach(function (r) { if (v[r.key] == null && r.def != null) v[r.key] = r.def; });
    function draw() {
      el.innerHTML = (q.pre || '') + '<p><b>' + rich(q.text) + '</b></p><div class="cgpad">' + q.ch.map(function (c, k) { return '<button data-a="' + k + '"' + (v.a === k ? ' class="on"' : '') + '><b>' + LET[k] + '.</b> ' + rich(c) + '</button>'; }).join('') + '</div>' +
        (rest || []).map(function (r) { return '<div class="cgrow"><h4>' + r.title + '</h4><div class="cgseg">' + r.opts.map(function (o) { return '<button data-r="' + r.key + '" data-v="' + o[0] + '"' + (String(v[r.key]) === String(o[0]) ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>'; }).join('');
      [].forEach.call(el.querySelectorAll('[data-a]'), function (x) { x.onclick = function () { v.a = +x.getAttribute('data-a'); draw(); send(v); }; });
      [].forEach.call(el.querySelectorAll('[data-r]'), function (x) { x.onclick = function () { var r = x.getAttribute('data-r'), val = x.getAttribute('data-v'); v[r] = /^\d+$/.test(val) ? +val : val; draw(); if (v.a != null) send(v); }; });
    }
    draw();
  }
  function std(it, G, st, mul) { return { pts: st.map(function (s) { return Math.round(100 * s.mult * (mul || 1)); }) }; }
  var GAMES = {};
  var GART = { vault: 'angle-vault', tug: 'angle-pair-tug-of-war', shortcut: 'shortcut-showdown-congruence', land: 'land-the-shape', doctor: 'proof-doctor', sticks: 'stick-gamble', climb: 'coordinate-climb' };      // 2026-12-15 Colleen's game art
  function gart(id) { return GART[id] ? '<img class="cgart" src="img/games/' + GART[id] + '.webp" alt="" loading="lazy" width="640" height="427">' : ''; }

  // =====================================================================================================
  // Geometry helpers (display uses a real minus sign −). Figures come from GEO.fig (geometry/fig.js), math-style coordinates.
  // =====================================================================================================
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function mn(n) { n = Math.round(n * 1000) / 1000; return n < 0 ? '−' + (-n) : String(n); }
  function r2(v) { return Math.round(v * 100) / 100; }
  var RAD = Math.PI / 180;
  function figOk() { return !!(window.GEO && GEO.fig); }
  function fig(spec) { try { return figOk() && spec ? GEO.fig(spec) : ''; } catch (e) { return ''; } }
  function figBox(spec, cls) { var s = fig(spec); return s ? '<div class="cgsvg cgfig' + (cls ? ' ' + cls : '') + '">' + s + '</div>' : ''; }
  function ov(s) { return '<span class="ov">' + s + '</span>'; }
  function pt(p) { return '(' + mn(p[0]) + ', ' + mn(p[1]) + ')'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; n = n / g; d = d / g; return d === 1 ? mn(n) : (n < 0 ? '−' : '') + Math.abs(n) + '/' + d; }
  function polar(r, deg) { return [r2(r * Math.cos(deg * RAD)), r2(r * Math.sin(deg * RAD))]; }
  // triangle with angle a at the first point, angle b at the second point, and the base on the x-axis (from geometry/u5.js)
  function triPts(a, b, base) { var t = base * Math.sin(b * RAD) / Math.sin((a + b) * RAD); return [[0, 0], [base, 0], [r2(t * Math.cos(a * RAD)), r2(t * Math.sin(a * RAD))]]; }
  var LES = { '1.3': 'Midpoint and Distance', '1.4': 'Perimeter and Area on the Coordinate Plane', '1.5': 'Measuring and Classifying Angles', '1.6': 'Angle Pairs', '2.4': 'Algebraic Reasoning', '2.5': 'Proving Statements about Segments and Angles', '2.6': 'Proving Geometric Relationships',
    '3.1': 'Pairs of Lines and Angles', '3.2': 'Parallel Lines and Transversals', '3.3': 'Proofs with Parallel Lines', '3.5': 'Slopes of Lines', '3.6': 'Equations of Parallel and Perpendicular Lines',
    '4.1': 'Translations', '4.2': 'Reflections', '4.3': 'Rotations', '4.5': 'Dilations', '5.1': 'Angles of Triangles', '5.3': 'Proving Triangles Congruent by SAS', '5.4': 'Isosceles and Equilateral Triangles', '5.5': 'Proving Triangles Congruent by SSS and HL',
    '5.6': 'Proving Triangles Congruent by ASA and AAS', '5.7': 'Using Congruent Triangles (CPCTC)', '6.5': 'Indirect Proof and Inequalities in One Triangle', '6.6': 'Inequalities in Two Triangles' };
  function src(L) { return 'Lesson ' + L + (LES[L] ? ' · ' + LES[L] : ''); }
  function keypad(el, val, onEnter, label) {      // a number keypad with a minus key; Enter sends
    var v = val == null ? '' : String(val);
    function draw() {
      el.innerHTML = '<div class="cgdisp" aria-live="polite">' + (v === '' ? '<span class="mute">' + (label || 'type a number') + '</span>' : esc(v.replace('-', '−'))) + '</div><div class="cgnpad">' +
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫'].map(function (k) { return '<button data-k="' + k + '" aria-label="' + (k === '⌫' ? 'Delete' : k === '−' ? 'Minus' : k) + '">' + k + '</button>'; }).join('') +
        '</div><button class="cgenter" data-k="ok">✔ Enter</button>';
      [].forEach.call(el.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-k');
        if (k === 'ok') { if (/^-?\d+$/.test(v)) onEnter(+v); return; }
        if (k === '⌫') v = v.slice(0, -1); else if (k === '−') v = v.charAt(0) === '-' ? v.slice(1) : '-' + v; else if (v.replace('-', '').length < 5) v += k;
        draw(); }; });
    }
    draw();
  }

  // ---------- the transversal picture (same numbering as geometry/u3.js TV()) ----------
  // Two horizontal lines (m on top, n below) crossed by t. Top crossing: 1 above-left, 2 above-right, 3 below-left, 4 below-right;
  // bottom crossing: 5 above-left, 6 above-right, 7 below-left, 8 below-right. th = the acute angle t makes with the lines.
  // lean 1 (t goes up to the right): the acute angles are 2, 3, 6, 7. lean −1: the acute angles are 1, 4, 5, 8.
  var CORNER = { 1: 'top crossing, above left', 2: 'top crossing, above right', 3: 'top crossing, below left', 4: 'top crossing, below right',
    5: 'bottom crossing, above left', 6: 'bottom crossing, above right', 7: 'bottom crossing, below left', 8: 'bottom crossing, below right' };
  var ACUTE = [[2, 3, 6, 7], [1, 4, 5, 8]];
  function TV(o) {
    o = o || {};
    var th = (o.th || 60) * RAD, lean = o.lean || 1;
    var G = 3, dx = (G / 2) / Math.tan(th), p = '_p', q = '_q';
    var P = { _a: [0, G], _b: [9, G], _e: [0, 0], _f: [9, 0] };
    P[p] = [r2(4.5 + lean * dx), G]; P[q] = [r2(4.5 - lean * dx), 0];
    var ux = lean * Math.cos(th) * 1.7, uy = Math.sin(th) * 1.7;
    P._t = [r2(P[p][0] + ux), r2(G + uy)]; P._u = [r2(P[q][0] - ux), r2(-uy)];
    var C = { 1: ['_t', p, '_a'], 2: ['_b', p, '_t'], 3: ['_a', p, q], 4: [q, p, '_b'], 5: [p, q, '_e'], 6: ['_f', q, p], 7: ['_e', q, '_u'], 8: ['_u', q, '_f'] };
    var a = o.a || {}, ang = [], said = [], k;
    for (k = 1; k <= 8; k++) if (a[k] != null) {
      var g = [].concat(a[k]);
      ang.push([C[k].join(''), g[0], g[1] || 1, g[2], String(g[0]).length > 3 && ACUTE[lean > 0 ? 0 : 1].indexOf(k) >= 0 ? 44 : 28]);
      said.push((String(g[0]) === String(k) ? 'angle ' + k : 'the angle labeled ' + g[0]) + ' (' + CORNER[k] + ')');
    }
    var par = o.par !== false;
    var f = { P: P, l: ['_a_b', '_e_f', '_t_u'], ang: ang, txt: [[9.6, G + 0.4, 'm'], [9.6, 0.4, 'n'], [P._t[0] + 0.45, P._t[1] - 0.15, 't']] };
    if (par) f.par = [['_a_b', 1, 0.12], ['_e_f', 1, 0.12]];
    f.alt = 'Two horizontal lines, m on top and n below' + (par ? ', marked parallel with arrows,' : ',') + ' crossed by a slanted line t that goes up to the ' + (lean > 0 ? 'right' : 'left') + '. ' + (said.length ? 'Marked: ' + said.join('; ') + '.' : '');
    return f;
  }
  function tvMeasure(k, th, lean) { return ACUTE[lean > 0 ? 0 : 1].indexOf(k) >= 0 ? th : 180 - th; }
  var PAIRS = { corr: [[1, 5], [2, 6], [3, 7], [4, 8]], altint: [[3, 6], [4, 5]], altext: [[1, 8], [2, 7]], consec: [[3, 5], [4, 6]], vert: [[1, 4], [2, 3], [5, 8], [6, 7]], lin: [[1, 2], [1, 3], [2, 4], [3, 4], [5, 6], [5, 7], [6, 8], [7, 8]] };
  var PTYPES = ['corr', 'altint', 'altext', 'consec', 'vert', 'lin'];
  var PNAME = { corr: 'Corresponding angles', altint: 'Alternate interior angles', altext: 'Alternate exterior angles', consec: 'Consecutive interior angles', vert: 'Vertical angles', lin: 'A linear pair' };
  var PTHM = { corr: 'Corresponding Angles Theorem', altint: 'Alternate Interior Angles Theorem', altext: 'Alternate Exterior Angles Theorem', consec: 'Consecutive Interior Angles Theorem', vert: 'Vertical Angles Congruence Theorem', lin: 'Linear Pair Postulate' };
  var PWHY = { corr: 'They sit in the same corner at each crossing (an F shape).', altint: 'They are between the two lines, on opposite sides of the transversal (a Z shape).', altext: 'They are outside the two lines, on opposite sides of the transversal.',
    consec: 'They are between the two lines, on the same side of the transversal (a C shape).', vert: 'They are across from each other at the same crossing.', lin: 'They sit side by side at the same crossing and make a straight line.' };
  var PSUPP = { corr: 0, altint: 0, altext: 0, consec: 1, vert: 0, lin: 1 };      // 1 = the pair adds to 180°, 0 = the pair is congruent
  function pairType(i, j) { for (var k in PAIRS) for (var n = 0; n < PAIRS[k].length; n++) { var p = PAIRS[k][n]; if ((p[0] === i && p[1] === j) || (p[0] === j && p[1] === i)) return k; } return null; }

  // =====================================================================================================
  // 🔐 ANGLE VAULT: a figure with one missing angle; type the number; right answers open the team's safe. Secret 💎 rounds count double.
  // =====================================================================================================
  function linRaw(k) { var c = polar(4, k); return { _a: [-4, 0], _b: [4, 0], _o: [0, 0], _c: c }; }
  var VAULT = [
    function () { var k = rint(25, 70), obt = Math.random() < 0.4, c = polar(4, k), m = obt ? 180 - k : k, A = obt ? ['_c_o_a', '_d_o_b'] : ['_b_o_c', '_a_o_d'];
      return { L: '1.6', topic: 'Vertical angles', q: 'Two lines cross. What is <b>x</b>?', a: m,
        f: { alt: 'Two lines cross. One angle is ' + m + ' degrees. The angle across from it is x degrees.', P: { _a: [-4, 0], _b: [4, 0], _c: c, _d: [-c[0], -c[1]], _o: [0, 0] }, l: ['_a_b', '_c_d'], ang: [[A[0], m + '°'], [A[1], 'x°']] },
        why: 'The two angles are across from each other where two lines cross, so they are vertical angles. Vertical Angles Congruence Theorem: they are equal, so x = ' + m + '.' }; },
    function () { var x, c, d, m; do { x = rint(8, 30); c = pick([2, 3, 4, 5]); d = rint(-15, 20); m = c * x + d; } while (m < 25 || m > 155 || Math.abs(m - 90) < 8 || d === 0);
      var e = polar(4, m), lab = '(' + c + 'x ' + (d < 0 ? '− ' + (-d) : '+ ' + d) + ')°';
      return { L: '1.6', topic: 'Vertical angles with algebra', q: 'Two lines cross. What is <b>x</b>?', a: x,
        f: { alt: 'Two lines cross. One angle is ' + m + ' degrees. The angle across from it is ' + lab + '.', P: { _a: [-4, 0], _b: [4, 0], _c: e, _d: [-e[0], -e[1]], _o: [0, 0] }, l: ['_a_b', '_c_d'], ang: [['_b_o_c', m + '°'], ['_a_o_d', lab]] },
        why: 'Vertical angles are equal: ' + c + 'x ' + (d < 0 ? '− ' + (-d) : '+ ' + d) + ' = ' + m + '. ' + (d < 0 ? 'Add ' + (-d) : 'Subtract ' + d) + ': ' + c + 'x = ' + (m - d) + '. Divide by ' + c + ': x = ' + x + '.' }; },
    function () { var k; do { k = rint(30, 150); } while (Math.abs(k - 90) < 10); var P = linRaw(k), knownBig = Math.random() < 0.5, kn = knownBig ? 180 - k : k, ans = 180 - kn;
      return { L: '1.6', topic: 'Linear pair', q: 'The two angles sit side by side on a straight line. What is <b>x</b>?', a: ans,
        f: { alt: 'A straight line with a ray coming out of it. One angle is ' + kn + ' degrees, and the angle next to it is x degrees.', P: P, l: ['_a_b'], r: ['_o_c'], ang: knownBig ? [['_b_o_c', 'x°'], ['_c_o_a', kn + '°']] : [['_b_o_c', kn + '°'], ['_c_o_a', 'x°']] },
        why: 'The angles form a linear pair, so they are supplementary (Linear Pair Postulate): they add to 180°. x = 180 − ' + kn + ' = ' + ans + '.' }; },
    function () { var x, c1, c2, d1, d2, A1, A2; do { x = rint(10, 30); c1 = pick([2, 3, 4]); c2 = pick([1, 2, 3]); d1 = rint(-10, 25); d2 = 180 - (c1 + c2) * x - d1; A1 = c1 * x + d1; A2 = c2 * x + d2; } while (Math.abs(d2) > 40 || A1 < 30 || A2 < 30 || Math.abs(A1 - 90) < 8 || d1 === 0 || d2 === 0);
      var t1 = '(' + c1 + 'x ' + (d1 < 0 ? '− ' + (-d1) : '+ ' + d1) + ')°', t2 = '(' + (c2 === 1 ? '' : c2) + 'x ' + (d2 < 0 ? '− ' + (-d2) : '+ ' + d2) + ')°';
      return { L: '1.6', topic: 'Linear pair with algebra', q: 'The two angles form a linear pair. What is <b>x</b>?', a: x,
        f: { alt: 'A straight line with a ray coming out of it. One angle is ' + t1 + ' and the other is ' + t2 + '.', P: linRaw(A1), l: ['_a_b'], r: ['_o_c'], ang: [['_b_o_c', t1], ['_c_o_a', t2]] },
        why: 'A linear pair adds to 180°: ' + strip(t1).replace('°', '') + ' + ' + strip(t2).replace('°', '') + ' = 180. Combine: ' + (c1 + c2) + 'x ' + (d1 + d2 < 0 ? '− ' + (-(d1 + d2)) : '+ ' + (d1 + d2)) + ' = 180, so ' + (c1 + c2) + 'x = ' + (180 - d1 - d2) + ' and x = ' + x + '.' }; },
    function () { var k; do { k = rint(20, 70); } while (Math.abs(k - 45) < 6); var lowKnown = Math.random() < 0.5, kn = lowKnown ? k : 90 - k, ans = 90 - kn;
      return { L: '1.6', topic: 'Complementary angles', q: 'The two angles together make a right angle. What is <b>x</b>?', a: ans,
        f: { alt: 'A right angle split into two angles by a ray. One part is ' + kn + ' degrees and the other part is x degrees.', P: { _o: [0, 0], _a: [4.5, 0], _b: [0, 4.5], _c: polar(4.5, k) }, r: ['_o_a', '_o_b', '_o_c'], rt: ['_a_o_b'],
          ang: lowKnown ? [['_a_o_c', kn + '°', 1, null, 42], ['_c_o_b', 'x°', 1, null, 42]] : [['_a_o_c', 'x°', 1, null, 42], ['_c_o_b', kn + '°', 1, null, 42]] },
        why: 'The two angles make a right angle, so they are complementary: they add to 90°. x = 90 − ' + kn + ' = ' + ans + '.' }; },
    function () { var k1 = rint(25, 70), k2 = rint(25, 70), T = k1 + k2;
      return { L: '1.5', topic: 'Angle Addition Postulate', q: 'm∠AOC = <b>' + T + '°</b>. What is <b>x</b>?', a: k2,
        f: { alt: 'Angle AOC is split by ray OB. Angle AOB is ' + k1 + ' degrees and angle BOC is x degrees.', P: { O: [0, 0], A: [5, 0], B: polar(5, k1), C: polar(5, T) }, r: ['OA', 'OB', 'OC'], ang: [['AOB', k1 + '°'], ['BOC', 'x°', 1, null, 40]] },
        why: 'Angle Addition Postulate: m∠AOB + m∠BOC = m∠AOC, so ' + k1 + ' + x = ' + T + ' and x = ' + T + ' − ' + k1 + ' = ' + k2 + '.' }; },
    function () { var a, b, c; do { a = rint(30, 85); b = rint(30, 85); c = 180 - a - b; } while (c < 25); var T = triPts(a, b, 5), u = rint(0, 2), m = [a, b, c], V = ['BAC', 'ABC', 'ACB'], nm = ['A', 'B', 'C'];
      return { L: '5.1', topic: 'Triangle Sum Theorem', q: 'What is <b>x</b>?', a: m[u],
        f: { alt: 'Triangle ABC. ' + nm.map(function (n, k) { return 'Angle ' + n + ' is ' + (k === u ? 'x' : m[k]) + ' degrees.'; }).join(' '), P: { A: T[0], B: T[1], C: T[2] }, s: ['ABCA'], ang: V.map(function (v, k) { return [v, k === u ? 'x°' : m[k] + '°']; }) },
        why: 'Triangle Sum Theorem: the three angles add to 180°. x = 180 − ' + m.filter(function (z, k) { return k !== u; }).join(' − ') + ' = ' + m[u] + '.' }; },
    function () { var x, cs, ds, A; do { x = rint(10, 30); cs = shuffle(pick([[1, 1, 2], [1, 2, 3], [1, 1, 3], [2, 2, 1]])); ds = [rint(-10, 30), rint(-10, 30)]; ds.push(180 - (cs[0] + cs[1] + cs[2]) * x - ds[0] - ds[1]); A = cs.map(function (c, k) { return c * x + ds[k]; }); } while (Math.abs(ds[2]) > 45 || A.some(function (z) { return z < 25 || z > 120; }));
      var T = triPts(A[0], A[1], 5), lab = cs.map(function (c, k) { return '(' + (c === 1 ? '' : c) + 'x' + (ds[k] ? (ds[k] < 0 ? ' − ' + (-ds[k]) : ' + ' + ds[k]) : '') + ')°'; }), sumC = cs[0] + cs[1] + cs[2], sumD = ds[0] + ds[1] + ds[2];
      // the expressions are long, so they go in the question (not squeezed inside the triangle)
      return { L: '5.1', topic: 'Triangle Sum Theorem with algebra', q: 'm∠A = <b>' + lab[0] + '</b>, m∠B = <b>' + lab[1] + '</b>, and m∠C = <b>' + lab[2] + '</b>. What is <b>x</b>?', a: x, lab: lab,
        f: { alt: 'Triangle ABC with angles ' + lab.join(', ') + '.', P: { A: T[0], B: T[1], C: T[2] }, s: ['ABCA'], ang: [['BAC', '', 1], ['ABC', '', 2], ['ACB', '', 3]] },
        why: 'The three angles add to 180°: ' + sumC + 'x ' + (sumD < 0 ? '− ' + (-sumD) : '+ ' + sumD) + ' = 180, so ' + sumC + 'x = ' + (180 - sumD) + ' and x = ' + x + '. (The angles are ' + A.join('°, ') + '°.)' }; },
    function () { var a, b, c; do { a = rint(30, 70); b = rint(40, 85); c = 180 - a - b; } while (c < 25); var e = a + c, T = triPts(a, b, 5), findExt = Math.random() < 0.6;
      return { L: '5.1', topic: 'Exterior Angle Theorem', q: 'Side AB is extended to D. What is <b>x</b>?', a: findExt ? e : c,
        f: { alt: 'Triangle ABC with side AB extended past B to D. Angle A is ' + a + ' degrees, angle C is ' + (findExt ? c : 'x') + ' degrees, and exterior angle CBD is ' + (findExt ? 'x' : e) + ' degrees.', P: { A: T[0], B: T[1], C: T[2], D: [7.4, 0] }, s: ['ABD', 'BC', 'CA'], ang: [['BAC', a + '°'], ['ACB', findExt ? c + '°' : 'x°'], ['CBD', findExt ? 'x°' : e + '°']] },
        why: 'Exterior Angle Theorem: the exterior angle equals the two far-away (remote) interior angles added together. ' + (findExt ? 'x = ' + a + ' + ' + c + ' = ' + e + '.' : a + ' + x = ' + e + ', so x = ' + c + '.') }; },
    function () { var th = rint(40, 75), lean = pick([1, -1]), ty = pick(['corr', 'corr', 'altint', 'altint', 'altext', 'consec', 'consec']), pr = shuffle(pick(PAIRS[ty])), kn = tvMeasure(pr[0], th, lean), ans = tvMeasure(pr[1], th, lean), a = {};
      a[pr[0]] = [kn + '°', 1, 'b']; a[pr[1]] = ['x°', 1, 'c'];
      return { L: '3.2', topic: 'Parallel lines and a transversal', q: 'Lines m and n are parallel. What is <b>x</b>?', a: ans, f: TV({ th: th, lean: lean, a: a }),
        why: PNAME[ty] + ': ' + PWHY[ty].charAt(0).toLowerCase() + PWHY[ty].slice(1, -1) + '. With parallel lines, the ' + PTHM[ty] + ' says they are ' + (PSUPP[ty] ? 'supplementary, so x = 180 − ' + kn + ' = ' + ans + '.' : 'congruent, so x = ' + ans + '.') }; }
  ];
  GAMES.vault = { title: 'Angle Vault', icon: '🔐', rounds: 10, secs: 45, group: 'warm',
    blurb: 'A figure with one missing angle: vertical angles, linear pairs, triangles, parallel lines. Type the number. Every right answer opens more of your team’s safe.',
    how: ['A figure appears with one missing angle, x.', 'Work it out, type the number on your keypad, and press ✔ Enter. You can change it until time is up.', 'Your team’s safe opens by how many of you get it right.', '💎 Some rounds are secret diamond rounds that count double. Nobody knows which ones until the answer shows!'],
    deck: function (n) { var kinds = shuffle(range(VAULT.length)), out = [];
      for (var k = 0; k < n; k++) { var x = VAULT[kinds[k % kinds.length]](); x.dbl = k > 0 && Math.random() < 0.25 ? 1 : 0; out.push(x); } return out; },
    ask: function (it) { return { text: it.q, f: it.f, topic: it.topic }; },
    right: function (it, v) { return v && +v.a === it.a ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? mn(+v.a) + '°' : ''; },
    score: function (it, G, st) { var r = std(it, G, st, it.dbl ? 2 : 1); if (it.dbl) r.note = '💎 Secret diamond round! These points counted double.'; return r; },
    reveal: function (it) { return { ans: 'x = ' + it.a + '°', rule: strip(it.why), src: src(it.L) }; },
    board: function (it, el, G) { var max = Math.max(100, G.deck.length * 120);
      el.innerHTML = '<div class="small mute">' + esc(it.topic) + '</div><div class="cgtwo"><div>' + figBox(it.f) + '</div><div><div class="cgq">' + rich(it.q) + '</div><p class="cgbig">📱 Type the number on your keypad.</p></div></div>' +
        '<div class="cgvault">' + G.score.map(function (s, t) { var p = Math.min(100, Math.round(100 * s / max)), fp = G.snap ? Math.min(100, Math.round(100 * (G.snap.score[t] || 0) / max)) : p; return '<div style="--c:' + TEAMS[t][1] + '"><div class="door">' + (p >= 100 ? '🔓' : '🔐') + '</div>' + teamChip(t) + '<div class="bar"><i style="--from:' + fp + '%;width:' + p + '%"></i></div><div class="small">' + p + '% open</div></div>'; }).join('') + '</div>'; },
    showBoard: function (it, el, G) { var wrong = {}, w = null, wn = 0;
      (G.ansList || []).forEach(function (v) { if (v && v.a != null && +v.a !== it.a) wrong[v.a] = (wrong[v.a] || 0) + 1; }); Object.keys(wrong).forEach(function (k) { if (wrong[k] > wn) { wn = wrong[k]; w = +k; } });
      el.insertAdjacentHTML('beforeend', (it.dbl ? '<div class="cgstamp ok">💎 Secret diamond round: double!</div> ' : '') + '<div class="cgstamp ok">🔓 x = ' + it.a + '°</div>' + (w != null && !G.solo ? '<div class="fb no" style="margin-top:10px"><b>Many typed ' + mn(w) + '.</b> ' + (w === 180 - it.a ? 'That adds to 180° with the answer: check whether the angles are equal or supplementary.' : w === 90 - it.a ? 'That adds to 90° with the answer: check which total the angles make.' : 'Check the steps below.') + '</div>' : '')); },
    pad: function (q, el, send, mine) {
      el.innerHTML = figBox(q.f, 'cgpfig') + '<p><b>' + rich(q.text) + '</b></p><div id="cgkp"></div>';
      keypad(el.querySelector('#cgkp'), mine && mine.a, function (n) { send({ a: n }); }, 'x = ?'); } };

  // =====================================================================================================
  // 🪢 ANGLE PAIR TUG-OF-WAR (2 teams): name the pair of numbered angles; right answers pull the rope. Small speed bonus.
  // =====================================================================================================
  GAMES.tug = { title: 'Angle Pair Tug-of-War', icon: '🪢', rounds: 10, secs: 30, teams: 2, group: 'warm',
    blurb: 'Two halves of the room. Two angles light up on a transversal: corresponding, alternate interior, alternate exterior, consecutive interior, vertical, or a linear pair? Every right answer pulls the rope.',
    how: ['The class splits into two teams, one on each end of the rope.', 'Two numbered angles light up where a line t crosses lines m and n. Pick the name of the pair.', 'Your team pulls by how many of you are right.', '⚡ Speed bonus: being right early adds a little extra pull (up to 20 points a round), so think fast, but think first!'],
    deck: function (n) { var types = [], out = []; while (types.length < n) types = types.concat(shuffle(PTYPES));
      for (var k = 0; k < n; k++) { var ty = types[k], pr = shuffle(pick(PAIRS[ty])); out.push({ ty: ty, i: pr[0], j: pr[1], th: rint(50, 70), lean: pick([1, -1]) }); } return out; },
    fig: function (it) { var a = {}; a[it.i] = [String(it.i), 1, 'b']; a[it.j] = [String(it.j), 1, 'c']; var f = TV({ th: it.th, lean: it.lean, a: a }); return f; },
    ask: function (it) { return { text: 'What kind of pair are <b>∠' + it.i + '</b> and <b>∠' + it.j + '</b>?', ch: PTYPES.map(function (t) { return PNAME[t]; }), f: this.fig(it) }; },
    right: function (it, v) { return v && v.a === PTYPES.indexOf(it.ty) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? PNAME[PTYPES[v.a]] : ''; },
    score: function (it, G, st) { var self = this, bonus = G.score.map(function () { return 0; }), ms = (G.secs || self.secs) * 1000;
      Object.keys(G.ans || {}).forEach(function (id) { var t = G.teamOf[id], tm = (G.atm || {})[id]; if (t == null || bonus[t] == null || tm == null || !self.right(it, G.ans[id])) return; bonus[t] += Math.max(0, 1 - tm / ms); });
      var bs = st.map(function (s, t) { return s.den ? Math.min(20, Math.round(20 * bonus[t] / s.den)) : 0; });
      return { pts: st.map(function (s, t) { return Math.round(100 * s.mult) + bs[t]; }), note: bs.some(function (b) { return b > 0; }) ? '⚡ Speed bonus: ' + bs.map(function (b, t) { return b ? teamChip(t) + ' +' + b : ''; }).filter(Boolean).join(' · ') : '' }; },
    reveal: function (it) { return { ans: '∠' + it.i + ' and ∠' + it.j + ': ' + PNAME[it.ty].replace(/^A /, 'a '), rule: PWHY[it.ty] + (it.ty === 'vert' ? ' Vertical angles are always congruent (Vertical Angles Congruence Theorem).' : it.ty === 'lin' ? ' A linear pair always adds to 180° (Linear Pair Postulate).' : ' When m ∥ n, the ' + PTHM[it.ty] + ' says they are ' + (PSUPP[it.ty] ? 'supplementary (they add to 180°).' : 'congruent.')), src: src(it.ty === 'vert' || it.ty === 'lin' ? '1.6' : '3.1') }; },
    board: function (it, el, G) { var q = this.ask(it), d = G.score[0] - G.score[1], span = Math.max(300, G.deck.length * 60), pos = 50 - Math.max(-45, Math.min(45, 45 * d / span)), ws = was(G), fpos = ws ? 50 - Math.max(-45, Math.min(45, 45 * (ws.score[0] - ws.score[1]) / span)) : pos;
      el.innerHTML = '<div class="cgrope"><div class="ln"></div><div class="mid"></div><div class="pl l" aria-hidden="true">💪</div><div class="pl r" aria-hidden="true">💪</div><div class="knot" style="--from:' + fpos + '%;left:' + pos + '%">🎀</div><div style="position:absolute;left:8px;top:6px">' + teamChip(0) + '</div><div style="position:absolute;right:8px;top:6px">' + teamChip(1) + '</div></div>' +
        '<div class="cgtwo"><div>' + figBox(q.f) + '</div><div><div class="cgq">' + q.text + '</div><div class="cgch cgch1">' + q.ch.map(function (c, k) { return '<div data-k="' + k + '"><b>' + LET[k] + '.</b> ' + esc(c) + '</div>'; }).join('') + '</div></div></div><p class="cgbig">📱 Answer on your device.</p>'; },
    showBoard: function (it, el, G) { mcShow(el, PTYPES.indexOf(it.ty)); },
    pad: function (q, el, send, mine) { q = shallow(q); q.pre = figBox(q.f, 'cgpfig'); mcPad(q, el, send, mine); } };

  // =====================================================================================================
  // ⚖️ SHORTCUT SHOWDOWN: which shortcut proves the triangles congruent? Bet 1 to 3 chips (your own chips only).
  // =====================================================================================================
  var SC = ['SSS', 'SAS', 'ASA', 'AAS', 'HL', 'Not enough'];
  var SCF = { SSS: 'SSS Congruence Theorem', SAS: 'SAS Congruence Theorem', ASA: 'ASA Congruence Theorem', AAS: 'AAS Congruence Theorem', HL: 'HL Congruence Theorem' };
  var SHAPES = [[[0, 0], [5, 0], [1.5, 3.2]], [[0, 0], [5, 0], [3.8, 2.8]], [[0, 0], [5.2, 0], [2.4, 3.4]]];
  var RTS = [[[0, 0], [4, 3], [4, 0]], [[0, 0], [4.6, 2.4], [4.6, 0]]];      // right angle at the 3rd point; hypotenuse = 1st–2nd
  var VX = { A: 'BAC', B: 'ABC', C: 'ACB' }, OPP = { A: 'BC', B: 'CA', C: 'AB' }, ADJ = { A: ['AB', 'CA'], B: ['AB', 'BC'], C: ['BC', 'CA'] };
  var ARCCOL = { 1: 'b', 2: 'a', 3: 'c' };
  function pair(n1, n2, pts, o) {      // two triangles side by side (from geometry/u5.js); n1[i] matches n2[i]
    o = o || {};
    var xs = [pts[0][0], pts[1][0], pts[2][0]], ys = [pts[0][1], pts[1][1], pts[2][1]];
    var mnx = Math.min.apply(null, xs), mxx = Math.max.apply(null, xs), mny = Math.min.apply(null, ys), mxy = Math.max.apply(null, ys);
    var gap = 2.5, f = o.flip || '', P = {}, i;
    function mp(s) { var t = ''; for (var j = 0; j < s.length; j++) { var q = n1.indexOf(s.charAt(j)); t += q >= 0 ? n2.charAt(q) : s.charAt(j); } return t; }
    for (i = 0; i < 3; i++) { var x = pts[i][0], y = pts[i][1]; P[n1.charAt(i)] = [x, y];
      P[n2.charAt(i)] = [r2((f === 'h' || f === 'r') ? 2 * mxx + gap - x : x - mnx + mxx + gap), r2((f === 'v' || f === 'r') ? mxy + mny - y : y)]; }
    var F = { alt: o.alt, P: P, s: [n1 + n1.charAt(0), n2 + n2.charAt(0)] };
    if (o.sides) { F.tick = []; o.sides.forEach(function (t) { F.tick.push([t[0], t[1]]); F.tick.push([mp(t[0]), t[1]]); }); }
    if (o.angs) { F.ang = []; o.angs.forEach(function (t) { F.ang.push([t[0], '', t[1], ARCCOL[t[1]]]); F.ang.push([mp(t[0]), '', t[1], ARCCOL[t[1]]]); }); }
    if (o.rt) { F.rt = []; o.rt.forEach(function (t) { F.rt.push(t); F.rt.push(mp(t)); }); }
    return F;
  }
  var KITEP = { B: [0, 0], D: [6.5, 0], A: [2, 2.6], C: [2, -2.6] }, BOWP = { A: [0, 0.5], B: [0.5, 3.5], E: [4, 2], D: [8, 3.5], C: [7.5, 0.5] };
  function sdesc(o) { var out = []; (o.rt ? ['Both are right triangles (right angles at C and F).'] : []).forEach(function (x) { out.push(x); });
    (o.sides || []).forEach(function (s) { out.push('Side ' + s[0] + ' is marked congruent to its match.'); }); (o.angs || []).forEach(function (a) { out.push('Angle ' + a[0].charAt(1) + ' is marked congruent to its match.'); }); return out.join(' '); }
  function scPair(o, ans, why) { o.alt = 'Two triangles, ABC and DEF. ' + sdesc(o); return { f: pair('ABC', 'DEF', o.rtShape || pick(SHAPES), { sides: o.sides, angs: o.angs, rt: o.rt, flip: pick(['', 'h', 'r']), alt: o.alt }), ans: ans, why: why }; }
  function vs() { return shuffle(['A', 'B', 'C']); }
  var SCASE = {
    SSS: [function () { return scPair({ sides: [['AB', 1], ['BC', 2], ['CA', 3]] }, 'SSS', 'All three pairs of sides are marked congruent: SSS.'); },
      function () { return { f: { alt: 'Triangles ABD (top) and CBD (bottom) share side BD. AB and CB have one tick. AD and CD have two ticks.', P: KITEP, s: ['BAD', 'BCD', 'BD'], tick: [['BA', 1], ['BC', 1], ['AD', 2], ['CD', 2]] }, ans: 'SSS', tri: '△ABD and △CBD', why: 'AB ≅ CB and AD ≅ CD are marked, and BD is shared (Reflexive Property of Congruence). Three pairs of sides: SSS.' }; }],
    SAS: [function () { var V = vs()[0], s = ADJ[V]; return scPair({ sides: [[s[0], 1], [s[1], 2]], angs: [[VX[V], 1]] }, 'SAS', 'Two pairs of sides and the angle between them (∠' + V + ' is where ' + s[0] + ' and ' + s[1] + ' meet): SAS.'); },
      function () { return { f: { alt: 'Triangles ABD (top) and CBD (bottom) share side BD. AB and CB have one tick. Angles ABD and CBD have one arc.', P: KITEP, s: ['BAD', 'BCD', 'BD'], tick: [['BA', 1], ['BC', 1]], ang: [['ABD', '', 1, 'b'], ['CBD', '', 1, 'b']] }, ans: 'SAS', tri: '△ABD and △CBD', why: 'AB ≅ CB, ∠ABD ≅ ∠CBD, and BD is shared. The angle at B is between AB and BD: SAS.' }; },
      function () { return { f: { alt: 'Segments AD and BC cross at E, making triangles AEB and DEC. AE and DE have one tick. BE and CE have two ticks.', P: BOWP, s: ['AED', 'BEC', 'AB', 'DC'], tick: [['AE', 1], ['ED', 1], ['BE', 2], ['EC', 2]] }, ans: 'SAS', tri: '△AEB and △DEC', why: 'AE ≅ DE and BE ≅ CE are marked. The angles at E are vertical angles, so they are congruent, and they sit between the marked sides: SAS.' }; },
      function () { return scPair({ rtShape: pick(RTS), rt: ['ACB'], sides: [['CA', 1], ['BC', 2]] }, 'SAS', 'Both legs are marked, and the right angles (all right angles are congruent) sit between the legs: SAS. It is not HL, because no hypotenuse is marked.'); }],
    ASA: [function () { var v = vs(), U = v[0], V = v[1], s = OPP[v[2]]; return scPair({ sides: [[s, 1]], angs: [[VX[U], 1], [VX[V], 2]] }, 'ASA', 'Two pairs of angles (∠' + U + ' and ∠' + V + ') and the side between them (' + s + '): ASA.'); },
      function () { return { f: { alt: 'Triangles ABD (top) and CBD (bottom) share side BD. Angles ABD and CBD have one arc. Angles ADB and CDB have two arcs.', P: KITEP, s: ['BAD', 'BCD', 'BD'], ang: [['ABD', '', 1, 'b'], ['CBD', '', 1, 'b'], ['ADB', '', 2, 'a'], ['CDB', '', 2, 'a']] }, ans: 'ASA', tri: '△ABD and △CBD', why: 'Two pairs of angles (at B and at D) are marked, and BD, the side between them, is shared: ASA.' }; },
      function () { return { f: { alt: 'Segments AD and BC cross at E. Angles BAE and CDE have one arc. AE and DE have one tick.', P: BOWP, s: ['AED', 'BEC', 'AB', 'DC'], tick: [['AE', 1], ['ED', 1]], ang: [['BAE', '', 1, 'b'], ['CDE', '', 1, 'b']] }, ans: 'ASA', tri: '△AEB and △DEC', why: '∠A ≅ ∠D and AE ≅ DE are marked, and the vertical angles at E are congruent. The side AE is between ∠A and ∠E: ASA.' }; },
      function () { var leg = pick([['CA', 'A'], ['BC', 'B']]); return scPair({ rtShape: pick(RTS), rt: ['ACB'], sides: [[leg[0], 1]], angs: [[VX[leg[1]], 1]] }, 'ASA', 'The right angles at C are congruent, ∠' + leg[1] + ' is marked, and the leg ' + leg[0] + ' is between those two angles: ASA.'); }],
    AAS: [function () { var v = vs(), U = v[0], V = v[1], s = pick([OPP[U], OPP[V]]); return scPair({ sides: [[s, 1]], angs: [[VX[U], 1], [VX[V], 2]] }, 'AAS', 'Two pairs of angles (∠' + U + ' and ∠' + V + ') and a side that is NOT between them (' + s + '): AAS.'); },
      function () { return { f: { alt: 'Segments AD and BC cross at E. Angles ABE and DCE have one arc. AE and DE have one tick.', P: BOWP, s: ['AED', 'BEC', 'AB', 'DC'], tick: [['AE', 1], ['ED', 1]], ang: [['ABE', '', 1, 'b'], ['DCE', '', 1, 'b']] }, ans: 'AAS', tri: '△AEB and △DEC', why: '∠B ≅ ∠C is marked and the vertical angles at E are congruent. AE ≅ DE is marked, but AE is not between ∠B and ∠E: AAS.' }; },
      function () { var A = pick(['A', 'B']); return scPair({ rtShape: pick(RTS), rt: ['ACB'], sides: [['AB', 1]], angs: [[VX[A], 1]] }, 'AAS', 'The right angles are congruent, ∠' + A + ' is marked, and the hypotenuse AB is not between ∠' + A + ' and the right angle: AAS.'); }],
    HL: [function () { return scPair({ rtShape: pick(RTS), rt: ['ACB'], sides: [['AB', 1], [pick(['CA', 'BC']), 2]] }, 'HL', 'Right triangles with a congruent hypotenuse (AB, across from the right angle) and a congruent leg: HL.'); }],
    NE: [function () { var V = vs()[0], s = [pick(ADJ[V]), OPP[V]]; return scPair({ sides: [[s[0], 1], [s[1], 2]], angs: [[VX[V], 1]] }, 'Not enough', 'Two sides and an angle, but ∠' + V + ' is NOT between ' + s[0] + ' and ' + s[1] + '. That is SSA, and SSA does not prove triangles congruent.'); },
      function () { return scPair({ angs: [['BAC', 1], ['ABC', 2], ['ACB', 3]] }, 'Not enough', 'Three pairs of angles and no sides: AAA. Triangles with the same angles can be different sizes, so AAA does not prove them congruent.'); },
      function () { var V = vs()[0]; return scPair({ sides: [[pick(ADJ[V]), 1]], angs: [[VX[V], 1]] }, 'Not enough', 'Only one pair of sides and one pair of angles are marked. Every shortcut needs three matching parts.'); },
      function () { return scPair({ sides: [['AB', 1], ['BC', 2]] }, 'Not enough', 'Only two pairs of sides are marked, and no angles. You need a third part: the third side (SSS) or the angle between them (SAS).'); },
      function () { return { f: { alt: 'Segments AD and BC cross at E, making triangles AEB and DEC. AE and DE have one tick. Nothing else is marked.', P: BOWP, s: ['AED', 'BEC', 'AB', 'DC'], tick: [['AE', 1], ['ED', 1]] }, ans: 'Not enough', tri: '△AEB and △DEC', why: 'AE ≅ DE is marked and the vertical angles at E are congruent. That is only two parts: one side and one angle. You need three.' }; }]
  };
  GAMES.shortcut = { title: 'Shortcut Showdown', icon: '⚖️', rounds: 10, secs: 40, group: 'warm',
    blurb: 'Two triangles with tick marks and angle arcs. SSS, SAS, ASA, AAS, HL, or not enough? Watch for SSA and AAA traps, and bet your own chips on how sure you are.',
    how: ['The board shows two triangles with marks: tick marks for congruent sides, arcs for congruent angles, boxes for right angles.', 'Pick the shortcut that proves them congruent: SSS, SAS, ASA, AAS, HL, or Not enough. SSA and AAA are traps!', '🪙 Bet 1, 2, or 3 of your own chips. Right: you win them. Wrong: you lose them. Chips are just for you, never your team.', 'Your team scores by how many of you are right.'],
    init: function (G) { G.chips = {}; },
    deck: function (n) { var keys = [], out = []; while (keys.length < n) keys = keys.concat(shuffle(['SSS', 'SAS', 'SAS', 'ASA', 'AAS', 'HL', 'NE', 'NE']));
      keys = shuffle(keys.slice(0, n)); keys.forEach(function (k) { out.push(pick(SCASE[k])()); }); return out; },
    ask: function (it) { return { text: 'Which shortcut proves ' + (it.tri || '△ABC and △DEF') + ' congruent?', ch: SC, f: it.f }; },
    pubx: function (q, G) { q.chips = G.chips; },
    right: function (it, v) { return v && v.a === SC.indexOf(it.ans) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? SC[v.a] : ''; },
    score: function (it, G, st) { var self = this, won = 0, lost = 0, me = 0;
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id]; if (!v || v.a == null) return; var b = Math.max(1, Math.min(3, +v.b || 1)), ok = self.right(it, v), c = G.chips[id] == null ? 10 : G.chips[id];
        G.chips[id] = Math.max(0, c + (ok ? b : -b)); if (ok) won++; else lost++; me = ok ? b : -b; });
      var r = std(it, G, st);
      r.note = G.solo ? '🪙 You bet ' + Math.abs(me) + ' chip' + (Math.abs(me) === 1 ? '' : 's') + ': ' + (me > 0 ? 'won ' + me : 'lost ' + (-me)) + '. Chips: ' + (G.chips.me == null ? 10 : G.chips.me) + '.' : '🪙 ' + won + ' won chips · ' + lost + ' lost chips';
      return r; },
    after: function (s, me) { var c = ((s.q || {}).chips || {})[me]; return '<p style="text-align:center">🪙 Your chips: <b>' + (c == null ? 10 : c) + '</b></p>'; },
    reveal: function (it) { return { ans: it.ans === 'Not enough' ? 'Not enough information' : it.ans + ' (' + SCF[it.ans] + ')', rule: it.why, src: src(it.ans === 'HL' || it.ans === 'SSS' ? '5.5' : it.ans === 'SAS' ? '5.3' : '5.6') }; },
    board: function (it, el, G) { var q = this.ask(it);
      el.innerHTML = '<div class="cgq">' + esc(q.text) + '</div>' + figBox(it.f, 'cgwide') + '<div class="cgch cgch3">' + SC.map(function (c, k) { return '<div data-k="' + k + '"><b>' + LET[k] + '.</b> ' + c + '</div>'; }).join('') + '</div><p class="cgbig">📱 Pick a shortcut and bet your chips on your device.</p>'; },
    showBoard: function (it, el, G) { mcShow(el, SC.indexOf(it.ans)); },
    pad: function (q, el, send, mine) { q = shallow(q); q.pre = figBox(q.f, 'cgpfig');
      mcPad(q, el, send, mine, [{ key: 'b', title: '🪙 Bet your own chips (they never count for your team)', opts: [[1, '🪙 1'], [2, '🪙🪙 2'], [3, '🪙🪙🪙 3']], def: 1 }]); } };

  // =====================================================================================================
  // 🎯 LAND THE SHAPE: which move lands the triangle on the dashed target? Translations, reflections, rotations, dilations.
  // =====================================================================================================
  function tfName(T) { var a = T.a, b = T.b;
    return { t: 'Translate by ⟨' + mn(a) + ', ' + mn(b) + '⟩', rx: 'Reflect over the x-axis', ry: 'Reflect over the y-axis', ryx: 'Reflect over the line y = x', rynx: 'Reflect over the line y = −x',
      r90: 'Rotate 90° counterclockwise about the origin', r180: 'Rotate 180° about the origin', r270: 'Rotate 270° counterclockwise about the origin', d2: 'Dilate by k = 2 from the origin', dh: 'Dilate by k = ½ from the origin' }[T.k]; }
  function tfRule(T) { var a = T.a, b = T.b, xa = a ? 'x ' + (a < 0 ? '− ' + (-a) : '+ ' + a) : 'x', yb = b ? 'y ' + (b < 0 ? '− ' + (-b) : '+ ' + b) : 'y';
    return '(x, y) → ' + { t: '(' + xa + ', ' + yb + ')', rx: '(x, −y)', ry: '(−x, y)', ryx: '(y, x)', rynx: '(−y, −x)', r90: '(−y, x)', r180: '(−x, −y)', r270: '(y, −x)', d2: '(2x, 2y)', dh: '(½x, ½y)' }[T.k]; }
  function tfApply(T, p) { var x = p[0], y = p[1];
    switch (T.k) { case 't': return [x + T.a, y + T.b]; case 'rx': return [x, -y]; case 'ry': return [-x, y]; case 'ryx': return [y, x]; case 'rynx': return [-y, -x];
      case 'r90': return [-y, x]; case 'r180': return [-x, -y]; case 'r270': return [y, -x]; case 'd2': return [2 * x, 2 * y]; case 'dh': return [x / 2, y / 2]; } return p; }
  function tfKey(T) { return T.k + (T.k === 't' ? T.a + ',' + T.b : ''); }
  function ptsKey(ps) { return ps.map(function (p) { return (p[0] + 0) + ',' + (p[1] + 0); }).sort().join(';'); }      // + 0 turns −0 into 0
  var NEAR = { r90: ['r270', 'ryx', 'ry', 'r180'], r270: ['r90', 'rynx', 'rx', 'r180'], r180: ['r90', 'rx', 'ry', 'r270'], rx: ['ry', 'r180', 'ryx'], ry: ['rx', 'r180', 'rynx'], ryx: ['r90', 'r270', 'rynx', 'ry'], rynx: ['ryx', 'r270', 'r180', 'rx'], d2: ['dh', 'r180', 't'], dh: ['d2', 'r180', 't'], t: ['t', 't', 't', 'rx', 'ry'] };
  function area2(P) { return Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])); }
  function landItem() {
    for (var tries = 0; tries < 400; tries++) {
      var k = pick(['t', 't', 'rx', 'ry', 'ryx', 'rynx', 'r90', 'r90', 'r180', 'r270', 'd2', 'dh']), T = { k: k };
      if (k === 't') { T.a = rint(-6, 6); T.b = rint(-6, 6); if (!T.a || !T.b || Math.abs(T.a) === Math.abs(T.b)) continue; }
      var lim = k === 'd2' ? 3 : k === 'dh' ? 6 : 5, P = [];
      for (var i = 0; i < 3; i++) { var x = rint(-lim, lim), y = rint(-lim, lim); if (k === 'dh') { x = 2 * Math.round(x / 2); y = 2 * Math.round(y / 2); } P.push([x, y]); }
      if (area2(P) < (k === 'd2' ? 3 : 6) || area2(P) > 30) continue;
      var I = P.map(function (p) { return tfApply(T, p); });
      if (I.concat(P).some(function (p) { return Math.abs(p[0]) > 7 || Math.abs(p[1]) > 7; })) continue;
      var tk = ptsKey(I); if (tk === ptsKey(P)) continue;
      if (I.some(function (q) { return P.some(function (p) { return p[0] === q[0] && p[1] === q[1]; }); })) continue;      // no shared corners (their labels would sit on top of each other)
      // overlapping too much makes it hard to read: keep the centers apart
      var cP = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3], cI = [(I[0][0] + I[1][0] + I[2][0]) / 3, (I[0][1] + I[1][1] + I[2][1]) / 3];
      if (Math.abs(cP[0] - cI[0]) + Math.abs(cP[1] - cI[1]) < 2.5) continue;
      var ch = [T], seen = {}; seen[tfKey(T)] = 1;
      var cand = NEAR[k].map(function (kk) { if (kk !== 't') return { k: kk }; if (k !== 't') return { k: 't', a: pick([-1, 1]) * rint(2, 5), b: pick([-1, 1]) * rint(2, 5) };
        return pick([{ k: 't', a: T.b, b: T.a }, { k: 't', a: -T.a, b: T.b }, { k: 't', a: T.a, b: -T.b }, { k: 't', a: -T.a, b: -T.b }]); });
      cand = cand.concat(shuffle(['rx', 'ry', 'ryx', 'rynx', 'r90', 'r180', 'r270', 'd2', 'dh'].map(function (kk) { return { k: kk }; })));
      cand.forEach(function (c) { if (ch.length >= 4 || seen[tfKey(c)]) return; if (ptsKey(P.map(function (p) { return tfApply(c, p); })) === tk) return; seen[tfKey(c)] = 1; ch.push(c); });
      if (ch.length < 4) continue;
      return { T: T, P: P, I: I, ch: ch, o: shuffle([0, 1, 2, 3]), mode: Math.random() < 0.5 ? 'n' : 'r' };
    }
    return { T: { k: 'r180' }, P: [[1, 1], [4, 1], [2, 4]], I: [[-1, -1], [-4, -1], [-2, -4]], ch: [{ k: 'r180' }, { k: 'rx' }, { k: 'ry' }, { k: 'r90' }], o: [0, 1, 2, 3], mode: 'n' };
  }
  function landFig(it, done) { var P = { A: it.P[0], B: it.P[1], C: it.P[2], D: it.I[0], E: it.I[1], F: it.I[2] };
    var f = { alt: 'A coordinate grid. Triangle ABC at ' + it.P.map(pt).join(', ') + '. The dashed target, triangle A′B′C′, at ' + it.I.map(pt).join(', ') + '.', grid: [-8, 8, -8, 8], step: 2, P: P, L: { D: 'A′', E: 'B′', F: 'C′' },
      poly: [['ABC', 'a', 0.3], done ? ['DEF', 'f', 0.35] : ['DEF', 'b', 0.06, 'dash']] };
    if (done) f.s = [['AD', 'fdash'], ['BE', 'fdash'], ['CF', 'fdash']];
    return f; }
  function landLabel(it, T) { return it.mode === 'n' ? tfName(T) : tfRule(T); }
  GAMES.land = { title: 'Land the Shape', icon: '🎯', rounds: 8, secs: 45, roundsOpts: [6, 8, 10], group: 'big',
    blurb: 'A triangle and a dashed target on the grid. Pick the move that lands it exactly: a translation, a reflection, a rotation about the origin, or a dilation. Then watch it land.',
    how: ['The board shows triangle ABC and a dashed target, A′B′C′, on a coordinate grid.', 'Pick the ONE move that lands every point on its match: A on A′, B on B′, C on C′. Some rounds show names, some show rules like (x, y) → (−y, x).', 'Tip: test one point. Put A’s numbers into the rule and see if you get A′.', 'Your team scores by how many of you land it. The reveal shows what the class picked.'],
    deck: function (n) { var out = []; for (var k = 0; k < n; k++) out.push(landItem()); return out; },
    ask: function (it) { return { text: it.mode === 'n' ? 'Which move lands △ABC on the dashed △A′B′C′?' : 'Which rule lands △ABC on the dashed △A′B′C′?', ch: it.o.map(function (j) { return landLabel(it, it.ch[j]); }), f: landFig(it) }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? LET[v.a] : ''; },
    score: function (it, G, st) { return std(it, G, st); },
    reveal: function (it) { var T = it.T, A = it.P[0], A2 = it.I[0];
      return { ans: tfName(T) + ': ' + tfRule(T), rule: 'Check one point: A' + pt(A) + ' → ' + pt(A2) + ', which is A′. ' + (T.k === 't' ? 'Every point moves ' + Math.abs(T.a) + (T.a > 0 ? ' right' : ' left') + ' and ' + Math.abs(T.b) + (T.b > 0 ? ' up.' : ' down.') : T.k.charAt(0) === 'd' ? 'Every coordinate is multiplied by the scale factor, so the triangle ' + (T.k === 'd2' ? 'doubles in size.' : 'shrinks to half size.') : T.k.charAt(0) === 'r' && (T.k === 'rx' || T.k === 'ry' || T.k === 'ryx' || T.k === 'rynx') ? 'A reflection flips the triangle over the line, like a mirror.' : 'A rotation turns the triangle about the origin; counterclockwise is the opposite way from a clock.'), src: src(T.k === 't' ? '4.1' : T.k.charAt(0) === 'd' ? '4.5' : /^r(x|y|yx|ynx)$/.test(T.k) ? '4.2' : '4.3') }; },
    board: function (it, el, G) { var q = this.ask(it), show = G.phase === 'show', tally = {};
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id]; if (v && v.a != null) tally[v.a] = (tally[v.a] || 0) + 1; });
      var tot = 0; Object.keys(tally).forEach(function (k) { tot += tally[k]; });
      el.innerHTML = '<div class="cgtwo"><div>' + figBox(show ? landFig(it, true) : q.f) + '</div><div><div class="cgq">' + q.text + '</div><div class="cgch cgch1">' + q.ch.map(function (c, k) {
        return '<div data-k="' + k + '"><b>' + LET[k] + '.</b> ' + esc(c) + (show && tally[k] ? '<div class="cgtal"><i style="width:' + Math.round(100 * tally[k] / Math.max(1, tot)) + '%"></i><span>' + (G.solo ? 'your pick' : tally[k] + ' picked') + '</span></div>' : '') + '</div>'; }).join('') + '</div></div></div><p class="cgbig">📱 Pick the move on your device.</p>'; },
    showBoard: function (it, el, G) { mcShow(el, it.o.indexOf(0)); },
    pad: function (q, el, send, mine) { q = shallow(q); q.pre = figBox(q.f, 'cgpfig'); mcPad(q, el, send, mine); } };

  // =====================================================================================================
  // 🩺 PROOF DOCTOR: a two-column proof with one wrong reason (or none). Tap the line, then pick the fix.
  // =====================================================================================================
  var RN = { given: 'Given', addeq: 'Addition Property of Equality', subeq: 'Subtraction Property of Equality', muleq: 'Multiplication Property of Equality', diveq: 'Division Property of Equality', dist: 'Distributive Property', subst: 'Substitution Property',
    refleq: 'Reflexive Property of Equality', symeq: 'Symmetric Property of Equality', transeq: 'Transitive Property of Equality', reflcong: 'Reflexive Property of Congruence', symcong: 'Symmetric Property of Congruence', transcong: 'Transitive Property of Congruence',
    defmid: 'Definition of midpoint', defsegbis: 'Definition of segment bisector', defangbis: 'Definition of angle bisector', defcongseg: 'Definition of congruent segments', defcongang: 'Definition of congruent angles', defright: 'Definition of right angle', defperp: 'Definition of perpendicular lines',
    defcomp: 'Definition of complementary angles', defsupp: 'Definition of supplementary angles', deflin: 'Definition of linear pair', defvert: 'Definition of vertical angles', defiso: 'Definition of isosceles triangle',
    segadd: 'Segment Addition Postulate', angadd: 'Angle Addition Postulate', linpair: 'Linear Pair Postulate', vert: 'Vertical Angles Congruence Theorem', rtcong: 'Right Angles Congruence Theorem',
    corr: 'Corresponding Angles Theorem', altint: 'Alternate Interior Angles Theorem', altext: 'Alternate Exterior Angles Theorem', consec: 'Consecutive Interior Angles Theorem', corrc: 'Corresponding Angles Converse', altintc: 'Alternate Interior Angles Converse', consecc: 'Consecutive Interior Angles Converse', transpar: 'Transitive Property of Parallel Lines',
    trisum: 'Triangle Sum Theorem', extang: 'Exterior Angle Theorem', third: 'Third Angles Theorem', sas: 'SAS Congruence Theorem', sss: 'SSS Congruence Theorem', asa: 'ASA Congruence Theorem', aas: 'AAS Congruence Theorem', hl: 'HL Congruence Theorem', cpctc: 'CPCTC', base: 'Base Angles Theorem', basec: 'Converse of the Base Angles Theorem' };
  var TVN = TV({ th: 60, lean: 1, a: { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8' } });
  var TVNP = TV({ th: 60, lean: 1, par: false, a: { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8' } });
  var TV70 = TV({ th: 70, lean: 1, a: { 3: '70°', 5: '5' } });
  var ISOF = { A: [3, 4.2], B: [0, 0], C: [6, 0], D: [3, 0] }, I50 = { A: [3, r2(3 * Math.tan(50 * RAD))], B: [0, 0], C: [6, 0] }, EXT = triPts(75, 65, 5);
  // each bug: [line, wrong reason, [three other fixes; the line's real reason is the right fix], why]. Every other fix is really wrong for that line.
  var PROOFS = [
    { L: '2.6', given: '∠1 and ∠3 are vertical angles, and m∠1 = 40°', prove: 'm∠3 = 40°',
      f: { alt: 'Two lines cross. Angle 1 (upper left) and angle 3 (lower right) are across from each other.', P: { _a: [-4.5, 0], _b: [4.5, 0], _c: polar(4.2, 140), _d: polar(4.2, 320), _o: [0, 0] }, l: ['_a_b', '_c_d'], ang: [['_a_o_c', '1'], ['_b_o_d', '3']] },
      rows: [['∠1 and ∠3 are vertical angles; m∠1 = 40°', 'given'], ['∠1 ≅ ∠3', 'vert'], ['m∠1 = m∠3', 'defcongang'], ['m∠3 = 40°', 'subst']],
      bugs: [[1, 'linpair', ['defsupp', 'corr', 'reflcong'], '∠1 and ∠3 are across from each other where two lines cross, so the Vertical Angles Congruence Theorem makes them congruent. The Linear Pair Postulate is for two angles side by side.'],
        [2, 'defsupp', ['defcomp', 'angadd', 'segadd'], 'Congruent angles have equal measures: that is the Definition of congruent angles. Nothing here adds up to 180°.'],
        [3, 'refleq', ['addeq', 'defmid', 'reflcong'], 'Step 4 puts 40° in place of m∠1 in step 3. That is the Substitution Property. The Reflexive Property only says something equals itself.']],
      ok: 'Vertical angles are congruent, congruent angles have equal measures, and then 40° is substituted in.' },
    { L: '2.6', given: '∠1 and ∠2 form a linear pair, and m∠1 = 115°', prove: 'm∠2 = 65°',
      f: { alt: 'A straight line with a ray from point O. Angle 1 is on the left and angle 2 is on the right.', P: { _a: [-4, 0], _o: [0, 0], _c: [4, 0], _d: polar(4, 65) }, l: ['_a_c'], r: ['_o_d'], ang: [['_d_o_a', '1'], ['_c_o_d', '2']] },
      rows: [['∠1 and ∠2 form a linear pair; m∠1 = 115°', 'given'], ['∠1 and ∠2 are supplementary', 'linpair'], ['m∠1 + m∠2 = 180°', 'defsupp'], ['115° + m∠2 = 180°', 'subst'], ['m∠2 = 65°', 'subeq']],
      bugs: [[1, 'vert', ['defcomp', 'corr', 'rtcong'], 'Two angles side by side on a line form a linear pair, and the Linear Pair Postulate says they are supplementary. Vertical angles are across from each other.'],
        [2, 'defcomp', ['defright', 'vert', 'defmid'], 'Supplementary angles add to 180°: that is the Definition of supplementary angles. Complementary angles add to 90°.'],
        [4, 'addeq', ['diveq', 'muleq', 'dist'], '115° was taken away from both sides, so it is the Subtraction Property of Equality: 180° − 115° = 65°.']],
      ok: 'A linear pair is supplementary, supplementary angles add to 180°, then substitute and subtract 115°.' },
    { L: '2.4', given: '2(x − 3) = 14', prove: 'x = 10',
      rows: [['2(x − 3) = 14', 'given'], ['2x − 6 = 14', 'dist'], ['2x = 20', 'addeq'], ['x = 10', 'diveq']],
      bugs: [[1, 'muleq', ['addeq', 'symeq', 'diveq'], 'The 2 was multiplied into the parentheses (2 · x − 2 · 3). That is the Distributive Property. Nothing was done to both sides.'],
        [2, 'subeq', ['dist', 'diveq', 'refleq'], 'To undo − 6, you ADD 6 to both sides: 14 + 6 = 20. That is the Addition Property of Equality.'],
        [3, 'subeq', ['addeq', 'dist', 'symeq'], 'Both sides were divided by 2: 20 ÷ 2 = 10. That is the Division Property of Equality.']],
      ok: 'Distribute, add 6 to both sides, then divide both sides by 2.' },
    { L: '2.5', given: '<i>AB</i> = <i>CD</i> (A, B, C, and D are on a line, in that order)', prove: '<i>AC</i> = <i>BD</i>',
      f: { alt: 'Points A, B, C, and D on a line, in that order. AB and CD each have one tick mark.', P: { A: [0, 0], B: [2.5, 0], C: [5.5, 0], D: [8, 0] }, s: ['AD'], tick: [['AB', 1], ['CD', 1]] },
      rows: [['<i>AB</i> = <i>CD</i>', 'given'], ['<i>BC</i> = <i>BC</i>', 'refleq'], ['<i>AB</i> + <i>BC</i> = <i>CD</i> + <i>BC</i>', 'addeq'], ['<i>AB</i> + <i>BC</i> = <i>AC</i>; <i>BC</i> + <i>CD</i> = <i>BD</i>', 'segadd'], ['<i>AC</i> = <i>BD</i>', 'subst']],
      bugs: [[1, 'symeq', ['transeq', 'defmid', 'segadd'], 'Anything equals itself: BC = BC is the Reflexive Property of Equality. The Symmetric Property flips an equation, like AB = CD to CD = AB.'],
        [2, 'subeq', ['dist', 'diveq', 'defcongseg'], 'BC was added to both sides of step 1, so it is the Addition Property of Equality.'],
        [3, 'angadd', ['defmid', 'defsegbis', 'refleq'], 'Two pieces of a segment add up to the whole segment: the Segment Addition Postulate. The Angle Addition Postulate is for angles.']],
      ok: 'BC equals itself, add it to both sides, use Segment Addition, then substitute.' },
    { L: '2.5', given: 'm∠1 = m∠3', prove: 'm∠AEC = m∠BED',
      f: { alt: 'Four rays from point E: EA, EB, EC, and ED. Angle 1 is AEB, angle 2 is BEC, and angle 3 is CED.', P: { E: [0, 0], A: [4.23, 1.54], B: [2.58, 3.69], C: [-1.16, 4.35], D: [-3.45, 2.89] }, r: ['EA', 'EB', 'EC', 'ED'], ang: [['AEB', '1', 2, 'b'], ['BEC', '2'], ['CED', '3', 2, 'b']] },
      rows: [['m∠1 = m∠3', 'given'], ['m∠2 = m∠2', 'refleq'], ['m∠1 + m∠2 = m∠3 + m∠2', 'addeq'], ['m∠1 + m∠2 = m∠AEC; m∠3 + m∠2 = m∠BED', 'angadd'], ['m∠AEC = m∠BED', 'subst']],
      bugs: [[1, 'vert', ['symeq', 'defangbis', 'angadd'], 'Anything equals itself, so m∠2 = m∠2 is the Reflexive Property of Equality. ∠2 is not a vertical angle with anything here.'],
        [2, 'muleq', ['dist', 'subeq', 'transeq'], 'm∠2 was added to both sides of step 1: the Addition Property of Equality.'],
        [3, 'segadd', ['defangbis', 'linpair', 'vert'], 'Two angles side by side add up to the bigger angle: the Angle Addition Postulate. The Segment Addition Postulate is for segments.']],
      ok: 'm∠2 equals itself, add it to both sides, use Angle Addition, then substitute.' },
    { L: '3.3', given: 'm ∥ n', prove: '∠1 ≅ ∠8', f: TVN,
      rows: [['m ∥ n', 'given'], ['∠1 ≅ ∠5', 'corr'], ['∠5 ≅ ∠8', 'vert'], ['∠1 ≅ ∠8', 'transcong']],
      bugs: [[1, 'altint', ['corrc', 'consec', 'vert'], '∠1 and ∠5 sit in the same corner at each crossing: corresponding angles. The lines are parallel, so the Corresponding Angles Theorem makes them congruent. (The converse is for proving lines parallel.)'],
        [2, 'linpair', ['corr', 'defsupp', 'altint'], '∠5 and ∠8 are across from each other at the bottom crossing: vertical angles. A linear pair is side by side, and those add to 180°.'],
        [3, 'reflcong', ['symcong', 'vert', 'deflin'], '∠1 ≅ ∠5 and ∠5 ≅ ∠8 link together to give ∠1 ≅ ∠8. That chain is the Transitive Property of Congruence.']],
      ok: 'Corresponding angles, then vertical angles, then the Transitive Property links them.' },
    { L: '3.3', given: '∠2 ≅ ∠7', prove: 'm ∥ n', f: TVNP,
      rows: [['∠2 ≅ ∠7', 'given'], ['∠3 ≅ ∠2', 'vert'], ['∠3 ≅ ∠7', 'transcong'], ['m ∥ n', 'corrc']],
      bugs: [[3, 'corr', ['altintc', 'consecc', 'transpar'], 'We are proving the lines are parallel, so we need a converse. ∠3 and ∠7 are corresponding angles: the Corresponding Angles Converse. The theorem starts with parallel lines.'],
        [1, 'altext', ['linpair', 'corr', 'altintc'], '∠3 and ∠2 are across from each other at the top crossing: vertical angles. The Alternate Exterior Angles Theorem needs parallel lines, and we do not know that yet.'],
        [2, 'reflcong', ['symcong', 'defvert', 'corrc'], '∠3 ≅ ∠2 and ∠2 ≅ ∠7 link together to give ∠3 ≅ ∠7: the Transitive Property of Congruence.']],
      ok: 'Vertical angles, the Transitive Property, then the Corresponding Angles Converse.' },
    { L: '3.3', given: 'm ∥ n and m∠3 = 70°', prove: 'm∠5 = 110°', f: TV70,
      rows: [['m ∥ n; m∠3 = 70°', 'given'], ['∠3 and ∠5 are supplementary', 'consec'], ['m∠3 + m∠5 = 180°', 'defsupp'], ['70° + m∠5 = 180°', 'subst'], ['m∠5 = 110°', 'subeq']],
      bugs: [[1, 'altint', ['consecc', 'corr', 'vert'], '∠3 and ∠5 are between the lines on the same side of t: consecutive interior angles. With parallel lines, the Consecutive Interior Angles Theorem says they are supplementary.'],
        [2, 'defcongang', ['defcomp', 'defright', 'angadd'], 'Supplementary angles add to 180°: the Definition of supplementary angles.'],
        [4, 'diveq', ['addeq', 'muleq', 'dist'], '70° was taken away from both sides: 180° − 70° = 110°. That is the Subtraction Property of Equality.']],
      ok: 'Consecutive interior angles are supplementary, so they add to 180°; substitute, then subtract 70°.' },
    { L: '5.7', given: ov('AB') + ' ≅ ' + ov('CB') + ' and ∠ABD ≅ ∠CBD', prove: ov('AD') + ' ≅ ' + ov('CD'),
      f: { alt: 'Triangles ABD (top) and CBD (bottom) share side BD. AB and CB have one tick. Angles ABD and CBD have one arc.', P: KITEP, s: ['BAD', 'BCD', 'BD'], tick: [['BA', 1], ['BC', 1]], ang: [['ABD', '', 1, 'b'], ['CBD', '', 1, 'b']] },
      rows: [[ov('AB') + ' ≅ ' + ov('CB') + '; ∠ABD ≅ ∠CBD', 'given'], [ov('BD') + ' ≅ ' + ov('BD'), 'reflcong'], ['△ABD ≅ △CBD', 'sas'], [ov('AD') + ' ≅ ' + ov('CD'), 'cpctc']],
      bugs: [[1, 'symcong', ['transcong', 'defmid', 'vert'], 'BD is a side of both triangles, and anything is congruent to itself: the Reflexive Property of Congruence.'],
        [2, 'sss', ['asa', 'hl', 'aas'], 'Two pairs of sides (AB and CB, BD and BD) and the angle between them (∠ABD and ∠CBD): SAS. SSS needs three pairs of sides, and AD ≅ CD has not been shown yet.'],
        [3, 'reflcong', ['sas', 'defmid', 'base'], 'Once the triangles are congruent, their matching parts are congruent: CPCTC.']],
      ok: 'The shared side is congruent to itself, SAS proves the triangles congruent, and CPCTC gives the matching sides.' },
    { L: '5.7', given: 'E is the midpoint of ' + ov('AD') + ' and of ' + ov('BC'), prove: ov('AB') + ' ≅ ' + ov('DC'),
      f: { alt: 'Segments AD and BC cross at E, making triangles AEB and DEC.', P: BOWP, s: ['AED', 'BEC', 'AB', 'DC'] },
      rows: [['E is the midpoint of ' + ov('AD') + ' and of ' + ov('BC'), 'given'], [ov('AE') + ' ≅ ' + ov('DE') + '; ' + ov('BE') + ' ≅ ' + ov('CE'), 'defmid'], ['∠AEB ≅ ∠DEC', 'vert'], ['△AEB ≅ △DEC', 'sas'], [ov('AB') + ' ≅ ' + ov('DC'), 'cpctc']],
      bugs: [[1, 'defangbis', ['defperp', 'reflcong', 'defright'], 'A midpoint cuts a segment into two congruent pieces: the Definition of midpoint. Nothing here bisects an angle.'],
        [2, 'reflcong', ['linpair', 'corr', 'defmid'], '∠AEB and ∠DEC are across from each other where AD and BC cross: vertical angles, so the Vertical Angles Congruence Theorem.'],
        [3, 'asa', ['sss', 'aas', 'hl'], 'Two pairs of sides (AE and DE, BE and CE) and the angle between them (the vertical angles at E): SAS. ASA needs two pairs of angles.'],
        [4, 'defmid', ['sas', 'vert', 'reflcong'], 'AB and DC are matching parts of the congruent triangles: CPCTC. E is not on AB or DC.']],
      ok: 'The midpoint gives two pairs of sides, vertical angles give the angle, SAS, then CPCTC.' },
    { L: '5.7', given: ov('AB') + ' ≅ ' + ov('AC') + ', and D is the midpoint of ' + ov('BC'), prove: '∠BAD ≅ ∠CAD',
      f: { alt: 'Triangle ABC with segment AD from A to D, the middle of BC. AB and AC have one tick. BD and DC have two ticks.', P: ISOF, s: ['ABCA', 'AD'], tick: [['AB', 1], ['AC', 1], ['BD', 2], ['DC', 2]] },
      rows: [[ov('AB') + ' ≅ ' + ov('AC') + '; D is the midpoint of ' + ov('BC'), 'given'], [ov('BD') + ' ≅ ' + ov('CD'), 'defmid'], [ov('AD') + ' ≅ ' + ov('AD'), 'reflcong'], ['△ABD ≅ △ACD', 'sss'], ['∠BAD ≅ ∠CAD', 'cpctc']],
      bugs: [[1, 'defiso', ['base', 'defangbis', 'reflcong'], 'D is the midpoint of BC, so BD ≅ CD by the Definition of midpoint. The Definition of isosceles triangle is about the legs, AB and AC.'],
        [3, 'sas', ['hl', 'asa', 'aas'], 'Three pairs of congruent sides (AB and AC, BD and CD, AD and AD), and no angles have been shown: SSS.'],
        [4, 'reflcong', ['sss', 'vert', 'defmid'], 'The triangles are congruent, so their matching angles are congruent: CPCTC.']],
      ok: 'The midpoint and the shared side give three pairs of sides, SSS, then CPCTC.' },
    { L: '5.4', given: ov('AB') + ' ≅ ' + ov('AC') + ' and m∠B = 50°', prove: 'm∠A = 80°',
      f: { alt: 'Isosceles triangle ABC with AB and AC marked congruent. Angle B is 50 degrees.', P: I50, s: ['ABCA'], tick: [['AB', 1], ['AC', 1]], ang: [['ABC', '50°']] },
      rows: [[ov('AB') + ' ≅ ' + ov('AC') + '; m∠B = 50°', 'given'], ['∠B ≅ ∠C', 'base'], ['m∠B = m∠C', 'defcongang'], ['m∠A + m∠B + m∠C = 180°', 'trisum'], ['m∠A + 50° + 50° = 180°', 'subst'], ['m∠A = 80°', 'subeq']],
      bugs: [[1, 'basec', ['defiso', 'third', 'vert'], 'Sides AB and AC are congruent, so the angles across from them are congruent: the Base Angles Theorem. The converse goes the other way, from angles to sides.'],
        [3, 'extang', ['linpair', 'defsupp', 'angadd'], 'The three angles inside a triangle add to 180°: the Triangle Sum Theorem.'],
        [5, 'diveq', ['addeq', 'dist', 'muleq'], '100° was taken away from both sides: 180° − 100° = 80°. That is the Subtraction Property of Equality.']],
      ok: 'The base angles are congruent, the three angles add to 180°, then substitute and subtract.' },
    { L: '5.1', given: '∠1 is an exterior angle of △ABC, m∠A = 40°, and m∠B = 75°', prove: 'm∠1 = 115°',
      f: { alt: 'Triangle ABC with side BC extended past C to D. Angle A is 40 degrees, angle B is 75 degrees, and angle 1 is the exterior angle ACD.', P: { B: EXT[0], C: EXT[1], A: EXT[2], D: [7.5, 0] }, s: ['BCD', 'CA', 'AB'], ang: [['BAC', '40°'], ['ABC', '75°'], ['ACD', '1']] },
      rows: [['m∠A = 40°; m∠B = 75°', 'given'], ['m∠1 = m∠A + m∠B', 'extang'], ['m∠1 = 115°', 'subst']],
      bugs: [[1, 'trisum', ['linpair', 'third', 'angadd'], 'An exterior angle equals the two far-away (remote) interior angles added together: the Exterior Angle Theorem. The Triangle Sum Theorem is about the three inside angles adding to 180°.'],
        [2, 'addeq', ['refleq', 'defsupp', 'defright'], '40° and 75° were put in place of m∠A and m∠B: the Substitution Property. (The Addition Property means adding the same thing to both sides.)']],
      ok: 'The Exterior Angle Theorem, then substitute 40° and 75°.' },
    { L: '5.5', given: ov('AD') + ' ⊥ ' + ov('BC') + ' and ' + ov('AB') + ' ≅ ' + ov('AC'), prove: ov('BD') + ' ≅ ' + ov('CD'),
      f: { alt: 'Triangle ABC with AB and AC marked congruent. Segment AD goes from A straight down to D on BC, with right angles at D.', P: ISOF, s: ['BDC', 'BA', 'AC', 'AD'], tick: [['AB', 1], ['AC', 1]], rt: ['ADB', 'ADC'] },
      rows: [[ov('AD') + ' ⊥ ' + ov('BC') + '; ' + ov('AB') + ' ≅ ' + ov('AC'), 'given'], ['∠ADB and ∠ADC are right angles', 'defperp'], [ov('AD') + ' ≅ ' + ov('AD'), 'reflcong'], ['△ADB ≅ △ADC', 'hl'], [ov('BD') + ' ≅ ' + ov('CD'), 'cpctc']],
      bugs: [[1, 'defmid', ['defcomp', 'defangbis', 'reflcong'], 'Perpendicular lines meet at right angles: the Definition of perpendicular lines. Nobody said D is a midpoint.'],
        [3, 'sas', ['sss', 'asa', 'aas'], 'Both are right triangles with congruent hypotenuses (AB and AC) and a shared leg (AD): HL. SAS would need the angle between two known pairs of sides.'],
        [4, 'defmid', ['hl', 'defperp', 'reflcong'], 'BD and CD are matching parts of the congruent triangles: CPCTC. You cannot use a midpoint, because nobody said D is the midpoint.']],
      ok: 'Perpendicular lines make right angles, the shared leg, HL, then CPCTC.' }
  ];
  function pfRows(it) { var p = PROOFS[it.p], b = it.b >= 0 ? p.bugs[it.b] : null; return p.rows.map(function (r, k) { return [r[0], RN[b && b[0] === k ? b[1] : r[1]]]; }); }
  function pfFix(it) { var p = PROOFS[it.p], b = p.bugs[it.b >= 0 ? it.b : it.fb || 0]; var all = [p.rows[b[0]][1]].concat(b[2]); return it.o.map(function (j) { return RN[all[j]]; }); }
  GAMES.doctor = { title: 'Proof Doctor', icon: '🩺', rounds: 8, secs: 60, group: 'big',
    blurb: 'A two-column proof with one wrong reason, the kind real students write. Tap the line that goes wrong, then pick the right reason. Some proofs have no mistake at all.',
    how: ['The board shows a short two-column proof: statements on the left, reasons on the right.', 'Tap the line whose REASON is wrong. Then pick the right reason. Right line = half a point, right reason = the other half.', 'Some proofs are perfect. If you think so, tap ✅ No mistake.', 'Your team scores by how many of you diagnose it right.'],
    deck: function (n) { var ks = []; while (ks.length < n) ks = ks.concat(shuffle(range(PROOFS.length))); ks = ks.slice(0, n);
      var nOk = Math.max(1, Math.round(n * 0.25)), okAt = shuffle(range(n)).slice(0, nOk);
      return ks.map(function (k, i) { var fb = rint(0, PROOFS[k].bugs.length - 1); return { p: k, b: okAt.indexOf(i) >= 0 ? -1 : fb, fb: fb, o: shuffle([0, 1, 2, 3]) }; }); },
    ask: function (it) { var p = PROOFS[it.p]; return { text: 'Given: ' + p.given + '. Prove: ' + p.prove + '.', rows: pfRows(it), fix: pfFix(it), f: p.f }; },
    right: function (it, v) { var p = PROOFS[it.p], b = it.b >= 0 ? p.bugs[it.b] : null; if (!v || v.l == null) return 0; if (!b) return v.l === -1 ? 1 : 0; return v.l === b[0] ? (it.o[v.f] === 0 ? 1 : 0.5) : 0; },
    label: function (it, v) { return !v || v.l == null ? '' : v.l === -1 ? 'No mistake' : 'Line ' + (v.l + 1); },
    score: function (it, G, st) { return std(it, G, st); },
    reveal: function (it) { var p = PROOFS[it.p], b = it.b >= 0 ? p.bugs[it.b] : null;
      return { ans: b ? 'Line ' + (b[0] + 1) + ' has the wrong reason. It should be: ' + RN[p.rows[b[0]][1]] : 'No mistake: every reason is right', rule: b ? b[3] : p.ok, src: src(p.L) }; },
    board: function (it, el, G) { var q = this.ask(it);
      el.innerHTML = '<div class="small mute">🩺 Find the wrong reason</div><div class="cgtwo cgtwo2"><div><div class="cgpq"><b>Given:</b> ' + rich(PROOFS[it.p].given) + '<br><b>Prove:</b> ' + rich(PROOFS[it.p].prove) + '</div>' + figBox(q.f, 'cgsmall') + '</div><div><table class="cgproof"><thead><tr><th>Statements</th><th>Reasons</th></tr></thead><tbody>' +
        q.rows.map(function (r, k) { return '<tr data-l="' + k + '"><td><b>' + (k + 1) + '.</b> ' + rich(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div></div><p class="cgbig">📱 Tap the line with the wrong reason (or ✅ No mistake), then pick the fix.</p>'; },
    showBoard: function (it, el, G) { var p = PROOFS[it.p], b = it.b >= 0 ? p.bugs[it.b] : null;
      [].forEach.call(el.querySelectorAll('.cgproof tr[data-l]'), function (tr) { var k = +tr.getAttribute('data-l'); if (b && k === b[0]) { tr.className = 'bad'; tr.lastChild.insertAdjacentHTML('beforeend', '<div class="fixd">✔ ' + esc(RN[p.rows[k][1]]) + '</div>'); } else if (!b) tr.className = 'good'; });
      if (!b) el.insertAdjacentHTML('beforeend', '<div class="cgstamp ok">✅ No mistake!</div>'); },
    pad: function (q, el, send, mine) { var v = mine && mine.l != null ? { l: mine.l, f: mine.f } : {};
      function draw() {
        el.innerHTML = figBox(q.f, 'cgpfig') + '<p class="small">' + rich(q.text) + '</p><div class="small">1. Which line has the wrong reason?</div><div class="cgpad cgpfline">' + q.rows.map(function (r, k) { return '<button data-l="' + k + '"' + (v.l === k ? ' class="on"' : '') + '><b>' + (k + 1) + '.</b> ' + rich(r[0]) + '<span class="rs">' + esc(r[1]) + '</span></button>'; }).join('') +
          '<button data-l="-1"' + (v.l === -1 ? ' class="on"' : '') + '>✅ No mistake</button></div>' +
          (v.l != null && v.l >= 0 ? '<div class="small" style="margin-top:10px">2. The right reason for line ' + (v.l + 1) + ' is:</div><div class="cgpad">' + q.fix.map(function (F, k) { return '<button data-f="' + k + '"' + (v.f === k ? ' class="on"' : '') + '>' + esc(F) + '</button>'; }).join('') + '</div>' : '');
        [].forEach.call(el.querySelectorAll('[data-l]'), function (b) { b.onclick = function () { v.l = +b.getAttribute('data-l'); if (v.l === -1) { delete v.f; send({ l: -1 }); } else if (v.f != null) send({ l: v.l, f: v.f }); draw(); }; });
        [].forEach.call(el.querySelectorAll('[data-f]'), function (b) { b.onclick = function () { v.f = +b.getAttribute('data-f'); send({ l: v.l, f: v.f }); draw(); }; });
      }
      draw(); } };

  // =====================================================================================================
  // 🪵 STICK GAMBLE: secretly pick three sticks. They score their perimeter, but ONLY if they really make a triangle.
  // =====================================================================================================
  function isTri(a, b, c) { return a + b > c && a + c > b && b + c > a; }
  function triples(n) { var out = []; for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) for (var k = j + 1; k < n; k++) out.push([i, j, k]); return out; }
  function stickItem() {
    var want = Math.random() < 0.55;
    for (var tries = 0; tries < 4000; tries++) {
      // about half the rounds have one long stick that can never fit (a trap); in the rest the three longest JUST make a triangle. You have to check every time.
      var trap = tries < 3000 ? want : !want, big = rint(11, 16), L = trap ? shuffle(range(big - 3).map(function (x) { return x + 2; })).slice(0, 6).concat([big]) : shuffle(range(15).map(function (x) { return x + 2; })).slice(0, 7);
      L.sort(function (a, b) { return a - b; });
      var T = triples(7), ok = T.filter(function (t) { return isTri(L[t[0]], L[t[1]], L[t[2]]); }), flat = T.filter(function (t) { return L[t[0]] + L[t[1]] === L[t[2]]; }), gap = L[4] + L[5] - L[6];
      if ((trap ? gap > 0 : gap < 1 || gap > 2) || ok.length < 4 || (tries < 1500 && !flat.length)) continue;
      var best = 0; ok.forEach(function (t) { best = Math.max(best, L[t[0]] + L[t[1]] + L[t[2]]); });
      var bt = ok.filter(function (t) { return L[t[0]] + L[t[1]] + L[t[2]] === best; })[0];
      return { kind: 's', L: L, best: best, bt: bt.map(function (i) { return L[i]; }), flat: flat.length ? flat[flat.length - 1].map(function (i) { return L[i]; }) : null };
    }
    return { kind: 's', L: [2, 3, 4, 5, 7, 9, 16], best: 21, bt: [5, 7, 9], flat: [2, 3, 5] };
  }
  function hingeItem() {
    var p = rint(4, 9), q = rint(4, 9), conv = Math.random() < 0.5, a1, a2, r1, r2;
    if (conv) { do { r1 = rint(Math.abs(p - q) + 2, p + q - 2); r2 = rint(Math.abs(p - q) + 2, p + q - 2); } while (r1 === r2); a1 = Math.acos((p * p + q * q - r1 * r1) / (2 * p * q)) / RAD; a2 = Math.acos((p * p + q * q - r2 * r2) / (2 * p * q)) / RAD; }
    else { do { a1 = rint(5, 30) * 5; a2 = rint(5, 30) * 5; } while (Math.abs(a1 - a2) < 15 || a1 > 150 || a2 > 150); }
    var big = conv ? (r2 > r1 ? 1 : 0) : (a2 > a1 ? 1 : 0);
    return { kind: 'h', p: p, q: q, conv: conv ? 1 : 0, a1: r2v(a1), a2: r2v(a2), r1: r1, r2: r2, big: big };
  }
  function r2v(x) { return Math.round(x * 10) / 10; }
  function hingeFig(it) { var s = 0.55, p = it.p * s, q = it.q * s, A1 = polar(p, it.a1), A2 = polar(p, it.a2), off = q + 2.2;
    var f = { alt: 'Two triangles. In triangle ABC, AB = ' + it.p + ' and BC = ' + it.q + (it.conv ? ', and AC = ' + it.r1 : ', and angle B is ' + it.a1 + ' degrees') + '. In triangle DEF, DE = ' + it.p + ' and EF = ' + it.q + (it.conv ? ', and DF = ' + it.r2 + '.' : ', and angle E is ' + it.a2 + ' degrees.'),
      P: { B: [0, 0], C: [r2(q), 0], A: A1, E: [r2(off), 0], F: [r2(off + q), 0], D: [r2(off + A2[0]), A2[1]] }, s: ['ABCA', 'DEFD'], tick: [['AB', 1], ['DE', 1], ['BC', 2], ['EF', 2]], sl: [['AB', String(it.p)], ['BC', String(it.q)], ['DE', String(it.p)], ['EF', String(it.q)]] };
    if (it.conv) f.sl = f.sl.concat([['AC', String(it.r1)], ['DF', String(it.r2)]]); else f.ang = [['ABC', it.a1 + '°'], ['DEF', it.a2 + '°']];
    return f; }
  function hingeCh(it) { return it.conv ? ['∠B is bigger', '∠E is bigger', 'They are equal'] : [ov('AC') + ' is longer', ov('DF') + ' is longer', 'They are equal']; }
  function stickSvg(L, on, best) { var W = 520, rowH = 34, H = L.length * rowH + 8, MX = Math.max.apply(null, L), o = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Sticks of length ' + L.join(', ') + '." class="cgstk">'];
    L.forEach(function (n, k) { var y = 6 + k * rowH, w = Math.round((W - 160) * n / MX), hi = best && best.indexOf(n) >= 0;
      o.push('<rect x="56" y="' + y + '" width="' + w + '" height="22" rx="6" fill="' + (hi ? '#3ecf7a' : '#c9a46a') + '" stroke="' + (on && on[n] ? '#f5c537' : '#7a5a2e') + '" stroke-width="' + (on && on[n] ? 4 : 2) + '"/>' +
        '<text x="44" y="' + (y + 17) + '" fill="#eef0fa" font-size="18" font-weight="900" text-anchor="end">' + n + '</text>' + (on && on[n] ? '<text x="' + (62 + w) + '" y="' + (y + 17) + '" fill="#f5c537" font-size="14" font-weight="800">' + on[n] + ' picked</text>' : '')); });
    o.push('</svg>'); return o.join(''); }
  function sssFig(t, color) {      // draw a triangle from three side lengths (law of cosines), base = the longest side
    var s = t.slice().sort(function (a, b) { return a - b; }), a = s[0], b = s[1], c = s[2], x = (c * c + b * b - a * a) / (2 * c), y = Math.sqrt(Math.max(0, b * b - x * x));
    return { alt: 'A triangle with sides ' + a + ', ' + b + ', and ' + c + '.', P: { _a: [0, 0], _b: [c, 0], _c: [r2(x), r2(y)] }, poly: [['_a_b_c', color || 'f', 0.3]], sl: [['_a_b', String(c)], ['_a_c', String(b)], ['_c_b', String(a)]] }; }
  GAMES.sticks = { title: 'Stick Gamble', icon: '🪵', rounds: 6, secs: 50, roundsOpts: [4, 6, 8], group: 'big',
    blurb: 'Seven sticks on the board. Secretly pick three. They score their perimeter, but only if they really make a triangle. Bigger sticks score more, and they are riskier.',
    how: ['The board shows seven sticks with their lengths.', 'Pick any three. If they make a triangle, you score their perimeter (the three lengths added). If they do not, you score 0.', 'Triangle Inequality Theorem: any two sticks together must be LONGER than the third. If they are exactly equal, the sticks lie flat. That is not a triangle!', 'Risk is yours alone: your team scores by how close each of you gets to the best possible triangle. Some rounds are 🚪 Hinge rounds: compare two triangles instead.'],
    deck: function (n) { var out = [], hk = n >= 5 ? rint(2, n - 1) : -1; for (var k = 0; k < n; k++) out.push(k === hk ? hingeItem() : stickItem()); return out; },
    ask: function (it) { if (it.kind === 'h') return { kind: 'h', text: it.conv ? 'Hinge round: AB = DE and BC = EF. Which included angle is bigger, ∠B or ∠E?' : 'Hinge round: AB = DE and BC = EF. Which third side is longer, ' + ov('AC') + ' or ' + ov('DF') + '?', ch: hingeCh(it), f: hingeFig(it) };
      return { kind: 's', text: 'Pick three sticks that make the biggest triangle you can. Sticks: ' + it.L.join(', ') + '.', L: it.L }; },
    right: function (it, v) { if (!v) return 0; if (it.kind === 'h') return v.a === it.big ? 1 : 0;
      if (!v.s || v.s.length !== 3) return 0; var t = v.s.map(Number); if (t.some(function (x) { return it.L.indexOf(x) < 0; }) || t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) return 0;
      return isTri(t[0], t[1], t[2]) ? Math.round(100 * (t[0] + t[1] + t[2]) / it.best) / 100 : 0; },
    label: function (it, v) { if (!v) return ''; if (it.kind === 'h') return v.a != null ? strip(hingeCh(it)[v.a]) : ''; return v.s ? v.s.slice().sort(function (a, b) { return a - b; }).join(', ') : ''; },
    score: function (it, G, st) { var self = this;
      if (G.solo) { var v = G.ans.me, r = self.right(it, v); if (it.kind === 'h') return { pts: [r ? 30 : 0], note: r ? 'Right! +30' : '' };
        var per = v && v.s ? v.s.reduce(function (a, b) { return a + +b; }, 0) : 0; return { pts: [r ? per : 0], note: r ? 'Your triangle’s perimeter: ' + per + ' (the best was ' + it.best + ')' : 'Those three sticks do not make a triangle, so 0 this round.' }; }
      var made = 0, flop = 0; Object.keys(G.ans || {}).forEach(function (id) { if (it.kind === 's' && G.ans[id] && G.ans[id].s) { if (self.right(it, G.ans[id]) > 0) made++; else flop++; } });
      var r2_ = std(it, G, st); if (it.kind === 's') r2_.note = '🔺 ' + made + ' made a triangle · 🪵 ' + flop + ' fell flat'; return r2_; },
    reveal: function (it) { if (it.kind === 'h') { var ch = hingeCh(it).map(strip);
        return { ans: ch[it.big], rule: it.conv ? 'Two pairs of sides match (' + it.p + ' and ' + it.q + '). The longer third side (' + Math.max(it.r1, it.r2) + ') is across from the bigger included angle: Converse of the Hinge Theorem.' : 'Two pairs of sides match (' + it.p + ' and ' + it.q + '). The bigger included angle (' + Math.max(it.a1, it.a2) + '°) opens the longer third side: Hinge Theorem.', src: src('6.6') }; }
      var b = it.bt.slice().sort(function (x, y) { return x - y; });
      return { ans: 'Best triangle: ' + b.join(', ') + ' (perimeter ' + it.best + ')', rule: 'It works: ' + b[0] + ' + ' + b[1] + ' = ' + (b[0] + b[1]) + ', which is more than ' + b[2] + '. ' + (isTri(it.L[4], it.L[5], it.L[6]) ? 'This time the three longest sticks were safe: ' + it.L[4] + ' + ' + it.L[5] + ' = ' + (it.L[4] + it.L[5]) + ', just more than ' + it.L[6] + '.' : 'The three longest sticks (' + it.L.slice(4).join(', ') + ') fail: ' + it.L[4] + ' + ' + it.L[5] + ' = ' + (it.L[4] + it.L[5]) + ', which is ' + (it.L[4] + it.L[5] === it.L[6] ? 'only equal to ' : 'less than ') + it.L[6] + '.'), src: src('6.5') }; },
    board: function (it, el, G) {
      if (it.kind === 'h') { var q = this.ask(it); el.innerHTML = '<span class="cgdbl">🚪 Hinge round</span><div class="cgq">' + q.text + '</div>' + figBox(q.f, 'cgwide') + '<div class="cgch cgch3">' + q.ch.map(function (c, k) { return '<div data-k="' + k + '"><b>' + LET[k] + '.</b> ' + c + '</div>'; }).join('') + '</div><p class="cgbig">📱 Answer on your device.</p>'; return; }
      var show = G.phase === 'show', on = {};
      if (show) Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id]; if (v && v.s) v.s.forEach(function (n) { on[n] = (on[n] || 0) + 1; }); });
      el.innerHTML = '<div class="small mute">🪵 Triangle Inequality: any two sides together must be longer than the third</div><div class="cgq">Pick three sticks. They score their perimeter, but only if they make a triangle.</div><div class="cgsvg">' + stickSvg(it.L, show && !G.solo ? on : null, show ? it.bt : null) + '</div><p class="cgbig">📱 Pick your three sticks on your device.</p>'; },
    showBoard: function (it, el, G) {
      if (it.kind === 'h') { mcShow(el, it.big); return; }
      var cnt = {}, bad = null, bn = 0;
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id]; if (!v || !v.s) return; var t = v.s.map(Number).sort(function (a, b) { return a - b; }); if (isTri(t[0], t[1], t[2])) return; var k = t.join(','); cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] > bn) { bn = cnt[k]; bad = t; } });
      if (!bad && it.flat) bad = it.flat;
      el.insertAdjacentHTML('beforeend', '<div class="cgtwo"><div>' + figBox(sssFig(it.bt), 'cgsmall') + '<div class="cgbig" style="text-align:center">🔺 Best: ' + it.bt.slice().sort(function (a, b) { return a - b; }).join(' + ') + ' = ' + it.best + '</div></div>' +
        (bad ? '<div class="fb no"><b>' + (bn ? (G.solo ? 'Your pick ' : 'A popular pick, ') : 'A trap: ') + bad.join(', ') + (bn && !G.solo ? ',' : '') + ' does not work.</b><br>' + bad[0] + ' + ' + bad[1] + ' = ' + (bad[0] + bad[1]) + ', which is ' + (bad[0] + bad[1] === bad[2] ? 'only EQUAL to ' + bad[2] + '. The sticks would lie flat.' : 'shorter than ' + bad[2] + '. The short sticks cannot reach each other.') + '</div>' : '') + '</div>'); },
    pad: function (q, el, send, mine) {
      if (q.kind === 'h') { var qq = shallow(q); qq.pre = figBox(q.f, 'cgpfig'); mcPad(qq, el, send, mine); return; }
      var sel = mine && mine.s ? mine.s.map(Number) : [];
      function draw() { var per = sel.reduce(function (a, b) { return a + b; }, 0);
        el.innerHTML = '<p><b>Pick 3 sticks.</b> Any two must be longer than the third.</p><div class="cgsticks">' + q.L.map(function (n) { var on = sel.indexOf(n) >= 0; return '<button data-n="' + n + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + ' aria-label="Stick ' + n + '"><span class="stk" style="width:' + Math.round(78 * n / Math.max.apply(null, q.L)) + '%"></span><b>' + n + '</b></button>'; }).join('') + '</div>' +
          '<div class="cgdisp" style="font-size:22px">' + (sel.length ? sel.slice().sort(function (a, b) { return a - b; }).join(' + ') + (sel.length === 3 ? ' = ' + per : '') : '<span class="mute">no sticks picked</span>') + '</div>' +
          '<button class="cgenter" id="cgstk"' + (sel.length === 3 ? '' : ' disabled style="opacity:.5"') + '>' + (sel.length === 3 ? '🪵 Use these 3 sticks' : 'Pick ' + (3 - sel.length) + ' more') + '</button>';
        [].forEach.call(el.querySelectorAll('[data-n]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-n'), k = sel.indexOf(n); if (k >= 0) sel.splice(k, 1); else if (sel.length < 3) sel.push(n); draw(); }; });
        el.querySelector('#cgstk').onclick = function () { if (sel.length === 3) send({ s: sel.slice().sort(function (a, b) { return a - b; }) }); };
      }
      draw(); } };

  // =====================================================================================================
  // 🧗 COORDINATE CLIMB: each player climbs their own ladder (distance, midpoint, slope, parallel and perpendicular, perimeter)
  // =====================================================================================================
  var TRIPS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [8, 15, 17]];
  function sgn() { return Math.random() < 0.5 ? -1 : 1; }
  function pfx(n) { return n < 0 ? '− ' + (-n) : '+ ' + n; }
  function lineEq(mStr, b) { return 'y = ' + mStr + 'x' + (b ? ' ' + pfx(b) : ''); }
  function mStr(m) { return m === 1 ? '' : m === -1 ? '−' : mn(m); }
  function mcFill(right, wrongs) { var ch = [right]; wrongs.forEach(function (w) { if (ch.length < 4 && ch.indexOf(w) < 0) ch.push(w); }); for (var k = 1; ch.length < 4 && k < 40; k++) { var f = right.replace(/(\d+)(?!.*\d)/, function (m) { return String(+m + k); }); if (ch.indexOf(f) < 0) ch.push(f); } return ch; }
  var RUNGS = [
    function () { var x1 = rint(-8, 3), x2 = x1 + 2 * rint(2, 6), y = rint(-6, 6), m = (x1 + x2) / 2;
      return { t: 'k', L: '1.3', q: 'A' + pt([x1, y]) + ' and B' + pt([x2, y]) + '. The midpoint is M(?, ' + mn(y) + ').<br>What is the <b>x-coordinate</b> of M?', a: m, why: 'Average the x-coordinates: (' + mn(x1) + ' + ' + mn(x2) + ') ÷ 2 = ' + mn(x1 + x2) + ' ÷ 2 = ' + mn(m) + '.' }; },
    function () { var v = Math.random() < 0.5, c = rint(-6, 6), a = rint(-8, 2), b = a + rint(3, 10), P = v ? [[c, a], [c, b]] : [[a, c], [b, c]]; if (Math.random() < 0.5) P.reverse();
      return { t: 'k', L: '1.3', q: 'How far apart are A' + pt(P[0]) + ' and B' + pt(P[1]) + '?', a: b - a, why: 'They are on the same ' + (v ? 'vertical' : 'horizontal') + ' line, so subtract the ' + (v ? 'y' : 'x') + '-coordinates: ' + mn(b) + ' − ' + (a < 0 ? '(' + mn(a) + ')' : a) + ' = ' + (b - a) + '.' }; },
    function () { var m = pick([-4, -3, -2, -1, 1, 2, 3, 4]), run = rint(1, 4), x1 = rint(-5, 3), y1 = rint(-6, 4), P = [[x1, y1], [x1 + run, y1 + m * run]]; if (Math.random() < 0.5) P.reverse();
      return { t: 'k', L: '3.5', q: 'What is the <b>slope</b> of the line through ' + pt(P[0]) + ' and ' + pt(P[1]) + '?', a: m, why: 'Slope = rise ÷ run = (' + mn(P[1][1]) + ' − ' + (P[0][1] < 0 ? '(' + mn(P[0][1]) + ')' : P[0][1]) + ') ÷ (' + mn(P[1][0]) + ' − ' + (P[0][0] < 0 ? '(' + mn(P[0][0]) + ')' : P[0][0]) + ') = ' + mn(P[1][1] - P[0][1]) + ' ÷ ' + mn(P[1][0] - P[0][0]) + ' = ' + mn(m) + '.' }; },
    function () { var x1 = rint(-7, 5), y1 = rint(-7, 5), x2 = x1 + 2 * rint(1, 5) * sgn(), y2 = y1 + 2 * rint(1, 5) * sgn(), M = [(x1 + x2) / 2, (y1 + y2) / 2];
      return { t: 'm', L: '1.3', q: 'What is the <b>midpoint</b> of A' + pt([x1, y1]) + ' and B' + pt([x2, y2]) + '?', ch: mcFill(pt(M), [pt([(x2 - x1) / 2, (y2 - y1) / 2]), pt([x1 + x2, y1 + y2]), pt([M[1], M[0]])]), why: 'Average each coordinate: x = (' + mn(x1) + ' + ' + mn(x2) + ') ÷ 2 = ' + mn(M[0]) + ', y = (' + mn(y1) + ' + ' + mn(y2) + ') ÷ 2 = ' + mn(M[1]) + '.' }; },
    function () { var T = pick(TRIPS), dx = T[0] * sgn(), dy = T[1] * sgn(), x1 = rint(-4, 4) - (dx > 0 ? 4 : -4), y1 = rint(-4, 4) - (dy > 0 ? 4 : -4), B = [x1 + dx, y1 + dy];
      return { t: 'k', L: '1.3', q: 'What is the <b>distance</b> from A' + pt([x1, y1]) + ' to B' + pt(B) + '?', a: T[2], why: 'd = √((change in x)² + (change in y)²) = √(' + T[0] + '² + ' + T[1] + '²) = √(' + T[0] * T[0] + ' + ' + T[1] * T[1] + ') = √' + T[2] * T[2] + ' = ' + T[2] + '.' }; },
    function () { var run, rise; do { run = rint(2, 5); rise = rint(1, 7) * sgn(); } while (gcd(rise, run) !== 1 || Math.abs(rise) === run); var x1 = rint(-6, 2), y1 = rint(-5, 3), P = [[x1, y1], [x1 + run, y1 + rise]]; if (Math.random() < 0.5) P.reverse();
      return { t: 'm', L: '3.5', q: 'What is the <b>slope</b> of the line through ' + pt(P[0]) + ' and ' + pt(P[1]) + '?', ch: mcFill(frac(rise, run), [frac(run, rise), frac(-rise, run), frac(-run, rise)]), why: 'Rise ÷ run: (' + mn(P[1][1]) + ' − ' + (P[0][1] < 0 ? '(' + mn(P[0][1]) + ')' : P[0][1]) + ') ÷ (' + mn(P[1][0]) + ' − ' + (P[0][0] < 0 ? '(' + mn(P[0][0]) + ')' : P[0][0]) + ') = ' + frac(P[1][1] - P[0][1], P[1][0] - P[0][0]) + '. The y change goes on top.' }; },
    function () { var p, q; do { p = rint(1, 6) * sgn(); q = rint(1, 6); } while (gcd(p, q) !== 1 || Math.abs(p) === q); var perp = Math.random() < 0.65;
      return { t: 'm', L: '3.6', q: 'A line has slope <b>' + frac(p, q) + '</b>. What is the slope of a line ' + (perp ? '<b>perpendicular</b>' : '<b>parallel</b>') + ' to it?', ch: perp ? mcFill(frac(-q, p), [frac(q, p), frac(p, q), frac(-p, q)]) : mcFill(frac(p, q), [frac(-q, p), frac(q, p), frac(-p, q)]),
        why: perp ? 'Perpendicular slopes are opposite reciprocals: flip ' + frac(p, q) + ' and change the sign to get ' + frac(-q, p) + '. (They multiply to −1.)' : 'Parallel lines have the SAME slope: ' + frac(p, q) + '.' }; },
    function () { var x1 = rint(-6, 6), y1 = rint(-6, 6), M = [rint(-4, 4), rint(-4, 4)], B = [2 * M[0] - x1, 2 * M[1] - y1], ax = Math.random() < 0.5 ? 0 : 1; if (B[0] === x1 && B[1] === y1) M[0] += 1, B[0] += 2;
      return { t: 'k', L: '1.3', q: 'M' + pt(M) + ' is the midpoint of A' + pt([x1, y1]) + ' and B. What is the <b>' + (ax ? 'y' : 'x') + '-coordinate</b> of B?', a: B[ax], why: 'M is halfway, so B is as far past M as A is before it: ' + (ax ? 'y' : 'x') + ' = 2 · ' + (M[ax] < 0 ? '(' + mn(M[ax]) + ')' : M[ax]) + ' − ' + ([x1, y1][ax] < 0 ? '(' + mn([x1, y1][ax]) + ')' : [x1, y1][ax]) + ' = ' + mn(B[ax]) + '.' }; },
    function () { var perp = Math.random() < 0.5, k = pick([-4, -3, -2, 2, 3, 4]), c = rint(-6, 6), px = rint(-4, 4), py = rint(-6, 6), m = k, given = perp ? frac(-1, k) : mStr(k), bb = py - m * px;
      if (perp) given = (k > 0 ? '−' : '') + '(1/' + Math.abs(k) + ')';
      return { t: 'k', L: '3.6', q: 'Line ℓ is <b>' + lineEq(given, c) + '</b>. A line ' + (perp ? '<b>perpendicular</b>' : '<b>parallel</b>') + ' to ℓ goes through ' + pt([px, py]) + '. Its equation is y = ' + mStr(m) + 'x + b. What is <b>b</b>?', a: bb,
        why: (perp ? 'The perpendicular slope is the opposite reciprocal of ' + frac(-1, k) + ', which is ' + mn(m) + '. ' : 'Parallel lines have the same slope, ' + mn(m) + '. ') + 'Plug in the point: ' + mn(py) + ' = ' + mn(m) + '(' + mn(px) + ') + b, so ' + mn(py) + ' = ' + mn(m * px) + ' + b and b = ' + mn(bb) + '.' }; },
    function () { var T = pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]]), a = T[0], h = T[1], s = T[2], x0 = rint(-6, 6 - 2 * a), y0 = rint(-7, 7 - h), up = Math.random() < 0.5;
      if (2 * a > 12) { x0 = -a; } var A = [x0, up ? y0 : y0 + h], B = [x0 + 2 * a, A[1]], C = [x0 + a, up ? y0 + h : y0];
      return { t: 'k', L: '1.4', q: 'What is the <b>perimeter</b> of the triangle with vertices A' + pt(A) + ', B' + pt(B) + ', and C' + pt(C) + '?', a: 2 * a + 2 * s, why: 'AB is flat: ' + 2 * a + '. AC and BC each go ' + a + ' across and ' + h + ' ' + (up ? 'up' : 'down') + ': √(' + a + '² + ' + h + '²) = ' + s + '. Perimeter = ' + 2 * a + ' + ' + s + ' + ' + s + ' = ' + (2 * a + 2 * s) + '.' }; }
  ];
  function climbVal(r) { return 10 * (r + 1); }
  GAMES.climb = { title: 'Coordinate Climb', icon: '🧗', rounds: 10, secs: 60, roundsOpts: [8, 10, 12, 15], group: 'skill',
    blurb: 'Your own ladder of midpoint, distance, slope, parallel and perpendicular, and perimeter questions, harder at every rung. After each answer, climb higher or bank your points.',
    how: ['Everyone climbs their own ladder. Each rung is a harder coordinate question, worth more points (rung 1 = 10, rung 10 = 100).', 'Answer your question, and choose: 🧗 keep climbing, or 🏦 bank. A right answer climbs one rung either way.', 'Banked points are safe. Unbanked points are lost on a wrong answer, and you slip down one rung.', 'Your team’s score is its members’ banked points, averaged, so everyone counts. Everything banks at the end of the last round.'],
    init: function (G) { G.lvl = {}; G.un = {}; G.bk = {}; },
    deck: function (n) { var out = []; for (var k = 0; k < n; k++) out.push({ qs: RUNGS.map(function (f) { var x = f(); if (x.t === 'm') { var o = shuffle([0, 1, 2, 3]); x.ch = o.map(function (j) { return x.ch[j]; }); x.r = o.indexOf(0); } return x; }) }); return out; },
    ask: function (it) { return { text: '🧗 Coordinate Climb (each student had a question at their own rung)', rungs: it.qs.map(function (x) { return { t: x.t, q: x.q, ch: x.ch }; }) }; },
    pubx: function (q, G) { q.lv = G.lvl; q.un = G.un; q.bk = G.bk; },
    right: function (it, v) { if (!v || v.r == null || !it.qs[v.r] || v.a == null) return 0; var Q = it.qs[v.r]; return Q.t === 'k' ? (+v.a === Q.a ? 1 : 0) : (v.a === Q.r ? 1 : 0); },
    label: function () { return ''; },
    score: function (it, G, st, last) { var self = this, gain = G.score.map(function () { return 0; }), cnt = { up: 0, bank: 0, slip: 0 }, note = '';
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id], t = G.teamOf[id]; if (!v || v.a == null || t == null) return;
        var r = G.lvl[id] || 0;      // the rung the projector has for them
        if (v.r !== r) return;      // an answer for an old rung (a device that missed an update) is skipped, not marked wrong
        var ok = self.right(it, v), before = G.bk[id] || 0;
        if (ok) { G.un[id] = (G.un[id] || 0) + climbVal(r); G.lvl[id] = Math.min(RUNGS.length - 1, r + 1); if (v.d === 'bank') { G.bk[id] = before + G.un[id]; G.un[id] = 0; cnt.bank++; } else cnt.up++; }
        else { G.un[id] = 0; G.lvl[id] = Math.max(0, r - 1); cnt.slip++; }
        if (G.solo) { var Q = it.qs[r]; note = (ok ? 'Right! ' : 'The answer was <b>' + (Q.t === 'k' ? mn(Q.a) : Q.ch[Q.r]) + '</b>. ') + Q.why; }
        gain[t] += (G.bk[id] || 0) - before; });
      if (last) Object.keys(G.teamOf).forEach(function (id) { var t = G.teamOf[id]; if (G.un[id]) { G.bk[id] = (G.bk[id] || 0) + G.un[id]; if (gain[t] != null) gain[t] += G.un[id]; G.un[id] = 0; } });
      G.climb = cnt;
      return { pts: st.map(function (s, t) { var den = Math.max(s.den || 0, 1); return Math.round(gain[t] / den); }), note: note || (cnt.up + ' climbed · ' + cnt.bank + ' banked · ' + cnt.slip + ' slipped' + (last ? ' · everything banked at the end' : '')) }; },
    reveal: function () { return { ans: 'Each climber had their own question', rule: 'Right: up one rung. Wrong: unbanked points are lost and you slip one rung. Banked points are safe.', src: 'Lessons 1.3, 1.4, 3.5, and 3.6' }; },
    board: function (it, el, G) { var at = {}; Object.keys(G.teamOf).forEach(function (id) { var r = (G.lvl || {})[id] || 0; (at[r] = at[r] || []).push(G.teamOf[id]); });
      var topics = ['Midpoint of a level segment', 'Distance straight across or up', 'Whole-number slope', 'Midpoint', 'Distance', 'Fraction slope', 'Parallel and perpendicular slopes', 'Find an endpoint', 'Parallel or perpendicular line', 'Perimeter on the grid'];
      el.innerHTML = '<div class="cgq">🧗 Everyone has their own question, at their own rung</div><p class="cgbig">📱 Answer on your device, then choose: 🧗 climb or 🏦 bank.</p><div class="cgladder">' + range(RUNGS.length).reverse().map(function (r) {
        return '<div class="rg"><span class="rv">Rung ' + (r + 1) + ' · ' + climbVal(r) + '</span><span class="rt">' + topics[r] + '</span><span class="dots">' + (at[r] || []).map(function (t) { return '<i style="background:' + TEAMS[t][1] + '"></i>'; }).join('') + '</span></div>'; }).join('') + '</div>'; },
    showBoard: function (it, el, G) { var c = G.climb || { up: 0, bank: 0, slip: 0 }; el.insertAdjacentHTML('afterbegin', G.solo ? '' : '<div class="cgst"><div><b>🧗 ' + c.up + '</b><span>climbed</span></div><div><b>🏦 ' + c.bank + '</b><span>banked</span></div><div><b>⬇️ ' + c.slip + '</b><span>slipped</span></div></div>'); },
    after: function (s, me) { var q = s.q || {}, r = q.lv ? (q.lv[me] || 0) : 0;
      return '<p style="text-align:center">You’re on rung <b>' + (r + 1) + '</b> · 🏦 banked <b>' + ((q.bk || {})[me] || 0) + '</b> · at risk <b>' + ((q.un || {})[me] || 0) + '</b></p>'; },
    pad: function (q, el, send, mine, t, me) { var r = (q.lv || {})[me] || 0, Q = q.rungs[r], a = mine && mine.a, d = (mine && mine.d) || 'climb';
      function draw() {
        el.innerHTML = '<div class="cgban" style="background:var(--card2);color:var(--ink);font-size:17px">🧗 Rung ' + (r + 1) + ' (' + climbVal(r) + ' pts) · 🏦 ' + ((q.bk || {})[me] || 0) + ' banked · ⚠️ ' + ((q.un || {})[me] || 0) + ' at risk</div><p style="font-size:20px"><b>' + rich(Q.q) + '</b></p>' +
          '<div class="cgrow" style="margin-top:0;margin-bottom:10px"><h4>If I’m right:</h4><div class="cgseg"><button data-d="climb"' + (d === 'climb' ? ' class="on"' : '') + '>🧗 Keep climbing</button><button data-d="bank"' + (d === 'bank' ? ' class="on"' : '') + '>🏦 Bank my points</button></div></div>' +
          (Q.t === 'k' ? '<div id="cgkp"></div>' : '<div class="cgpad">' + Q.ch.map(function (c, k) { return '<button data-a="' + k + '"' + (a === k ? ' class="on"' : '') + '><b>' + LET[k] + '.</b> ' + rich(c) + '</button>'; }).join('') + '</div>');
        if (Q.t === 'k') keypad(el.querySelector('#cgkp'), a, function (n) { a = n; send({ a: a, r: r, d: d }); });
        [].forEach.call(el.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { a = +b.getAttribute('data-a'); draw(); send({ a: a, r: r, d: d }); }; });
        [].forEach.call(el.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { d = b.getAttribute('data-d'); draw(); if (a != null) send({ a: a, r: r, d: d }); }; });
      }
      draw(); } };

  // =====================================================================================================
  // 🕵️ MYSTERY QUADRILATERAL (2026-12-14): clues appear one at a time. Lock in early for more points, or wait and play it safe.
  // Seven shapes, each named by its MOST EXACT name (a square is never the answer "rectangle"). Every clue is true for every
  // shape with that name (u7.js definitions: a trapezoid has EXACTLY one pair of parallel sides; a kite's opposite sides are NOT ≅).
  // MQP is the property table: one letter per shape in MQS order. A = always true, N = never true, S = sometimes.
  // A round's clues are all A for the answer; every other shape has a clue that is N for it; the first clues leave at least
  // two shapes, so locking in early is a real gamble. The clues open on the projector's clock (GAMES.mquad.tick), and the
  // projector stamps each lock-in with how many clues were showing (GAMES.mquad.stamp), so the pads and the board agree.
  // =====================================================================================================
  var MQS = ['Parallelogram', 'Rectangle', 'Rhombus', 'Square', 'Kite', 'Trapezoid', 'Isosceles trapezoid'];
  var MQI = ['▱', '▭', '◇', '◻', '🪁', '⏢', '⏢'];
  //            order: parallelogram, rectangle, rhombus, square, kite, trapezoid, isosceles trapezoid
  var MQP = [
    ['p2', 'Both pairs of opposite sides are ∥ (parallel).', 'AAAANNN'],
    ['p1', 'Exactly one pair of opposite sides is ∥ (parallel).', 'NNNNNAA'],
    ['p0', 'None of its sides are ∥ (parallel).', 'NNNNANN'],
    ['pg1', 'At least one pair of opposite sides is ∥ (parallel).', 'AAAANAA'],
    ['o2', 'Both pairs of opposite sides are ≅.', 'AAAANNN'],
    ['o1', 'Exactly one pair of opposite sides is ≅.', 'NNNNNNA'],
    ['o0', 'Neither pair of opposite sides is ≅.', 'NNNNAAN'],
    ['og1', 'At least one pair of opposite sides is ≅.', 'AAAANNA'],
    ['s4', 'All four sides are ≅.', 'NNAANNN'],
    ['sn4', 'Its four sides are NOT all ≅.', 'AANNAAA'],
    ['adj', 'It has two pairs of consecutive (next-door) sides that are ≅.', 'NNAAANN'],
    ['r4', 'It has four right angles.', 'NANANNN'],
    ['r1', 'It has at least one right angle.', 'NANASSN'],
    ['r0', 'It has no right angles.', 'ANANSSA'],
    ['dp', 'Its diagonals are ⊥ (perpendicular).', 'NNAAASS'],
    ['dnp', 'Its diagonals are NOT ⊥ (perpendicular).', 'AANNNSS'],
    ['dc', 'Its diagonals are ≅.', 'NANASNA'],
    ['dnc', 'Its diagonals are NOT ≅.', 'ANANSAN'],
    ['db', 'Its diagonals bisect each other.', 'AAAANNN'],
    ['dba', 'Each diagonal bisects the two angles at its ends.', 'NNAANNN'],
    ['a2', 'Both pairs of opposite angles are ≅.', 'AAAANNN'],
    ['a1', 'Exactly one pair of opposite angles is ≅.', 'NNNNANN'],
    ['a0', 'Neither pair of opposite angles is ≅.', 'NNNNNAA'],
    ['aadj', 'It has two pairs of consecutive (next-door) angles that are ≅.', 'NANANNA']
  ];
  var MQN = 4;      // clues per round
  function mqVal(c) { return 25 * (MQN + 1 - c); }      // 1 clue showing: 100 · 2: 75 · 3: 50 · 4: 25
  function mqLeft(cand, used) { return cand.filter(function (s) { return used.every(function (p) { return MQP[p][2].charAt(s) !== 'N'; }); }); }
  function mqGen(ans) {
    for (var tries = 0; tries < 500; tries++) {
      var seq = [], cand = range(7);
      for (var k = 0; k < MQN; k++) {
        var last = k === MQN - 1, opts = [];
        MQP.forEach(function (p, j) { if (p[2].charAt(ans) !== 'A' || seq.indexOf(j) >= 0) return;
          var n = mqLeft(cand, [j]).length; if (n < cand.length && (last ? n === 1 : n >= 2)) opts.push(j); });
        if (!opts.length) break;
        var j = pick(opts); seq.push(j); cand = mqLeft(cand, [j]);
      }
      if (seq.length === MQN) return seq;
    }
    return null;
  }
  function mqOut(it) {      // for each other shape, the first clue that rules it out: [[clue index, [shapes]], ...]
    var by = {};
    range(7).forEach(function (s) { if (s === it.ans) return; for (var k = 0; k < it.cl.length; k++) if (MQP[it.cl[k]][2].charAt(s) === 'N') { (by[k] = by[k] || []).push(s); return; } });
    return Object.keys(by).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { return [k, by[k]]; });
  }
  function lc(s) { return MQS[s].toLowerCase(); }
  function andList(a) { return a.length < 2 ? a.join('') : a.length === 2 ? a[0] + ' and ' + a[1] : a.slice(0, -1).join(', ') + ', and ' + a[a.length - 1]; }
  var MQF = {      // the reveal drawings, with tick marks (≅ sides), arrows (∥ sides), and right-angle boxes
    0: { P: { A: [0, 0], B: [5, 0], C: [6.6, 3], D: [1.6, 3] }, tick: [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]], par: [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]] },
    1: { P: { A: [0, 0], B: [6, 0], C: [6, 3.4], D: [0, 3.4] }, tick: [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]], par: [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]], rt: ['DAB', 'ABC', 'BCD', 'CDA'] },
    2: { P: { A: [0, 0], B: [4, 0], C: [6, 3.46], D: [2, 3.46] }, tick: [['AB', 1], ['BC', 1], ['CD', 1], ['DA', 1]], par: [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]] },
    3: { P: { A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4] }, tick: [['AB', 1], ['BC', 1], ['CD', 1], ['DA', 1]], par: [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]], rt: ['DAB', 'ABC', 'BCD', 'CDA'] },
    4: { P: { A: [0, 0], B: [2.2, 2.2], C: [7, 0], D: [2.2, -2.2] }, tick: [['AB', 1], ['AD', 1], ['BC', 2], ['DC', 2]], ang: [['ABC', '', 1, 'b'], ['CDA', '', 1, 'b']] },
    5: { P: { A: [0, 0], B: [7, 0], C: [5, 3], D: [1.2, 3] }, par: [['AB', 1], ['DC', 1]] },
    6: { P: { A: [0, 0], B: [7, 0], C: [5.4, 3], D: [1.6, 3] }, par: [['AB', 1], ['DC', 1]], tick: [['AD', 1], ['BC', 1]], ang: [['DAB', '', 1, 'b'], ['ABC', '', 1, 'b'], ['BCD', '', 2, 'a'], ['CDA', '', 2, 'a']] }
  };
  var MQALT = ['Parallelogram ABCD: both pairs of opposite sides have matching arrows (parallel) and matching tick marks (congruent).', 'Rectangle ABCD: four right-angle boxes, opposite sides marked parallel and congruent.',
    'Rhombus ABCD: all four sides have one tick mark, and opposite sides are marked parallel. No right angles.', 'Square ABCD: all four sides have one tick mark, four right-angle boxes, and opposite sides marked parallel.',
    'Kite ABCD: AB and AD have one tick mark, CB and CD have two tick marks. The angles at B and D are marked congruent. No sides are parallel.', 'Trapezoid ABCD: only AB and DC have arrows (parallel). The legs are different lengths.',
    'Isosceles trapezoid ABCD: AB and DC have arrows (parallel), the legs AD and BC have one tick mark, and the base angles are marked congruent in pairs.'];
  function apart(f) { if (f.par && f.tick) f.par = f.par.map(function (t) { return [t[0], t[1], 0.3]; }); return f; }      // arrows at 30% of the side so they do not sit on the tick marks
  function mqFig(s) { var f = shallow(MQF[s]); f.s = ['ABCDA']; f.poly = [['ABCD', 'a', 0.14]]; f.alt = MQALT[s]; return apart(f); }
  function mqShown(G, grace) {      // how many clues are showing: the projector's clock in a class game, the "show a clue" button solo
    if (G.phase === 'show') return MQN;
    if (G.solo) return G.mqN || 1;
    if (!G.t0) return 1;
    var gap = (G.secs || 60) * 1000 * 0.7 / (MQN - 1);
    return Math.max(1, Math.min(MQN, 1 + Math.floor((now() - (grace || 0) - G.t0) / gap)));
  }
  function mqNextMs(G) { if (G.solo || G.phase !== 'ask' || !G.t0) return 0; var k = mqShown(G); if (k >= MQN) return 0; var gap = (G.secs || 60) * 1000 * 0.7 / (MQN - 1); return Math.max(0, G.t0 + k * gap - now()); }
  function mqList(texts, n, total, nxt) {
    var h = '<ol class="mqcl">';
    for (var k = 0; k < total; k++) h += k < n ? '<li class="on"><b>Clue ' + (k + 1) + '.</b> ' + esc(texts[k]) + '</li>' : '<li class="off">🔒 Clue ' + (k + 1) + (k === n && nxt ? ' <span class="mqnext">' + nxt + '</span>' : '') + '</li>';
    return h + '</ol>';
  }
  function mqWorth(n, mine) { return '<div class="mqworth" aria-label="Points for a right answer">' + range(MQN).map(function (k) { var c = k + 1; return '<span class="' + (c === n ? 'on' : c < n ? 'gone' : '') + (mine === c ? ' me' : '') + '">' + c + ' clue' + (c > 1 ? 's' : '') + '<b>' + mqVal(c) + '</b></span>'; }).join('') + '</div>'; }
  function secsTxt(ms) { return ms > 0 ? 'opens in ' + Math.ceil(ms / 1000) + ' s' : ''; }
  GAMES.mquad = { title: 'Mystery Quadrilateral', icon: '🕵️', rounds: 7, secs: 60, roundsOpts: [5, 7, 10, 14], group: 'big',
    blurb: 'The board shows one clue at a time, such as “diagonals are ⊥” or “exactly one pair of parallel sides.” Lock in a guess early for more points, or wait for more clues and play it safe.',
    how: ['A mystery quadrilateral hides behind the clues: parallelogram, rectangle, rhombus, square, kite, trapezoid, or isosceles trapezoid.', 'A new clue opens every few seconds, up to 4 clues. Every clue is true for the mystery shape.', 'Pick a shape and 🔒 lock it in. Lock in with 1 clue showing: 100 points. 2 clues: 75. 3 clues: 50. All 4 clues: 25. A wrong shape scores 0, and your first lock-in is final.', 'Use the shape’s most exact name. If it is a square, the answer is Square, not Rectangle.', 'Your team scores by how many of you are right, and how early.'],
    init: function (G) { G.conf = false; },
    sent: '🔒 Locked in! Keep watching the clues on the board.',      // locking in IS the game here, so no separate "how sure are you?" lock
    deck: function (n) { var ans = [], out = []; while (ans.length < n) ans = ans.concat(shuffle(range(7)));
      for (var k = 0; k < n; k++) { var a = ans[k], cl = mqGen(a); if (!cl) { a = 3; cl = mqGen(a); } out.push({ ans: a, cl: cl }); } return out; },
    ask: function (it) { return { text: 'Which quadrilateral am I? ' + it.cl.map(function (j) { return MQP[j][1]; }).join(' '), n: MQN, all: it.cl.map(function (j) { return MQP[j][1]; }) }; },
    pubx: function (q, G) { var k = mqShown(G); q.k = k; q.cl = q.all.slice(0, k); q.nx = mqNextMs(G);
      if (G.solo) { if (G.mqI !== G.i) { G.mqI = G.i; G.mqN = 1; } q.k = G.mqN; q.cl = q.all.slice(0, G.mqN); q._G = G; } else delete q.all; },      // a class pad only ever gets the clues already open
    tick: function (G, stage) { var k = mqShown(G), nx = stage.querySelector('.mqnext'), s = secsTxt(mqNextMs(G)); if (nx && nx.textContent !== s) nx.textContent = s;
      if (k === G.mqN) return false; G.mqN = k; var it = G.deck[G.i], b = stage.querySelector('.mqbox');
      if (b) { b.innerHTML = mqList(it.cl.map(function (j) { return MQP[j][1]; }), k, MQN, secsTxt(mqNextMs(G))) + mqWorth(k); FX.snd('pop'); }
      return true; },
    stamp: function (v, prev, G) { if (v && v._lk) v = v._v; if (!v || v.a == null) return prev || v;
      if (prev && prev.a != null && prev.c) return prev;      // the first lock-in is final
      return { a: +v.a, c: mqShown(G, 1500) }; },      // the projector's clue count (1.5 s grace for the network)
    right: function (it, v) { return v && v.a != null && +v.a === it.ans ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? MQS[v.a] : ''; },
    score: function (it, G, st) { var self = this, sum = G.score.map(function () { return 0; }), at = [0, 0, 0, 0, 0], atOk = [0, 0, 0, 0, 0];
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id], t = G.teamOf[id]; if (!v || v.a == null || t == null || sum[t] == null) return; var c = Math.max(1, Math.min(MQN, +v.c || MQN)), ok = self.right(it, v);
        at[c]++; if (ok) { atOk[c]++; sum[t] += mqVal(c); } });
      if (G.solo) { var v = G.ans.me || {}, c = Math.max(1, Math.min(MQN, +v.c || MQN)), ok = self.right(it, v);
        return { pts: [ok ? mqVal(c) : 0], note: ok ? '🔒 You locked in with ' + c + ' clue' + (c > 1 ? 's' : '') + ' showing: ' + mqVal(c) + ' points.' : 'A wrong shape scores 0. Showing more clues is the safe play.' }; }
      return { pts: st.map(function (s, t) { return s.den ? Math.round(sum[t] / s.den) : 0; }),
        note: '🔒 Right lock-ins: ' + range(MQN).map(function (k) { return 'clue ' + (k + 1) + ': ' + atOk[k + 1] + ' of ' + at[k + 1]; }).join(' · ') }; },
    reveal: function (it) { var out = mqOut(it);
      return { ans: 'It is a' + (/^[AEIOU]/.test(MQS[it.ans]) ? 'n ' : ' ') + lc(it.ans) + '.', rule: out.map(function (o) { return 'Clue ' + (o[0] + 1) + ' rules out the ' + andList(o[1].map(lc)) + '.'; }).join(' ') + ' Only the ' + lc(it.ans) + ' fits all ' + MQN + ' clues.', src: 'Unit 7 · Quadrilaterals' }; },
    board: function (it, el, G) { var show = G.phase === 'show', k = mqShown(G), texts = it.cl.map(function (j) { return MQP[j][1]; });
      el.innerHTML = '<div class="small mute">🕵️ Which quadrilateral am I?</div><div class="cgtwo cgtwo2"><div>' + (show ? figBox(mqFig(it.ans), 'cgsmall') + '<div class="cgbig" style="text-align:center"><b>' + MQI[it.ans] + ' ' + MQS[it.ans] + '</b></div>' : '<div class="mqhide" aria-hidden="true"><span>❓</span></div>') +
        '<div class="mqshapes">' + MQS.map(function (s, i) { return '<span data-s="' + i + '">' + s + '</span>'; }).join('') + '</div></div><div class="mqbox">' + mqList(texts, show ? MQN : k, MQN, show ? '' : secsTxt(mqNextMs(G))) + (show ? '' : mqWorth(k)) + '</div></div>' +
        '<p class="cgbig">📱 Lock in a shape on your device. Earlier = more points, but a wrong shape scores 0.</p>'; },
    showBoard: function (it, el, G) { var out = mqOut(it), cnt = {}, lis = el.querySelectorAll('.mqcl li');
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id]; if (v && v.a != null) cnt[v.a] = (cnt[v.a] || 0) + 1; });
      [].forEach.call(el.querySelectorAll('.mqshapes span'), function (x) { var s = +x.getAttribute('data-s'); x.className = s === it.ans ? 'ok' : 'dim'; if (!G.solo && cnt[s]) x.insertAdjacentHTML('beforeend', ' <small>(' + cnt[s] + ' picked)</small>'); });
      out.forEach(function (o) { if (lis[o[0]]) lis[o[0]].insertAdjacentHTML('beforeend', '<span class="mqx">✖ rules out the ' + esc(andList(o[1].map(lc))) + '</span>'); }); },
    pad: function (q, el, send, mine) {
      var S = { q: q, sel: mine && mine.a != null ? +mine.a : null, lock: mine && mine.a != null ? { a: +mine.a, c: +mine.c || q.k } : null, until: now() + (q.nx || 0) }, G = q._G;
      function k() { return G ? G.mqN : S.q.k; }
      function draw() { var n = k(), w = S.lock ? S.lock.c : n;
        el.innerHTML = '<p><b>Which quadrilateral am I?</b></p>' + mqList(S.q.cl || [], n, MQN, G ? '' : secsTxt(S.until - now())) + mqWorth(n, S.lock ? S.lock.c : null) +
          (S.lock ? '<div class="fb ok" style="margin-top:8px">🔒 <b>Locked in: ' + MQS[S.lock.a] + '</b> with ' + S.lock.c + ' clue' + (S.lock.c > 1 ? 's' : '') + ' showing. Worth <b>' + mqVal(S.lock.c) + '</b> if right. 👀 Watch the board.</div>' : '') +
          '<div class="cgpad mqpick" style="margin-top:8px">' + MQS.map(function (s, i) { return '<button data-s="' + i + '"' + (S.sel === i ? ' class="on"' : '') + (S.lock ? ' disabled' : '') + '>' + MQI[i] + ' ' + s + '</button>'; }).join('') + '</div>' +
          (G ? (n < MQN ? '<button class="btn" id="mqmore" style="width:100%;margin-top:10px">🔎 Show clue ' + (n + 1) + ' (a right answer is then worth ' + mqVal(n + 1) + ')</button>' : '') +
              '<p class="small" style="text-align:center">' + (S.sel == null ? 'Pick a shape, then check it. Worth ' + mqVal(n) + ' right now.' : 'Check it now for ' + mqVal(n) + ' points if right.') + '</p>'
            : (S.lock ? '' : '<button class="cgenter" id="mqlock"' + (S.sel == null ? ' disabled style="opacity:.5"' : '') + '>' + (S.sel == null ? 'Pick a shape' : '🔒 Lock in ' + MQS[S.sel] + ' for ' + mqVal(w) + ' points') + '</button><p class="small" style="text-align:center">Your first lock-in is final.</p>'));
        [].forEach.call(el.querySelectorAll('[data-s]'), function (b) { b.onclick = function () { if (S.lock) return; S.sel = +b.getAttribute('data-s'); if (G) send({ a: S.sel, c: G.mqN }); draw(); }; });
        var lk = el.querySelector('#mqlock'); if (lk) lk.onclick = function () { if (S.sel == null || S.lock) return; S.lock = { a: S.sel, c: S.q.k }; send({ a: S.sel, c: S.q.k }); draw(); };
        var mo = el.querySelector('#mqmore'); if (mo) mo.onclick = function () { if (G.mqN >= MQN) return; G.mqN++; S.q.cl = S.q.all.slice(0, G.mqN);
          var b = document.querySelector('#sob .mqbox'); if (b) b.innerHTML = mqList(S.q.all, G.mqN, MQN, '') + mqWorth(G.mqN);
          if (S.sel != null) send({ a: S.sel, c: G.mqN }); draw(); FX.snd('pop'); };
      }
      el._mq = { S: S, draw: draw }; draw();
      if (!G) { var iv = setInterval(function () { if (!document.body.contains(el) || !el._mq) { clearInterval(iv); return; } var nx = el.querySelector('.mqnext'), s = secsTxt(S.until - now()); if (nx) nx.textContent = s; }, 500); } },
    step: function (q, el) { if (!el._mq) return; var S = el._mq.S; S.q = q; S.until = now() + (q.nx || 0); el._mq.draw(); }      // a new clue opened while the pad is up
  };

  // =====================================================================================================
  // 🧱 REASON BUILDER (2026-12-14): a marked figure shows a fact; build its reason from one IF tile and one THEN tile.
  // Wording follows Prep's gold Theorem Sheet (IF-THEN reasons, geometry-materials/prep-canvas-notes.md) and the site's
  // Formula and Theorem Sheet cards (SHEET in app.js). Half a point for each right tile. Wrong tiles are the converse and
  // close-but-wrong reasons; every wrong tile list is picked by hand for its case, so no wrong pair is secretly right.
  // =====================================================================================================
  var RI = { mid: 'If midpoint', midc: 'If a point divides a segment into two ≅ segments', segbis: 'If a line, ray, or segment bisects a segment', angbis: 'If a ray bisects an angle', angbisc: 'If a ray divides an angle into two ≅ angles',
    cong: 'If ≅', congc: 'If same measure', right: 'If right angle', rightc: 'If 90°', perp: 'If ⊥', perpc: 'If two lines intersect at a right angle', rtcong: 'If two angles are right angles', vert: 'If two angles are vertical', lin: 'If two angles form a linear pair',
    par: 'If lines are parallel', corrc: 'If corresponding angles are congruent', altintc: 'If alternate interior angles are congruent', altextc: 'If alternate exterior angles are congruent', consecc: 'If consecutive interior angles add to 180°',
    sss: 'If SSS (all three pairs of sides are ≅)', sas: 'If SAS (two sides and the angle BETWEEN them are ≅)', asa: 'If ASA (two angles and the side BETWEEN them are ≅)', aas: 'If AAS (two angles and a side NOT between them are ≅)', hl: 'If HL (right triangles with ≅ hypotenuses and one pair of ≅ legs)', ssa: 'If SSA (two sides and an angle NOT between them are ≅)',
    tri: 'If two triangles are ≅', base: 'If two sides of a triangle are congruent', basec: 'If two angles of a triangle are congruent',
    pb: 'If a point is on the perpendicular bisector of a segment', pbc: 'If a point is the same distance from both endpoints of a segment', ab: 'If a point is on the bisector of an angle', abc: 'If a point inside an angle is the same distance from both sides',
    pgram: 'If parallelogram', rect: 'If rectangle', rhom: 'If rhombus', kite: 'If kite', trap: 'If trapezoid', isot: 'If isosceles trapezoid',
    t_sides: 'If both pairs of opposite sides are ≅', t_angs: 'If both pairs of opposite angles are ≅', t_diag: 'If the diagonals bisect each other', t_one: 'If one pair of opposite sides is both ≅ and ∥' };
  var RT = { segs: 'then two ≅ segments', angs: 'then two ≅ angles', mid: 'then it is the midpoint', bis: 'then it bisects the angle', same: 'then same measure', ninety: 'then 90°', right: 'then right angle', meet: 'then they intersect at a right angle', perp: 'then ⊥',
    they: 'then they are ≅', supp: 'then they are supplementary (add to 180°)', corr: 'then corresponding angles are congruent', altint: 'then alternate interior angles are congruent', altext: 'then alternate exterior angles are congruent', consec: 'then consecutive interior angles are supplementary (add to 180°)', par: 'then the lines are parallel',
    tri: 'then the triangles are ≅', cpctc: 'then corresponding parts are ≅ (CPCTC)', oppA: 'then the angles opposite them are congruent', oppS: 'then the sides opposite them are congruent',
    pb: 'then it is the same distance from both endpoints', pbc: 'then it is on the perpendicular bisector', ab: 'then it is the same distance from both sides of the angle', abc: 'then it is on the angle bisector',
    p_sides: 'then opposite sides are ≅', p_angs: 'then opposite angles are ≅', p_diag: 'then the diagonals bisect each other', p_cons: 'then consecutive angles are supplementary', d_cong: 'then the diagonals are ≅', d_perp: 'then the diagonals are ⊥', d_bisang: 'then the diagonals bisect the angles',
    k_ang: 'then one pair of opposite angles is ≅', legs: 'then the legs are ≅', baseang: 'then base angles are ≅', trapang: 'then upper and lower base angles are supplementary', pgram: 'then parallelogram' };
  function rot(P, deg) { var c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), o = {}; for (var k in P) o[k] = [r2(P[k][0] * c - P[k][1] * s), r2(P[k][0] * s + P[k][1] * c)]; return o; }
  function meetPt(a, b, c, d) { var den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]), t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den; return [r2(a[0] + t * (b[0] - a[0])), r2(a[1] + t * (b[1] - a[1]))]; }
  function foot(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy); return [r2(a[0] + t * dx), r2(a[1] + t * dy)]; }
  var QUAD = { par: { A: [0, 0], B: [5, 0], C: [6.6, 3], D: [1.6, 3] }, rect: { A: [0, 0], B: [6, 0], C: [6, 3.4], D: [0, 3.4] }, rhom: { A: [0, 0], B: [4, 0], C: [6, 3.46], D: [2, 3.46] },
    kite: { A: [0, 0], B: [2.2, 2.2], C: [7, 0], D: [2.2, -2.2] }, trap: { A: [0, 0], B: [7, 0], C: [5, 3], D: [1.2, 3] }, isot: { A: [0, 0], B: [7, 0], C: [5.4, 3], D: [1.6, 3] } };
  function quad(k, diag, extra) { var P = shallow(QUAD[k]), f = { P: P, s: ['ABCDA'], poly: [['ABCD', 'a', 0.12]] }; if (diag) { P.E = meetPt(P.A, P.C, P.B, P.D); f.s.push('AEC', 'BED'); }
    for (var x in extra || {}) f[x] = extra[x]; return apart(f); }
  var PARAR = [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]];
  var RCASE = [
    // ---------- Units 1 and 2: segments and angles ----------
    function () { var P = rot({ A: [0, 0], M: [3, 0], B: [6, 0] }, rint(-30, 30));
      return { L: '1.3', f: { alt: 'Segment AB with point M on it.', P: P, s: ['AMB'] }, g: 'M is the midpoint of ' + ov('AB') + '.', st: ov('AM') + ' ≅ ' + ov('MB'), i: RI.mid, t: RT.segs,
        wi: [RI.midc, RI.angbis, RI.cong, RI.vert], wt: [RT.angs, RT.mid, RT.same, RT.supp], why: 'M is given as the midpoint, so it splits AB into two ≅ segments. Careful: “If a point divides a segment into two ≅ segments, then it is the midpoint” is the converse. It goes the other way.' }; },
    function () { var P = rot({ A: [0, 0], M: [3, 0], B: [6, 0] }, rint(-30, 30));
      return { L: '1.3', f: { alt: 'Segment AB with point M on it. AM and MB each have one tick mark.', P: P, s: ['AMB'], tick: [['AM', 1], ['MB', 1]] }, g: ov('AM') + ' ≅ ' + ov('MB') + ', and M is on ' + ov('AB') + '.', st: 'M is the midpoint of ' + ov('AB') + '.', i: RI.midc, t: RT.mid,
        wi: [RI.mid, RI.cong, RI.angbisc, RI.segbis], wt: [RT.segs, RT.same, RT.bis, RT.they], why: 'You know the two pieces are ≅ and want to say M is the midpoint, so you need the converse: if a point divides a segment into two ≅ segments, then it is the midpoint. “If midpoint” is backwards here.' }; },
    function () { var P = rot({ A: [0, 0], M: [3, 0], B: [6, 0], _p: [4.3, 2.8], _q: [1.7, -2.8] }, rint(-20, 20));
      return { L: '1.3', f: { alt: 'Segment AB with point M on it. A slanted line ℓ crosses AB at M.', P: P, s: ['AMB'], l: ['_p_q'], txt: [[P._p[0] + 0.4, P._p[1], 'ℓ']] }, g: 'Line ℓ bisects ' + ov('AB') + ' at M.', st: ov('AM') + ' ≅ ' + ov('MB'), i: RI.segbis, t: RT.segs,
        wi: [RI.angbis, RI.perp, RI.cong, RI.midc], wt: [RT.angs, RT.meet, RT.same, RT.mid], why: 'The given says a LINE bisects the segment, so use the bisect-a-segment reason: it divides the segment into two ≅ segments. A ray bisecting an angle is about angles, not segments.' }; },
    function () { var a = rint(0, 20), c = a + 2 * rint(35, 55), P = { B: [0, 0], A: polar(5, a), D: polar(5, (a + c) / 2), C: polar(5, c) };
      return { L: '1.5', f: { alt: 'Angle ABC with a ray BD between rays BA and BC.', P: P, r: ['BA', 'BD', 'BC'] }, g: 'Ray BD bisects ∠ABC.', st: '∠ABD ≅ ∠DBC', i: RI.angbis, t: RT.angs,
        wi: [RI.angbisc, RI.mid, RI.vert, RI.segbis], wt: [RT.segs, RT.bis, RT.supp, RT.ninety], why: 'A ray that bisects an angle divides it into two ≅ angles. The converse (“If a ray divides an angle into two ≅ angles, then it bisects the angle”) goes the other way.' }; },
    function () { var a = rint(0, 20), c = a + 2 * rint(35, 55), P = { B: [0, 0], A: polar(5, a), D: polar(5, (a + c) / 2), C: polar(5, c) };
      return { L: '1.5', f: { alt: 'Angle ABC with a ray BD between rays BA and BC. Angles ABD and DBC have one arc each.', P: P, r: ['BA', 'BD', 'BC'], ang: [['ABD', '', 1, 'b'], ['DBC', '', 1, 'b']] }, g: '∠ABD ≅ ∠DBC.', st: 'Ray BD bisects ∠ABC.', i: RI.angbisc, t: RT.bis,
        wi: [RI.angbis, RI.vert, RI.congc, RI.mid], wt: [RT.angs, RT.mid, RT.same, RT.supp], why: 'You start with two ≅ angles and finish with “bisects,” so it is the converse: if a ray divides an angle into two ≅ angles, then it bisects the angle.' }; },
    function () { var a = rint(0, 40), P = { B: [0, 0], A: polar(4.5, a), C: polar(4.5, a + 90) };
      return { L: '1.5', f: { alt: 'Angle ABC with a right-angle box at B.', P: P, r: ['BA', 'BC'], rt: ['ABC'] }, g: '∠ABC is a right angle.', st: 'm∠ABC = 90°', i: RI.right, t: RT.ninety,
        wi: [RI.rightc, RI.lin, RI.cong, RI.rtcong], wt: [RT.right, RT.same, RT.supp, RT.perp], why: 'You know it is a right angle and want its measure: if right angle, then 90°. “If 90°, then right angle” is the converse.' }; },
    function () { var a = rint(0, 40), P = { B: [0, 0], A: polar(4.5, a), C: polar(4.5, a + 90) };
      return { L: '1.5', f: { alt: 'Angle ABC labeled 90 degrees.', P: P, r: ['BA', 'BC'], ang: [['ABC', '90°']] }, g: 'm∠ABC = 90°.', st: '∠ABC is a right angle.', i: RI.rightc, t: RT.right,
        wi: [RI.right, RI.rtcong, RI.congc, RI.vert], wt: [RT.ninety, RT.they, RT.perp, RT.same], why: 'You know the measure is 90° and want to call it a right angle: if 90°, then right angle. “If right angle, then 90°” goes the other way.' }; },
    function () { var a = rint(10, 70), A = polar(4, a), B = polar(4, a + 90), P = { E: [0, 0], A: A, C: [-A[0], -A[1]], B: B, D: [-B[0], -B[1]] };
      return { L: '3.4', f: { alt: 'Lines AC and BD cross at E.', P: P, l: ['AC', 'BD'] }, g: 'Line AC ⊥ line BD.', st: '∠AEB is a right angle.', i: RI.perp, t: RT.meet,
        wi: [RI.perpc, RI.vert, RI.rightc, RI.lin], wt: [RT.perp, RT.ninety, RT.angs, RT.supp], why: 'Perpendicular lines intersect at a right angle, so ∠AEB is a right angle. Its converse starts with the right angle and ends with ⊥.' }; },
    function () { var a = rint(10, 70), A = polar(4, a), B = polar(4, a + 90), P = { E: [0, 0], A: A, C: [-A[0], -A[1]], B: B, D: [-B[0], -B[1]] };
      return { L: '3.4', f: { alt: 'Lines AC and BD cross at E with a right-angle box at angle AEB.', P: P, l: ['AC', 'BD'], rt: ['AEB'] }, g: '∠AEB is a right angle.', st: 'Line AC ⊥ line BD.', i: RI.perpc, t: RT.perp,
        wi: [RI.perp, RI.vert, RI.lin, RI.rtcong], wt: [RT.meet, RT.right, RT.par, RT.they], why: 'The lines meet at a right angle, and you want to say they are ⊥: if two lines intersect at a right angle, then ⊥. “If ⊥” is the other direction.' }; },
    function () { var t = rint(5, 25), C = [0.6, 2.4], P = { A: [0, 0], B: [4, 0], C: C, D: [r2(C[0] + 4 * Math.cos(t * RAD)), r2(C[1] + 4 * Math.sin(t * RAD))] };
      return { L: '2.5', f: { alt: 'Segments AB and CD, each with one tick mark.', P: P, s: ['AB', 'CD'], tick: [['AB', 1], ['CD', 1]] }, g: ov('AB') + ' ≅ ' + ov('CD') + '.', st: '<i>AB</i> = <i>CD</i>', i: RI.cong, t: RT.same,
        wi: [RI.congc, RI.mid, RI.segbis, RI.vert], wt: [RT.they, RT.segs, RT.mid, RT.ninety], why: 'Congruent segments have the same length: if ≅, then same measure. That turns the ≅ sign into an = sign. The converse (“If same measure, then ≅”) goes from = back to ≅.' }; },
    function () { var k = rint(30, 75), P = { _o: [0, 0], _a: [4, 0], _b: polar(4, k), _q: [6, 0], _c: [10, 0] }; P._d = [r2(6 + 4 * Math.cos(k * RAD)), r2(4 * Math.sin(k * RAD))];
      return { L: '2.5', f: { alt: 'Two separate angles, angle 1 and angle 2.', P: P, s: ['_o_a', '_o_b', '_q_c', '_q_d'], ang: [['_a_o_b', '1'], ['_c_q_d', '2']] }, g: 'm∠1 = ' + k + '° and m∠2 = ' + k + '°.', st: '∠1 ≅ ∠2', i: RI.congc, t: RT.they,
        wi: [RI.cong, RI.vert, RI.rtcong, RI.lin], wt: [RT.same, RT.supp, RT.ninety, RT.par], why: 'The angles have the same measure, and you want ≅: if same measure, then ≅. These angles are not vertical angles (they do not share a vertex).' }; },
    function () { var P = { B: [0, 0], A: [0, 3.2], C: [3.2, 0], E: [6, 0.4] }; P.D = [r2(6 + 3.2 * Math.cos(110 * RAD)), r2(0.4 + 3.2 * Math.sin(110 * RAD))]; P.F = [r2(6 + 3.2 * Math.cos(20 * RAD)), r2(0.4 + 3.2 * Math.sin(20 * RAD))];
      return { L: '2.6', f: { alt: 'Two separate right angles, angle ABC and angle DEF, each with a right-angle box.', P: P, s: ['AB', 'BC', 'DE', 'EF'], rt: ['ABC', 'DEF'] }, g: '∠ABC and ∠DEF are right angles.', st: '∠ABC ≅ ∠DEF', i: RI.rtcong, t: RT.they,
        wi: [RI.rightc, RI.vert, RI.lin, RI.par], wt: [RT.supp, RT.ninety, RT.perp, RT.par], why: 'All right angles are congruent (Right Angles Congruence Theorem): if two angles are right angles, then they are ≅.' }; },
    function () { var k = rint(115, 160), c = polar(4.2, k), P = { _a: [-4.5, 0], _b: [4.5, 0], _c: c, _d: [-c[0], -c[1]], _o: [0, 0] };
      return { L: '2.6', f: { alt: 'Two lines cross. Angle 1 (upper left) and angle 3 (lower right) are across from each other.', P: P, l: ['_a_b', '_c_d'], ang: [['_a_o_c', '1'], ['_b_o_d', '3']] }, g: 'Two lines cross.', st: '∠1 ≅ ∠3', i: RI.vert, t: RT.they,
        wi: [RI.lin, RI.rtcong, RI.par, RI.congc], wt: [RT.supp, RT.ninety, RT.par, RT.meet], why: '∠1 and ∠3 are across from each other where two lines cross, so they are vertical angles, and vertical angles are ≅. A linear pair would be side by side.' }; },
    function () { var k = rint(40, 140); while (Math.abs(k - 90) < 12) k = rint(40, 140); var P = { _a: [-4, 0], _o: [0, 0], _c: [4, 0], _d: polar(4, k) };
      return { L: '2.6', f: { alt: 'A straight line with a ray from its middle. Angle 1 is on the left and angle 2 is on the right.', P: P, l: ['_a_c'], r: ['_o_d'], ang: [['_d_o_a', '1'], ['_c_o_d', '2']] }, g: '∠1 and ∠2 form a linear pair.', st: 'm∠1 + m∠2 = 180°', i: RI.lin, t: RT.supp,
        wi: [RI.vert, RI.par, RI.rtcong, RI.consecc], wt: [RT.they, RT.perp, RT.ninety, RT.consec], why: 'Linear Pair Postulate: if two angles form a linear pair, then they are supplementary (add to 180°).' }; },
    // ---------- Unit 3: parallel lines ----------
    function () { var ty = pick(['corr', 'altint', 'altext', 'consec']), pr = shuffle(pick(PAIRS[ty])), a = {}; a[pr[0]] = [String(pr[0]), 1, 'b']; a[pr[1]] = [String(pr[1]), 1, 'c'];
      var others = ['corr', 'altint', 'altext', 'consec'].filter(function (x) { return x !== ty; });
      return { L: '3.2', f: TV({ th: rint(50, 68), lean: pick([1, -1]), a: a }), g: 'Lines m and n are parallel (m ∥ n).', st: ty === 'consec' ? 'm∠' + pr[0] + ' + m∠' + pr[1] + ' = 180°' : '∠' + pr[0] + ' ≅ ∠' + pr[1], i: RI.par, t: RT[ty],
        wi: [RI[ty + 'c'], RI.vert, RI.lin, RI.rtcong], wt: others.map(function (x) { return RT[x]; }).concat([RT.par]),
        why: PNAME[ty] + ': ' + PWHY[ty].charAt(0).toLowerCase() + PWHY[ty].slice(1) + ' The lines are given as parallel, so start with “If lines are parallel.” The converse (' + RI[ty + 'c'] + ') is for PROVING lines are parallel.' }; },
    function () { var ty = pick(['corr', 'altint', 'altext', 'consec']), pr = shuffle(pick(PAIRS[ty])), th = rint(50, 68), lean = pick([1, -1]), m1 = tvMeasure(pr[0], th, lean), m2 = tvMeasure(pr[1], th, lean), a = {};
      a[pr[0]] = [m1 + '°', 1, 'b']; a[pr[1]] = [m2 + '°', 1, 'c'];
      var others = ['corrc', 'altintc', 'altextc', 'consecc'].filter(function (x) { return x !== ty + 'c'; });
      return { L: '3.3', f: TV({ th: th, lean: lean, par: false, a: a }), g: 'The two marked angles are ' + (ty === 'consec' ? m1 + '° and ' + m2 + '°' : 'both ' + m1 + '°') + '.', st: 'm ∥ n', i: RI[ty + 'c'], t: RT.par,
        wi: [RI.par].concat(others.map(function (x) { return RI[x]; })), wt: [RT[ty], RT.they, RT.perp, RT.supp],
        why: 'The marked angles are ' + PNAME[ty].toLowerCase().replace(/^a /, '') + ' (' + PWHY[ty].charAt(0).toLowerCase() + PWHY[ty].slice(1, -1) + '). You are PROVING m ∥ n, so use the converse: ' + RI[ty + 'c'] + ', then the lines are parallel. “If lines are parallel” would assume what you want to prove.' }; },
    // ---------- Unit 5: congruent triangles ----------
    function () { var k = pick(['SSS', 'SAS', 'SAS', 'ASA', 'AAS', 'HL']), ix = rint(0, SCASE[k].length - 1), c = SCASE[k][ix](), tri = c.tri || '△ABC and △DEF';
      var skip = { ASA: ['AAS'], AAS: ['ASA'] }[k] || (k === 'SAS' && ix === 3 ? ['HL', 'SSS'] : []), wi = ['SSS', 'SAS', 'ASA', 'AAS', 'HL'].filter(function (x) { return x !== k && skip.indexOf(x) < 0; }).map(function (x) { return RI[x.toLowerCase()]; });
      return { L: k === 'HL' || k === 'SSS' ? '5.5' : k === 'SAS' ? '5.3' : '5.6', f: c.f, g: 'The marks in the figure show what is given.', st: tri.replace(' and ', ' ≅ '), i: RI[k.toLowerCase()], t: RT.tri,
        wi: wi.concat([RI.ssa, RI.tri]), wt: [RT.cpctc, RT.oppA, RT.par, RT.supp], why: c.why + ' The THEN part is always “then the triangles are ≅.” CPCTC comes AFTER the triangles are proven ≅.' }; },
    function () { var parts = pick([['∠A', '∠D'], ['∠B', '∠E'], ['∠C', '∠F'], [ov('AB'), ov('DE')], [ov('BC'), ov('EF')], [ov('CA'), ov('FD')]]);
      return { L: '5.7', f: pair('ABC', 'DEF', pick(SHAPES), { flip: pick(['', 'h', 'r']), alt: 'Two triangles, ABC and DEF.' }), g: '△ABC ≅ △DEF.', st: parts[0] + ' ≅ ' + parts[1], i: RI.tri, t: RT.cpctc,
        wi: [RI.sas, RI.base, RI.vert, RI.sss], wt: [RT.tri, RT.oppA, RT.supp, RT.same], why: 'The triangles are already ≅, and ' + strip(parts[0]) + ' and ' + strip(parts[1]) + ' are matching parts (same place in the name △ABC ≅ △DEF). Corresponding Parts of Congruent Triangles are Congruent: CPCTC.' }; },
    function () { var h = rint(30, 50) / 10, P = rot({ A: [3, h], B: [0, 0], C: [6, 0] }, rint(-15, 15));
      return { L: '5.4', f: { alt: 'Triangle ABC. Sides AB and AC each have one tick mark.', P: P, s: ['ABCA'], tick: [['AB', 1], ['AC', 1]] }, g: ov('AB') + ' ≅ ' + ov('AC') + '.', st: '∠B ≅ ∠C', i: RI.base, t: RT.oppA,
        wi: [RI.basec, RI.tri, RI.vert, RI.sas], wt: [RT.oppS, RT.cpctc, RT.supp, RT.tri], why: 'Two sides of the triangle are ≅, so the angles across from them are ≅: the Base Angles Theorem. ∠B is across from AC, and ∠C is across from AB.' }; },
    function () { var h = rint(30, 50) / 10, P = rot({ A: [3, h], B: [0, 0], C: [6, 0] }, rint(-15, 15));
      return { L: '5.4', f: { alt: 'Triangle ABC. Angles B and C each have one arc.', P: P, s: ['ABCA'], ang: [['ABC', '', 1, 'b'], ['ACB', '', 1, 'b']] }, g: '∠B ≅ ∠C.', st: ov('AB') + ' ≅ ' + ov('AC'), i: RI.basec, t: RT.oppS,
        wi: [RI.base, RI.tri, RI.vert, RI.asa], wt: [RT.oppA, RT.cpctc, RT.segs, RT.tri], why: 'Two angles of the triangle are ≅, so the sides across from them are ≅: the Converse of the Base Angles Theorem.' }; },
    // ---------- Unit 6: bisectors ----------
    function () { var P = { A: [0, 0], M: [3, 0], B: [6, 0], P: [3, rint(30, 45) / 10], _q: [3, -1.2] };
      return { L: '6.1', f: { alt: 'Segment AB with midpoint M. A line goes straight up through M to point P, with a right-angle box at M. Segments PA and PB are drawn.', P: P, s: ['AMB', 'PA', 'PB'], l: ['P_q'], rt: ['PMB'], tick: [['AM', 1], ['MB', 1]] }, g: 'Line PM is the perpendicular bisector of ' + ov('AB') + '.', st: '<i>PA</i> = <i>PB</i>', i: RI.pb, t: RT.pb,
        wi: [RI.pbc, RI.mid, RI.base, RI.ab], wt: [RT.pbc, RT.segs, RT.oppA, RT.ab], why: 'P is on the perpendicular bisector, so it is the same distance from both endpoints: the Perpendicular Bisector Theorem. Its converse starts with “the same distance.”' }; },
    function () { var P = { A: [0, 0], B: [6, 0], P: [3, rint(30, 45) / 10] };
      return { L: '6.1', f: { alt: 'Segment AB and a point P above it. PA and PB each have one tick mark.', P: P, s: ['AB', 'PA', 'PB'], tick: [['PA', 1], ['PB', 1]] }, g: '<i>PA</i> = <i>PB</i>.', st: 'P is on the perpendicular bisector of ' + ov('AB') + '.', i: RI.pbc, t: RT.pbc,
        wi: [RI.pb, RI.base, RI.midc, RI.abc], wt: [RT.pb, RT.mid, RT.oppA, RT.abc], why: 'P is the same distance from A and B, so P is on the perpendicular bisector: the Converse of the Perpendicular Bisector Theorem.' }; },
    function () { var a = rint(0, 15), c = a + 2 * rint(25, 35), P = { B: [0, 0], A: polar(6, a), C: polar(6, c) }, d = (a + c) / 2; P.P = polar(4.2, d); P._d = polar(6.5, d); P.X = foot(P.P, P.B, P.A); P.Y = foot(P.P, P.B, P.C);
      return { L: '6.1', f: { alt: 'Angle ABC with a dashed bisector from B through point P. Segments PX and PY go from P straight to the two sides, with right-angle boxes at X and Y.', P: P, r: ['BA', 'BC'], s: [['B_d', 'dash'], 'PX', 'PY'], rt: ['BXP', 'BYP'], ang: [['ABP', '', 1, 'b'], ['PBC', '', 1, 'b']] }, g: 'P is on the bisector of ∠ABC. ' + ov('PX') + ' and ' + ov('PY') + ' are ⊥ to the sides.', st: '<i>PX</i> = <i>PY</i>', i: RI.ab, t: RT.ab,
        wi: [RI.pb, RI.abc, RI.mid, RI.base], wt: [RT.abc, RT.pb, RT.segs, RT.angs], why: 'A point on the angle bisector is the same distance from the two sides of the angle: the Angle Bisector Theorem. (The distance to a side is the ⊥ segment, like PX and PY.)' }; },
    // ---------- Unit 7: quadrilaterals ----------
    function () { var v = rint(0, 3), D = [
        ['p_sides', ov('AB') + ' ≅ ' + ov('DC'), RI.t_sides, [RT.p_angs, RT.p_diag, RT.pgram, RT.d_cong], 'opposite sides AB and DC are ≅'],
        ['p_angs', '∠DAB ≅ ∠BCD', RI.t_angs, [RT.p_sides, RT.p_diag, RT.pgram, RT.d_cong], 'opposite angles at A and C are ≅'],
        ['p_diag', ov('AE') + ' ≅ ' + ov('EC'), RI.t_diag, [RT.p_sides, RT.p_angs, RT.pgram, RT.d_cong], 'the diagonals bisect each other, so E cuts AC in half'],
        ['p_cons', 'm∠DAB + m∠ABC = 180°', RI.t_angs, [RT.p_sides, RT.p_diag, RT.pgram, RT.d_cong], 'consecutive angles (next to each other) add to 180°']][v];
      return { L: '7.2', f: quad('par', v === 2, { par: PARAR, alt: 'Parallelogram ABCD with both pairs of opposite sides marked parallel' + (v === 2 ? ', and diagonals AC and BD meeting at E.' : '.') }), g: 'ABCD is a parallelogram.', st: D[1], i: RI.pgram, t: RT[D[0]],
        wi: [D[2], RI.rect, RI.rhom, RI.kite], wt: D[3], why: 'Every parallelogram has this property: ' + D[4] + '. The tile “' + D[2] + '” is a way to PROVE a shape is a parallelogram: it goes the other way.' }; },
    function () { return { L: '7.3', f: quad('rect', true, { rt: ['DAB', 'ABC', 'BCD', 'CDA'], alt: 'Rectangle ABCD with four right-angle boxes and diagonals AC and BD meeting at E.' }), g: 'ABCD is a rectangle.', st: ov('AC') + ' ≅ ' + ov('BD'), i: RI.rect, t: RT.d_cong,
        wi: [RI.pgram, RI.rhom, RI.kite, RI.isot], wt: [RT.d_perp, RT.d_bisang, RT.p_diag, RT.p_sides], why: 'If rectangle, then the diagonals are ≅. A plain parallelogram does NOT have ≅ diagonals, so “If parallelogram” is not enough.' }; },
    function () { var v = rint(0, 1);
      return { L: '7.3', f: quad('rhom', true, { tick: [['AB', 1], ['BC', 1], ['CD', 1], ['DA', 1]], alt: 'Rhombus ABCD with all four sides marked congruent, and diagonals AC and BD meeting at E.' }), g: 'ABCD is a rhombus.', st: v ? '∠DAC ≅ ∠CAB' : ov('AC') + ' ⊥ ' + ov('BD'), i: RI.rhom, t: v ? RT.d_bisang : RT.d_perp,
        wi: [RI.pgram, RI.rect, RI.isot, RI.t_diag], wt: v ? [RT.d_perp, RT.p_diag, RT.p_angs, RT.d_cong] : [RT.d_cong, RT.p_diag, RT.d_bisang, RT.p_angs],
        why: v ? 'If rhombus, then the diagonals bisect the angles: diagonal AC cuts ∠DAB into two ≅ angles. A plain parallelogram’s diagonals do not do that.' : 'If rhombus, then the diagonals are ⊥. A plain parallelogram or a rectangle does not have ⊥ diagonals.' }; },
    function () { var v = rint(0, 1);
      return { L: '7.4', f: quad('kite', !v, { tick: [['AB', 1], ['AD', 1], ['BC', 2], ['DC', 2]], alt: 'Kite ABCD: AB and AD have one tick mark, and CB and CD have two tick marks' + (v ? '.' : '. Diagonals AC and BD meet at E.') }), g: 'ABCD is a kite.', st: v ? '∠ABC ≅ ∠ADC' : ov('AC') + ' ⊥ ' + ov('BD'), i: RI.kite, t: v ? RT.k_ang : RT.d_perp,
        wi: [RI.rhom, RI.pgram, RI.isot, RI.rect], wt: v ? [RT.p_angs, RT.d_perp, RT.oppA, RT.baseang] : [RT.d_cong, RT.p_diag, RT.k_ang, RT.d_bisang],
        why: v ? 'If kite, then one pair of opposite angles is ≅: the angles where a short side meets a long side (at B and D). Careful: “opposite angles are ≅” (both pairs) is a parallelogram property, and a kite is not a parallelogram.' : 'If kite, then the diagonals are ⊥. This kite is not a rhombus (its opposite sides are not ≅), so “If rhombus” does not fit.' }; },
    function () { var v = rint(0, 2), D = [['legs', ov('AD') + ' ≅ ' + ov('BC'), [RT.baseang, RT.d_cong, RT.trapang, RT.p_angs]], ['baseang', '∠DAB ≅ ∠ABC', [RT.legs, RT.d_cong, RT.trapang, RT.p_angs]], ['d_cong', ov('AC') + ' ≅ ' + ov('BD'), [RT.legs, RT.baseang, RT.trapang, RT.p_diag]]][v];
      return { L: '7.4', f: quad('isot', v === 2, { par: [['AB', 1], ['DC', 1]], alt: 'Isosceles trapezoid ABCD with bases AB and DC marked parallel' + (v === 2 ? ', and diagonals AC and BD meeting at E.' : '.') }), g: 'ABCD is an isosceles trapezoid with bases ' + ov('AB') + ' and ' + ov('DC') + '.', st: D[1], i: RI.isot, t: RT[D[0]],
        wi: [RI.trap, RI.pgram, RI.rect, RI.kite], wt: D[2], why: 'If isosceles trapezoid, then ' + RT[D[0]].replace(/^then /, '') + '. A plain trapezoid does not have to have this, so “If trapezoid” is not enough.' }; },
    function () { return { L: '7.4', f: quad('trap', false, { par: [['AB', 1], ['DC', 1]], alt: 'Trapezoid ABCD with bases AB and DC marked parallel. The legs AD and BC are different lengths.' }), g: 'ABCD is a trapezoid with bases ' + ov('AB') + ' and ' + ov('DC') + '.', st: 'm∠DAB + m∠ADC = 180°', i: RI.trap, t: RT.trapang,
        wi: [RI.pgram, RI.isot, RI.kite, RI.rect], wt: [RT.baseang, RT.legs, RT.d_cong, RT.p_angs], why: 'If trapezoid, then the upper and lower base angles along a leg are supplementary. ∠A and ∠D sit at the two ends of leg AD. This trapezoid is not isosceles, so base angles do not have to be ≅.' }; },
    function () { var v = rint(0, 3), ex = [
        { tick: [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]], alt: 'Quadrilateral ABCD: AB and DC have one tick mark, and AD and BC have two tick marks.', i: RI.t_sides, w: 'both pairs of opposite sides are marked ≅' },
        { ang: [['DAB', '', 1, 'b'], ['BCD', '', 1, 'b'], ['ABC', '', 2, 'a'], ['CDA', '', 2, 'a']], alt: 'Quadrilateral ABCD: the angles at A and C have one arc, and the angles at B and D have two arcs.', i: RI.t_angs, w: 'both pairs of opposite angles are marked ≅' },
        { tick: [['AE', 1], ['EC', 1], ['BE', 2], ['ED', 2]], alt: 'Quadrilateral ABCD with diagonals meeting at E. AE and EC have one tick mark, and BE and ED have two tick marks.', i: RI.t_diag, w: 'each diagonal is cut in half at E' },
        { tick: [['AB', 1], ['DC', 1]], par: [['AB', 1], ['DC', 1]], alt: 'Quadrilateral ABCD: AB and DC have one tick mark and matching parallel arrows.', i: RI.t_one, w: 'the same pair of sides (AB and DC) is marked both ≅ and ∥' }][v];
      var tests = [RI.t_sides, RI.t_angs, RI.t_diag, RI.t_one].filter(function (x) { return x !== ex.i; });
      return { L: '7.2', f: quad('par', v === 2, ex), g: 'The marks in the figure show what is given.', st: 'ABCD is a parallelogram.', i: ex.i, t: RT.pgram,
        wi: [RI.pgram].concat(tests), wt: [RT.p_sides, RT.p_angs, RT.p_diag, RT.par, RT.d_cong], why: 'The marks say ' + ex.w + ', and you want to PROVE it is a parallelogram, so the reason ends with “then parallelogram.” “If parallelogram” is backwards: it assumes what you are proving.' }; }
  ];
  function rbItem(c) {      // 4 IF tiles and 4 THEN tiles: the right one, the case's FIRST wrong tile (its converse or closest trap), and 2 more wrong ones
    function tiles(right, wrong) { var rest = []; wrong.slice(1).forEach(function (x) { if (x !== right && x !== wrong[0] && rest.indexOf(x) < 0) rest.push(x); });
      return shuffle([right, wrong[0]].concat(shuffle(rest).slice(0, 2))); }
    var I = tiles(c.i, c.wi), T = tiles(c.t, c.wt);
    return { L: c.L, f: c.f, g: c.g, st: c.st, I: I, T: T, ri: I.indexOf(c.i), rt: T.indexOf(c.t), why: c.why };
  }
  function rbReason(it) { return it.I[it.ri] + ', ' + it.T[it.rt] + '.'; }
  GAMES.reason = { title: 'Reason Builder', icon: '🧱', rounds: 10, secs: 45, group: 'warm',
    blurb: 'A marked figure shows a fact, and you build the reason from If and Then tiles (“If midpoint, then two ≅ segments”). Great practice for the gold Theorem Sheet on the final.',
    how: ['The board shows a figure, what is given, and a statement.', 'Build the reason: pick one IF tile and one THEN tile.', 'Each right tile is worth half a point. Watch out for converses: the right words in the wrong order!', 'Your team scores by how many of you build it right.'],
    deck: function (n) { var ks = []; while (ks.length < n) ks = ks.concat(shuffle(range(RCASE.length))); return ks.slice(0, n).map(function (k) { return rbItem(RCASE[k]()); }); },
    ask: function (it) { return { text: 'Given: ' + it.g + ' Statement: ' + it.st + '. Build the reason.', g: it.g, st: it.st, I: it.I, T: it.T, f: it.f }; },
    right: function (it, v) { if (!v) return 0; return (v.i === it.ri ? 0.5 : 0) + (v.t === it.rt ? 0.5 : 0); },
    label: function (it, v) { if (!v) return ''; return (v.i != null ? 'IF ' + LET[v.i] : '') + (v.i != null && v.t != null ? ' + ' : '') + (v.t != null ? 'THEN ' + (v.t + 1) : ''); },
    score: function (it, G, st) { var full = 0, half = 0, self = this; Object.keys(G.ans || {}).forEach(function (id) { var r = self.right(it, G.ans[id]); if (r >= 1) full++; else if (r > 0) half++; });
      var r = std(it, G, st); if (!G.solo) r.note = '🧱 ' + full + ' built the whole reason · ' + half + ' got half'; return r; },
    reveal: function (it) { return { ans: 'Reason: ' + rbReason(it), rule: strip(it.why), src: src(it.L) }; },
    board: function (it, el, G) {
      el.innerHTML = '<div class="small mute">🧱 Build the reason</div><div class="cgtwo cgtwo2"><div>' + figBox(it.f, 'cgsmall') + '</div><div><div class="cgpq"><b>Given:</b> ' + rich(it.g) + '<br><b>Statement:</b> <span class="rbst">' + rich(it.st) + '</span><br><b>Reason:</b> <i>If … , then … .</i></div>' +
        '<div class="rbcols"><div><h4>IF</h4>' + it.I.map(function (x, k) { return '<div class="rbt" data-i="' + k + '"><b>' + LET[k] + '.</b> ' + esc(x) + ',</div>'; }).join('') + '</div><div><h4>THEN</h4>' + it.T.map(function (x, k) { return '<div class="rbt" data-t="' + k + '"><b>' + (k + 1) + '.</b> ' + esc(x) + '.</div>'; }).join('') + '</div></div></div></div>' +
        '<p class="cgbig">📱 Pick one IF tile and one THEN tile on your device.</p>'; },
    showBoard: function (it, el, G) { var ci = {}, ct = {}, n = 0;
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id]; if (!v) return; n++; if (v.i != null) ci[v.i] = (ci[v.i] || 0) + 1; if (v.t != null) ct[v.t] = (ct[v.t] || 0) + 1; });
      function mark(sel, attr, right, cnt) { [].forEach.call(el.querySelectorAll(sel), function (d) { var k = +d.getAttribute(attr); d.className = 'rbt ' + (k === right ? 'ok' : 'dim'); if (!G.solo && cnt[k]) d.insertAdjacentHTML('beforeend', '<div class="cgtal"><i style="width:' + Math.round(100 * cnt[k] / Math.max(1, n)) + '%"></i><span>' + cnt[k] + ' picked</span></div>'); }); }
      mark('.rbt[data-i]', 'data-i', it.ri, ci); mark('.rbt[data-t]', 'data-t', it.rt, ct);
      el.insertAdjacentHTML('beforeend', '<div class="cgstamp ok" style="font-size:24px">🧱 ' + esc(rbReason(it)) + '</div>'); },
    pad: function (q, el, send, mine) { var v = mine && typeof mine === 'object' ? { i: mine.i, t: mine.t } : {};
      function draw() {
        el.innerHTML = figBox(q.f, 'cgpfig') + '<div class="cgpq"><b>Given:</b> ' + rich(q.g) + '<br><b>Statement:</b> ' + rich(q.st) + '</div>' +
          '<div class="small"><b>IF</b> (pick one)</div><div class="cgpad">' + q.I.map(function (x, k) { return '<button data-i="' + k + '"' + (v.i === k ? ' class="on"' : '') + '><b>' + LET[k] + '.</b> ' + esc(x) + ',</button>'; }).join('') + '</div>' +
          '<div class="small" style="margin-top:10px"><b>THEN</b> (pick one)</div><div class="cgpad">' + q.T.map(function (x, k) { return '<button data-t="' + k + '"' + (v.t === k ? ' class="on"' : '') + '><b>' + (k + 1) + '.</b> ' + esc(x) + '.</button>'; }).join('') + '</div>' +
          '<div class="rbbuilt" aria-live="polite">' + (v.i != null || v.t != null ? '🧱 ' + esc(v.i != null ? q.I[v.i] : 'If …') + ', ' + esc(v.t != null ? q.T[v.t] : 'then …') + '.' : '<span class="mute">Your reason shows here.</span>') + '</div>';
        [].forEach.call(el.querySelectorAll('[data-i]'), function (b) { b.onclick = function () { v.i = +b.getAttribute('data-i'); send({ i: v.i, t: v.t }); draw(); }; });
        [].forEach.call(el.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { v.t = +b.getAttribute('data-t'); send({ i: v.i, t: v.t }); draw(); }; });
      }
      draw(); } };

  function gOn(id) { try { return !window.ASLF || !window.ASLF.show || window.ASLF.show('games.' + id) !== false; } catch (e) { return true; } }      // Teacher Portal: a closed game leaves the menus
  var GROUPS = [['warm', '⚡ Quick warm-ups (5 to 10 minutes)', ['vault', 'tug', 'shortcut', 'reason']], ['big', '🎲 Strategy games', ['land', 'doctor', 'sticks', 'mquad']], ['skill', '🧗 Skill game', ['climb']]];



  // 🎯 Confidence: after every third round, students may say how sure they are before the answer shows. Optional, no points, anonymous.
  function cfRound(G) { return !!G.conf && (G.i + 1) % 3 === 0; }
  var CONF = [[1, '💪 I’m sure'], [2, '🤔 I think I’m right'], [3, '🎲 I’m guessing']];
  function teamMult(s, elig) { s.elig = elig; s.need = Math.ceil(elig / 2); s.den = Math.max(s.n, s.need); s.mult = s.den ? s.sum / s.den : 0; s.enough = s.n > 0 && s.n >= s.need; return s; }

  // =====================================================================================================
  // THE PROJECTOR (#class)
  // =====================================================================================================
  var H = null;
  function save(G) { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} }
  function load() { try { var G = JSON.parse(localStorage.getItem(KEY) || 'null'); return G && GAMES[G.gid] && now() - G.made < 7.5 * 3600e3 ? G : null; } catch (e) { return null; } }
  function stopHost() { if (!H) return; clearInterval(H.tick); clearInterval(H.ping); clearTimeout(H.soon); if (H.conn) H.conn.close(); H = null; }
  // =====================================================================================================
  // ✨ FX (2026-12-11, Colleen: "make the games more animated"): sounds (made in code, no files), timer ring, drumroll,
  // score count-ups, podium and confetti. Sound: on for the projector and solo, off on student devices unless they turn it on.
  // Everything respects "reduce motion" (CSS below and FX.calm).
  // =====================================================================================================
  var FX = (function () {
    var AC = null, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function key(role) { return 'aslcool-geometry-snd' + (role === 'p' ? '-p' : ''); }
    function on(role) { var v = localStorage.getItem(key(role)); return v == null ? role !== 'p' : v === '1'; }
    function ctx() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
    function tone(f, t0, d, type, vol, f2) { var c = ctx(); if (!c) return; var o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t0;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d);
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol || 0.2, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
      o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + d + 0.05); }
    function noise(t0, d, vol, roll) { var c = ctx(); if (!c) return; var n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
      for (var i = 0; i < n; i++) { var env = roll ? (0.35 + 0.65 * (i / n)) * (0.55 + 0.45 * Math.abs(Math.sin(i / c.sampleRate * 2 * Math.PI * 14))) : Math.pow(1 - i / n, 3); a[i] = (Math.random() * 2 - 1) * env; }
      var s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = roll ? 'lowpass' : 'highpass'; f.frequency.value = roll ? 900 : 3000;
      g.gain.value = vol || 0.25; s.buffer = b; s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime + t0); }
    var SOUNDS = {
      tick: function () { tone(1250, 0, 0.05, 'square', 0.06); },
      pop: function () { tone(520, 0, 0.08, 'sine', 0.12, 900); },
      drum: function () { noise(0, 1.15, 0.35, true); tone(110, 1.15, 0.35, 'sine', 0.35, 55); noise(1.15, 0.6, 0.18, false); },
      ding: function () { tone(1046, 0, 0.18, 'triangle', 0.22); tone(1318, 0.12, 0.35, 'triangle', 0.22); },
      buzz: function () { tone(150, 0, 0.32, 'sawtooth', 0.12, 110); },
      reveal: function () { tone(784, 0, 0.12, 'triangle', 0.18); tone(1046, 0.1, 0.25, 'triangle', 0.18); },
      fanfare: function () { [523, 659, 784, 1046].forEach(function (f, k) { tone(f, k * 0.14, k === 3 ? 0.7 : 0.18, 'triangle', 0.2); }); tone(1318, 0.56, 0.7, 'triangle', 0.12); },
      slam: function () { tone(90, 0, 0.25, 'sine', 0.4, 45); noise(0, 0.15, 0.2, false); }
    };
    function snd(kind, role) { if (!on(role) || !SOUNDS[kind]) return; try { SOUNDS[kind](); } catch (e) {} }
    function btn(role) { return '<button class="cgsnd" data-role="' + (role || '') + '" aria-pressed="' + on(role) + '" title="Sound on or off">' + (on(role) ? '🔊' : '🔇') + '</button>'; }
    function wire(root) { [].forEach.call((root || document).querySelectorAll('.cgsnd'), function (b) { b.onclick = function () { var r = b.getAttribute('data-role'), v = !on(r); localStorage.setItem(key(r), v ? '1' : '0'); b.textContent = v ? '🔊' : '🔇'; b.setAttribute('aria-pressed', v); if (v) snd('pop', r); }; }); }
    function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
    function drum(stage, cb, short) {      // a beat of suspense before the answer
      if (calm || !stage) { cb(); return; }
      snd(short ? 'pop' : 'drum');
      var o = document.createElement('div'); o.className = 'cgdrum'; o.innerHTML = '<div class="d">🥁</div><b>' + (short ? 'Checking…' : 'And the answer is…') + '</b>';
      stage.style.position = 'relative'; stage.appendChild(o);
      setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); cb(); }, short ? 450 : 1300);
    }
    function count(el, from, to, ms) {      // number roll-up
      if (calm || from === to) { el.textContent = to; return; }
      var t0 = performance.now(); (function step(t) { var k = Math.min(1, (t - t0) / (ms || 900)), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(t0);
    }
    function confetti(ms) {
      if (calm) return; var cv = document.createElement('canvas'), W = innerWidth, Hh = innerHeight, c = cv.getContext('2d'), P = [], cols = ['#ef5b5b', '#4ab0f5', '#3ecf7a', '#f5c537', '#a685f2', '#ff9a3c', '#ffffff'];
      cv.width = W; cv.height = Hh; cv.className = 'cgconf'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
      for (var i = 0; i < 160; i++) P.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: Hh * 0.35, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 4, s: 6 + Math.random() * 7, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length] });
      var t0 = performance.now(), end = ms || 3500;
      (function frame(t) { c.clearRect(0, 0, W, Hh); var k = t - t0;
        P.forEach(function (p) { p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; c.save(); c.globalAlpha = Math.max(0, 1 - k / end); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore(); });
        if (k < end) requestAnimationFrame(frame); else cv.remove(); })(t0);
    }
    function flip(box, sel, fn) {      // smooth re-ordering (team list): record, change, animate from old spots
      var old = {}; [].forEach.call(box.querySelectorAll(sel), function (x) { old[x.getAttribute('data-t')] = x.getBoundingClientRect().top; });
      fn();
      if (calm) return; [].forEach.call(box.querySelectorAll(sel), function (x) { var o = old[x.getAttribute('data-t')]; if (o == null) return; var d = o - x.getBoundingClientRect().top; if (!d) return;
        x.style.transition = 'none'; x.style.transform = 'translateY(' + d + 'px)'; requestAnimationFrame(function () { requestAnimationFrame(function () { x.style.transition = 'transform .6s cubic-bezier(.2,.8,.3,1)'; x.style.transform = ''; }); }); });
    }
    function podium(G, unit) {      // final scores
      var order = G.score.map(function (s, t) { return t; }).sort(function (a, b) { return G.score[b] - G.score[a]; }), top = order.slice(0, 3), max = Math.max(1, G.score[order[0]]);
      var slots = [top[1], top[0], top[2]], H = [150, 210, 110], medal = ['🥈', '🥇', '🥉'];
      return '<div class="cgpod">' + slots.map(function (t, k) { if (t == null) return '<div></div>'; return '<div class="col" style="--c:' + TEAMS[t][1] + ';--h:' + Math.max(60, Math.round(H[k] * (0.55 + 0.45 * G.score[t] / max))) + 'px;--d:' + [0.6, 1.2, 0][k] + 's"><div class="who"><span class="m">' + medal[k] + '</span><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><span class="n">' + G.score[t] + (unit || '') + '</span></div><div class="blk">' + [2, 1, 3][k] + '</div></div>'; }).join('') + '</div>' +
        order.slice(3).map(function (t, k) { return '<div class="cgteam" style="--c:' + TEAMS[t][1] + ';max-width:520px;margin:8px auto"><span>' + (k + 4) + '.</span><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><span class="pts">' + G.score[t] + (unit || '') + '</span></div>'; }).join('');
    }
    return { snd: snd, btn: btn, wire: wire, buzz: buzz, drum: drum, count: count, confetti: confetti, flip: flip, podium: podium, calm: calm };
  })();
  function snap(G) { return JSON.parse(JSON.stringify({ score: G.score, stab: G.stab, pos: G.pos, won: G.won, own: G.own, laws: G.laws })); }      // the state before a reveal, so boards can animate the change
  function was(G) { return G.phase === 'show' && G.snap ? G.snap : null; }
  function wide(main, on) { main.style.maxWidth = on ? '1500px' : ''; }

  // 📊 Class results: the projector keeps a tally of each round as it is revealed. No names, nothing sent anywhere, gone when the game is closed.
  function qText(gid, it) { return String(GAMES[gid].ask(it).text || '').replace(/<br>/g, ' ').replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, ''); }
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
    if (g.showBoard) { var keep = G.phase; G.phase = 'show'; try { g.showBoard(it, b, G); } catch (e) {} G.phase = keep; }
    var w = topWrong(r);
    b.insertAdjacentHTML('beforeend', '<div class="fb ok" style="margin-top:12px"><div class="cgbig"><b>' + esc(r.res.ans) + '</b></div>' + (r.res.rule ? '<div>' + esc(r.res.rule) + '</div>' : '') + ref(r.res.src) +
      '<div class="cgbig" style="margin-top:8px">' + pc(r.sum, r.n) + '% of the class got it right (' + Math.round(r.sum) + ' of ' + r.n + ').' + (w ? ' Most common wrong answer: <b>' + esc(w.a) + '</b> (' + w.p + '%).' : '') + '</div>' + spread(r) + '</div>');
    ov.querySelector('#cgovx').onclick = function () { ov.remove(); };
  }

  function host(main) {
    css(); stopHost(); wide(main, true);
    var old = load();
    main.innerHTML = '<div class="crumbs"><a class="back" href="#/">← Home</a></div><div class="card"><h2>👥 Class games</h2><p>For the whole class, on the projector. Students join on their Chromebooks or phones at <b>asl.cool/geometry</b> › <b>🙋 Join a class game</b>, with the code this screen shows. No sign-in and no names: everyone is put on a color team.</p>' +
      (old ? '<div class="fb ok" style="margin-bottom:12px"><b>A game is still open:</b> ' + GAMES[old.gid].icon + ' ' + esc(GAMES[old.gid].title) + ' · code ' + esc(old.code) + ' · ' + (old.phase === 'lobby' ? 'waiting to start' : old.phase === 'end' ? 'finished' : 'round ' + (old.i + 1) + ' of ' + old.deck.length) + '<div class="row" style="margin-top:8px"><button class="btn primary" id="cgcont">▶ Go back to it</button><button class="btn" id="cgdrop">✖ Close it</button></div></div>' : '') +
      GROUPS.map(function (gr) { var ids = gr[2].filter(gOn); if (!ids.length) return ''; return '<h3 style="margin:14px 0 8px">' + gr[1] + '</h3><div class="cgcards">' + ids.map(function (id) { var g = GAMES[id]; return '<button class="cgcard" data-g="' + id + '">' + gart(id) + '<b>' + g.icon + ' ' + esc(g.title) + '</b>' + esc(g.blurb) + (g.teams ? '<div class="small" style="margin-top:6px">👥 Always ' + g.teams + ' teams</div>' : '') + '</button>'; }).join('') + '</div>'; }).join('') +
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
    main.innerHTML = '<div class="cgbar"><span style="font-size:28px">' + g.icon + '</span><b style="font-size:22px">' + esc(g.title) + '</b><span class="small">Join at <b>asl.cool/geometry</b> › 🙋 Join a class game · code</span><span class="cgcode">' + esc(G.code) + '</span>' +
      '<span class="grow"></span><span id="cgnet" class="small">…</span><span id="cgcount" class="small"></span>' + FX.btn() + '<span class="cgring off" id="cgring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="bg" r="19" cx="22" cy="22"/><circle class="fg" r="19" cx="22" cy="22" pathLength="100" stroke-dasharray="100 100"/></svg><span class="cgtime" id="cgtime"></span></span></div>' +
      '<div class="cg"><div class="stage" id="cgstage"></div><div class="side"><div id="cgteams" style="display:grid;gap:8px"></div><div id="cgctl" style="display:grid;gap:8px"></div></div></div>';
    var stage = main.querySelector('#cgstage'); FX.wire(main);
    H.conn = Conn(wsUrl(G.code, 'role=host&k=' + G.k), onMsg, function (up) { var n = main.querySelector('#cgnet'); if (n) n.innerHTML = up ? '🟢 connected' : '🟠 reconnecting…'; if (up) publish(); });
    function onMsg(m) {
      if (m.t === 'roster') { H.on = m.on || {}; (m.ids || []).forEach(assign); if (m.r != null && m.r === rkey() && m.ans) Object.keys(m.ans).forEach(function (id) { G.ans[id] = g.stamp ? g.stamp(m.ans[id], G.ans[id], G) : m.ans[id]; }); save(G); publish(); side(); }
      if (m.t === 'join') { H.on[m.id] = 1; if (assign(m.id)) { save(G); publish(); } side(); }
      if (m.t === 'left') { delete H.on[m.id]; side(); }
      if (m.t === 'ans' && m.r === rkey() && G.phase === 'ask') { G.lk = G.lk || {}; G.cf = G.cf || {};
        if (m.v && m.v._lk) { G.lk[m.id] = 1; G.cf[m.id] = m.v._cf || 0; m.v = m.v._v; } else if (G.lk[m.id]) return;
        if (g.stamp) m.v = g.stamp(m.v, G.ans[m.id], G);      // a game can add what only the projector knows (Mystery Quadrilateral: how many clues were open)
        G.ans[m.id] = m.v; if (G.t0) (G.atm = G.atm || {})[m.id] = now() - G.t0; save(G); side(); }
      if (m.t === 'over') { localStorage.removeItem(KEY); stage.innerHTML = '<p>This game was closed.</p><a class="btn primary" href="#/class">New game</a>'; }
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
      if (q && g.pubx) g.pubx(q, G);
      H.conn.send({ a: 'pub', s: { r: G.phase === 'lobby' || G.phase === 'end' ? G.code + '-' + G.phase : rkey(), g: G.gid, ph: G.phase, open: G.phase === 'ask', ends: G.ends || 0, secs: G.secs, n: G.i + 1, of: G.deck.length,
        q: q, res: G.phase === 'show' ? G.res : null, nt: G.nt, teamOf: G.teamOf, score: G.score, cf: G.phase === 'ask' && G.cfRound ? 1 : 0 } });
    }
    function side() {
      var tb = main.querySelector('#cgteams'); if (!tb) return;
      var mem = G.score.map(function () { return []; }); Object.keys(G.teamOf).forEach(function (id) { mem[G.teamOf[id]].push(id); });
      var order = G.score.map(function (s, t) { return t; }); if (G.phase !== 'lobby') order.sort(function (a, b) { return G.score[b] - G.score[a]; });
      var html = order.map(function (t) { var on = mem[t].filter(function (id) { return H.on[id]; });
        var out = (G.out || [])[t] || 0, canFix = G.phase === 'show';
        return '<div class="cgteam" data-t="' + t + '" style="--c:' + TEAMS[t][1] + '"><div><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><div class="sub">' + on.length + ' playing' + (out ? ' · 📵 ' + out + ' device' + (out > 1 ? 's' : '') + ' out' : '') + '</div>' +
          (canFix ? '<div class="sub cgout" title="A device that is stuck or broken: leave it out of the team count from the next round">📵 <button data-out="' + t + '" data-d="-1" aria-label="One fewer device out">−</button> <button data-out="' + t + '" data-d="1" aria-label="One more device out">+</button></div>' : '') +
          (G.phase === 'ask' ? '<div class="cgdots">' + on.map(function (id) { return '<i' + (G.ans[id] !== undefined ? ' class="y"' : '') + '></i>'; }).join('') + '</div>' : '') + '</div><span class="pts" data-t="' + t + '">' + G.score[t] + '</span></div>'; }).join('');
      FX.flip(tb, '.cgteam', function () { tb.innerHTML = html; });
      var sh = H.shown || G.score.slice(); [].forEach.call(tb.querySelectorAll('.pts[data-t]'), function (p) { var t = +p.getAttribute('data-t'), d = G.score[t] - (sh[t] || 0); if (!d) return; FX.count(p, sh[t] || 0, G.score[t]); p.parentNode.insertAdjacentHTML('beforeend', '<span class="cgplus' + (d < 0 ? ' neg' : '') + '">' + (d > 0 ? '+' : '') + d + '</span>'); p.parentNode.classList.add('gain'); }); H.shown = G.score.slice();
      [].forEach.call(tb.querySelectorAll('[data-out]'), function (b) { b.onclick = function () { var t = +b.getAttribute('data-out'); G.out = G.out || G.score.map(function () { return 0; });
        var on = online().filter(function (id) { return G.teamOf[id] === t; }).length; G.out[t] = Math.max(0, Math.min(on, (G.out[t] || 0) + +b.getAttribute('data-d'))); save(G); side(); }; });
      var on = online(), done = on.filter(function (id) { return G.ans[id] !== undefined; }).length;
      main.querySelector('#cgcount').textContent = G.phase === 'ask' ? '✋ ' + done + ' of ' + on.length + ' answered' : '👥 ' + on.length + ' playing';
      if (G.phase === 'ask' && g.live) g.live(G, stage);
      if (G.phase === 'ask' && on.length && done >= on.length && !H.soon) { H.soon = setTimeout(function () { H.soon = null; if (G.phase === 'ask' && online().every(function (id) { return G.ans[id] !== undefined; })) reveal(); }, 1500); }
    }
    function ctl(html) { main.querySelector('#cgctl').innerHTML = html; }
    function draw() {
      var it = G.deck[G.i]; stage.classList.toggle('cgshow', G.phase === 'show');
      if (G.phase === 'lobby') {
        stage.innerHTML = '<div style="text-align:center"><div class="cgq">Join the game!</div><p class="cgbig">On a Chromebook or phone, go to</p><div style="font-size:48px;font-weight:900">asl.cool/geometry</div><p class="cgbig">and tap <b>🙋 Join a class game</b>. The code is</p><div class="cgcode" style="font-size:90px">' + esc(G.code) + '</div>' +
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
        stage.innerHTML = '<div style="text-align:center"><div class="cgq">🏆 Final scores</div>' + FX.podium(G, '') + '</div>';
        if (!G.cheered && G.view !== 'stats') { G.cheered = 1; save(G); FX.snd('fanfare'); setTimeout(function () { FX.confetti(); }, 1300); }
        if (G.view === 'stats') { stage.innerHTML = statsHtml(G); [].forEach.call(stage.querySelectorAll('[data-st]'), function (b) { b.onclick = function () { statsShow(G, +b.getAttribute('data-st')); }; }); }
        ctl((G.view === 'stats' ? '<button class="btn primary" id="cgview">🏆 Final scores</button>' : '<button class="btn primary" id="cgview">📊 Class results</button>') + '<a class="btn" href="#/class">🎮 Play another game</a><button class="btn" id="cgend">✖ Close the game</button>');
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
      G.snap = snap(G);
      var sc = g.score(it, G, st, G.i + 1 >= G.deck.length);
      sc.pts.forEach(function (p, t) { G.score[t] = Math.max(0, G.score[t] + p); });
      var rv = g.reveal(it), rs = { i: G.i, on: online().length, n: 0, sum: 0, team: G.score.map(function () { return [0, 0]; }), el: (G.elig || []).slice(), wrong: {}, pick: {}, good: {}, tm: [], cfa: !!G.cfRound, cfn: 0, cfk: { rh: 0, ru: 0, wh: 0, wu: 0 }, res: { ans: rv.ans, rule: rv.rule || '', src: rv.src || '' } };
      Object.keys(ok).forEach(function (id) { var t = G.teamOf[id], r = ok[id]; rs.n++; rs.sum += r; rs.team[t][0] += r; rs.team[t][1]++; if (G.atm && G.atm[id] != null) rs.tm.push(G.atm[id]);
        var c = (G.cf || {})[id]; if (G.cfRound && c) { rs.cfn++; rs.cfk[(r >= 1 ? 'r' : 'w') + (c === 1 ? 'h' : 'u')]++; }
        var L = ansLabel(G.gid, it, G.ans[id]); if (L) { rs.pick[L] = (rs.pick[L] || 0) + 1; if (r >= 1) rs.good[L] = 1; } if (r < 1 && L) rs.wrong[L] = (rs.wrong[L] || 0) + 1; });
      G.stats = (G.stats || []).filter(function (x) { return x.i !== G.i; }).concat([rs]);
      G.res = { ok: ok, ans: rv.ans, rule: rv.rule, src: rv.src, pts: sc.pts, note: sc.note || '' };
      G.phase = 'show'; save(G); FX.drum(stage, function () { if (!H || H.G !== G) return; draw(); publish(); FX.snd('reveal'); });
    }
    function next() { G.i++; if (G.i >= G.deck.length) { G.phase = 'end'; save(G); draw(); publish(); return; } ask(); }
    H.tick = setInterval(function () {
      var tm = main.querySelector('#cgtime'); if (!tm) { stopHost(); return; }
      var rg = main.querySelector('#cgring'), fg = rg && rg.querySelector('.fg');
      if (G.phase === 'ask') { var ms = Math.max(0, G.ends - now()), left = Math.ceil(ms / 1000); tm.textContent = left; tm.classList.toggle('low', left <= 5);
        if (rg) { rg.classList.remove('off'); rg.classList.toggle('low', left <= 5); fg.setAttribute('stroke-dasharray', Math.max(0, Math.min(100, 100 * ms / (G.secs * 1000))).toFixed(1) + ' 100'); }
        if (g.tick && g.tick(G, stage)) { save(G); publish(); }      // a game that changes during the round (Mystery Quadrilateral opens clues) tells the pads
        if (left <= 5 && left > 0 && H.lastTick !== left) { H.lastTick = left; FX.snd('tick'); } if (left <= 0) reveal(); } else { tm.textContent = ''; if (rg) rg.classList.add('off'); }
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
    main.innerHTML = '<div class="crumbs"><a class="back" href="#/">← Home</a></div><div class="card cgp"><h2>🙋 Join a class game</h2><p>Type the 5-digit code on the board.</p><form id="cgjf" class="row"><input id="cgjc" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" value="' + esc(code) + '" style="font-size:36px;font-weight:900;letter-spacing:8px;width:220px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:var(--ink)" aria-label="Game code">' +
      '<button class="btn primary" style="font-size:20px">Join ➜</button></form><div id="cgjerr" class="small" style="margin-top:8px" role="status"></div><p class="small">No sign-in and no names. You’ll be put on a color team.</p></div>';
    var inp = main.querySelector('#cgjc');
    main.querySelector('#cgjf').onsubmit = function (e) { e.preventDefault(); var c = inp.value.replace(/\D/g, ''); if (c.length !== 5) { main.querySelector('#cgjerr').textContent = 'The code has 5 numbers.'; return; }
      main.querySelector('#cgjerr').textContent = 'Looking for the game…';
      api(c, 'peek').then(function (j) { if (j.ok) { history.replaceState(null, '', '#/join?c=' + c); play(main, c); } else main.querySelector('#cgjerr').textContent = '⚠ No game with that code. Check the board and try again.'; })
        .catch(function () { main.querySelector('#cgjerr').textContent = '⚠ Could not reach asl.cool. Check the internet.'; }); };
    if (code.length === 5 && /[?&]c=/.test(location.hash)) main.querySelector('#cgjf').onsubmit({ preventDefault: function () {} }); else inp.focus();
  }
  function play(main, code) {
    var tok = localStorage.getItem(TOKK); if (!tok) { tok = hex(24); localStorage.setItem(TOKK, tok); }
    P = { me: null, s: null, r: null, mine: undefined, ends: 0 };
    main.innerHTML = '<div class="cgp"><div class="cgban" id="cgban" style="background:var(--card2);color:var(--ink)">⏳ Joining…</div><div class="card" id="cgbody"><p>Connecting…</p></div><p class="small" style="text-align:center">Game ' + esc(code) + ' · <span id="cgnet">…</span> · ' + FX.btn('p') + '</p></div>'; FX.wire(main);
    var body = main.querySelector('#cgbody');
    P.conn = Conn(wsUrl(code, 'role=p&tok=' + tok), function (m) {
      if (m.t === 'me') { P.me = m.id; }
      if (m.t === 's') { render(m.s); }
      if (m.t === 'got' && P.s && m.r === P.s.r) { P.mine = m.v; if (m.v && m.v._lk && P.s.ph === 'ask') { lockedView(P.s); return; } var g = main.querySelector('#cgsent'), gm = GAMES[P.s.g]; if (g) g.textContent = gm && gm.sent ? gm.sent : '✓ Sent! You can change it until time is up.'; }
      if (m.t === 'over') { body.innerHTML = '<p>The game is over. Thanks for playing! 🏛️</p><a class="btn" href="#/">🏠 Home</a>'; main.querySelector('#cgban').textContent = '🏁 Game over'; }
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
      if (!newRound && s.ph === 'ask') { if (g && g.step) { var pe = body.querySelector('#cgpad'); if (pe) g.step(s.q, pe); } return; }      // same round, new state (a clue opened)
      if (s.ph === 'lobby') body.innerHTML = '<div class="cgres">' + (g ? g.icon + ' ' + esc(g.title) : '') + '</div><p style="text-align:center">You’re in! 👀 Look at the board. The game starts soon.</p>' + (g ? '<ol class="small">' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '');
      else if (s.ph === 'ask' && g) { body.innerHTML = '<div class="small">Round ' + s.n + ' of ' + s.of + '</div><div id="cgpad"></div><div class="cgsent" id="cgsent" role="status"></div>';
        var mine = P.mine && P.mine._lk ? P.mine._v : P.mine;
        if (P.mine && P.mine._lk) lockedView(s); else {
        g.pad(s.q, body.querySelector('#cgpad'), function (v) { FX.snd('pop', 'p'); P.conn.send({ a: 'ans', r: s.r, v: v }); var x = body.querySelector('#cgsent'); if (x) x.textContent = 'Sending…'; }, mine, t, P.me);
        if (s.cf) { var lb = document.createElement('div'); lb.className = 'row'; lb.style.marginTop = '12px'; lb.innerHTML = '<button class="btn primary" id="cglock">🔒 Lock in my answer</button><span class="small grow">Then you can say how sure you are (optional).</span>'; body.appendChild(lb);
          body.querySelector('#cglock').onclick = function () { if (P.mine === undefined) { var x = body.querySelector('#cgsent'); if (x) x.textContent = 'Pick an answer first.'; return; }
            var v = P.mine && P.mine._lk ? P.mine._v : P.mine; P.mine = { _v: v, _cf: 0, _lk: 1 }; P.conn.send({ a: 'ans', r: s.r, v: P.mine }); lockedView(s); }; } } }
      else if (s.ph === 'show' && s.res) { var ok = s.res.ok ? s.res.ok[P.me] : undefined;
        body.innerHTML = '<div class="cgres ' + (ok >= 1 ? 'yay' : ok === undefined ? '' : 'nah') + '">' + (ok === undefined ? '⏰ You didn’t answer this one.' : ok >= 1 ? '✅ You got it!' : ok > 0 ? '🟡 ' + Math.round(ok * 100) + '% right' : '❌ Not this time') + '</div><div class="fb ' + (ok >= 1 ? 'ok' : 'no') + '"><b>' + esc(s.res.ans) + '</b>' + (s.res.rule ? '<div>' + esc(s.res.rule) + '</div>' : '') + ref(s.res.src) + '</div>' +
          (g && g.after ? g.after(s, P.me) : '') +
          (t != null ? '<p style="text-align:center;font-size:20px">Your team: <b>' + (s.res.pts[t] >= 0 ? '+' : '') + s.res.pts[t] + '</b></p>' : '') + '<p class="small" style="text-align:center">👀 Look at the board.</p>'; if (P.fx !== s.r + 'show') { P.fx = s.r + 'show'; if (ok >= 1) { FX.snd('ding', 'p'); FX.buzz(40); } else if (ok !== undefined) { FX.snd('buzz', 'p'); FX.buzz([90, 60, 90]); } } }
      else if (s.ph === 'end') { var order = s.score.map(function (x, k) { return k; }).sort(function (a, b) { return s.score[b] - s.score[a]; }), place = t != null ? order.indexOf(t) : -1;
        body.innerHTML = '<div class="cgres">' + (place === 0 ? '🏆 Your team won!' : place > 0 ? ['', '🥈 2nd place!', '🥉 3rd place!'][place] || ('Your team came in ' + (place + 1) + 'th.') : '🏁 Game over') + '</div>' + order.map(function (k, n) { return '<div>' + (n + 1) + '. ' + teamChip(k) + ' · ' + s.score[k] + '</div>'; }).join('') + '<p class="small" style="margin-top:10px">Thanks for playing!</p>'; if (P.fx !== 'end') { P.fx = 'end'; if (place === 0) { FX.confetti(); FX.snd('fanfare', 'p'); } } }
      else body.innerHTML = '<p>👀 Look at the board…</p>';
    }
  }
  // =====================================================================================================
  // 🎮 SOLO MODE (2026-12-11, Colleen: "students should also be able to play games solo"). The same games, one player,
  // no timer, no room and nothing sent anywhere. The player is a team of one, so team rules (bets, bids, claims) still work.
  // Best scores stay on this device (SOLOK).
  // =====================================================================================================
  var SOLOK = 'aslcool-geometry-solo', SOLO_SKIP = {};
  var SOLO_NOTE = { vault: 'Secret 💎 diamond rounds still count double.', tug: 'You pull for Red every round. Answer quickly for a small speed bonus.', shortcut: 'You start with 10 chips. Bet more when you are sure.', land: 'Test one point in each choice before you pick.', doctor: 'Find the line with the wrong reason, or say it has no mistake.', sticks: 'Your score is the perimeter of every real triangle you make.', climb: 'Bank often to keep your points safe, or keep climbing for bigger ones.', mquad: 'No timer: you choose when to show the next clue. Check early for more points, or show more clues to play it safe.', reason: 'Pick one IF tile and one THEN tile. Each right tile is worth half a point.' };
  function soloBest() { try { return JSON.parse(localStorage.getItem(SOLOK) || '{}'); } catch (e) { return {}; } }
  function soloIds() { var out = []; GROUPS.forEach(function (gr) { gr[2].forEach(function (id) { if (!SOLO_SKIP[id] && gOn(id)) out.push(id); }); }); return out; }
  function solo(main, gid) {
    css(); stopHost(); stopPlayer(); wide(main, true);
    gid = gid || (/^#\/?solo\/(\w+)/.exec(location.hash) || [])[1];
    var best = soloBest();
    if (!gid || !GAMES[gid] || SOLO_SKIP[gid]) {
      main.innerHTML = '<div class="crumbs"><a class="back" href="#/">← Home</a></div><div class="card"><h2>🎮 Play solo</h2><p>The class games, just for you. No timer and no code: take your time, read every explanation, and try to beat your best score.</p>' +
        GROUPS.map(function (gr) { var ids = gr[2].filter(function (id) { return !SOLO_SKIP[id] && gOn(id); }); if (!ids.length) return ''; return '<h3 style="margin:14px 0 8px">' + gr[1].replace(/\s*\(.*\)/, '') + '</h3><div class="cgcards">' + ids.map(function (id) { var g = GAMES[id], b = best[id]; return '<a class="cgcard" href="#/solo/' + id + '">' + gart(id) + '<b>' + g.icon + ' ' + esc(g.title) + '</b>' + esc(g.blurb) + (b ? '<div class="small" style="margin-top:6px">⭐ Your best: ' + b.s + ' (' + b.p + '% right)</div>' : '') + '</a>'; }).join('') + '</div>'; }).join('') + '</div>';
      return;
    }
    var g = GAMES[gid], ro = g.roundsOpts || [5, g.rounds, 10].filter(function (v, k, a) { return a.indexOf(v) === k; }).sort(function (x, y) { return x - y; });
    var intro = function () {
      main.innerHTML = '<div class="crumbs"><a class="back" href="#/solo">← Solo games</a></div><div class="card cgp" style="max-width:820px;margin:0 auto"><h2>' + g.icon + ' ' + esc(g.title) + ' <span class="small">solo</span></h2><p>' + esc(g.blurb) + '</p>' +
        (SOLO_NOTE[gid] ? '<div class="fb">🎮 <b>Solo:</b> ' + esc(SOLO_NOTE[gid]) + '</div>' : '') + '<h3>How to play</h3><ol>' + g.how.map(function (x) { return '<li>' + esc(x.replace(/ on your device/gi, '').replace(/ by how many of you get it right/gi, ' when you get it right').replace(/(y)our team(’s|'s)/gi, function (m, y) { return y + 'our'; }).replace(/(y)our team/gi, function (m, y) { return y === 'Y' ? 'You' : 'you'; })) + '</li>'; }).join('') + '</ol>' +
        '<div class="cgrow"><h4>How many rounds?</h4><div class="cgseg" id="soro">' + ro.map(function (n) { return '<button data-n="' + n + '"' + (n === g.rounds ? ' class="on"' : '') + '>' + n + '</button>'; }).join('') + '</div></div>' +
        (best[gid] ? '<p>⭐ Your best: <b>' + best[gid].s + '</b> (' + best[gid].p + '% right)</p>' : '') + '<button class="btn primary" id="sogo" style="font-size:20px;width:100%">▶ Start</button></div>';
      var n = g.rounds; [].forEach.call(main.querySelectorAll('#soro [data-n]'), function (b) { b.onclick = function () { n = +b.getAttribute('data-n'); [].forEach.call(main.querySelectorAll('#soro [data-n]'), function (x) { x.classList.toggle('on', x === b); }); }; });
      main.querySelector('#sogo').onclick = function () { start(n); };
    };
    var G, cur;
    function start(n) {
      var nt = g.teams || 1;
      G = { gid: gid, solo: 1, deck: g.deck(n), i: 0, score: range(nt).map(function () { return 0; }), teamOf: { me: 0 }, nt: nt, ans: {}, right: 0, phase: 'ask' };
      if (g.init) g.init(G);
      ask();
    }
    function frame(inner) {
      main.innerHTML = '<div class="crumbs"><a class="back" href="#/solo">← Solo games</a></div><div class="cgsolo"><div class="cgban" style="background:var(--purple);color:#111"><span>' + g.icon + '</span><span class="grow">' + esc(g.title) + ' · round ' + (G.i + 1) + ' of ' + G.deck.length + '</span><span>⭐ <b id="sosc">' + G.score[0] + '</b></span>' + FX.btn() + '</div>' + inner + '</div>'; FX.wire(main);
    }
    function tidy(b) {
      [].forEach.call(b.querySelectorAll('p.cgbig'), function (x) { if (/📱/.test(x.textContent)) x.remove(); });
      [].forEach.call(b.querySelectorAll('.cglive'), function (x) { x.remove(); });
    }
    function ask() {
      G.phase = 'ask'; G.ans = {}; cur = undefined; G.t0 = now(); G.secs = g.secs;
      var it = G.deck[G.i], q = g.ask(it);
      if (g.pubx) g.pubx(q, G);
      frame('<div class="cgsolob"><div class="card stage" id="sob"></div><div class="card" id="sop"><div id="cgpad"></div><button class="btn primary" id="sochk" style="width:100%;font-size:20px;margin-top:12px" disabled>✔ Check my answer</button></div></div>');
      var b = main.querySelector('#sob'); g.board(it, b, G); tidy(b);
      var chk = main.querySelector('#sochk');
      g.pad(q, main.querySelector('#cgpad'), function (v) { cur = v; chk.disabled = false; }, undefined, 0, 'me');
      chk.onclick = function () { if (cur === undefined) return; chk.disabled = true; FX.drum(main.querySelector('#sop'), check, true); };
    }
    function check() {
      if (cur === undefined) return;
      var it = G.deck[G.i], st = G.score.map(function () { return { n: 0, sum: 0, vk: {} }; }), r = g.right(it, cur), s = st[0];
      G.ans = { me: cur }; G.ansList = [cur]; G.atm = { me: now() - (G.t0 || now()) };
      s.n = 1; s.sum = r; if (cur && typeof cur === 'object') Object.keys(cur).forEach(function (k) { var x = cur[k]; if (x == null || typeof x === 'object') return; s.vk[k] = {}; s.vk[k][x] = 1; });
      st.forEach(function (x, t) { teamMult(x, t === 0 ? 1 : 0); });
      G.snap = snap(G); var old = G.score[0];
      var sc = g.score(it, G, st, G.i + 1 >= G.deck.length), rv = g.reveal(it), p = sc.pts[0] || 0;
      G.score[0] = Math.max(0, G.score[0] + p); G.right += r;
      G.res = { ok: { me: r }, ans: rv.ans, rule: rv.rule, src: rv.src, pts: sc.pts, note: sc.note || '' };
      G.phase = 'show';
      var last = G.i + 1 >= G.deck.length;
      frame('<div class="cgsolob"><div class="card stage cgshow" id="sob"></div><div class="card" id="sop"><div class="cgres ' + (r >= 1 ? 'yay' : 'nah') + '">' + (r >= 1 ? '✅ You got it!' : r > 0 ? '🟡 ' + Math.round(r * 100) + '% right' : '❌ Not this time') + '</div>' +
        '<p style="text-align:center;font-size:22px"><b>' + (p >= 0 ? '+' : '') + p + '</b> points</p>' + (sc.note ? '<div class="small" style="text-align:center;margin-bottom:8px">' + soloNote(sc.note) + '</div>' : '') +
        '<div class="fb ' + (r >= 1 ? 'ok' : 'no') + '"><b>' + esc(rv.ans) + '</b>' + (rv.rule ? '<div>' + esc(rv.rule) + '</div>' : '') + ref(rv.src) + '</div>' +
        '<button class="btn primary" id="sonext" style="width:100%;font-size:20px;margin-top:12px">' + (last ? '🏁 See my score' : 'Next ➜') + '</button></div></div>');
      var b = main.querySelector('#sob'); g.board(it, b, G); g.showBoard(it, b, G); tidy(b);
      var nx = main.querySelector('#sonext'); nx.onclick = function () { if (last) end(); else { G.i++; ask(); } }; nx.focus(); FX.snd(r >= 1 ? 'ding' : 'buzz'); FX.count(main.querySelector('#sosc'), old, G.score[0]);
    }
    function soloNote(n) { return n.split(teamChip(0)).join('<b>You</b>').replace(/<b>You<\/b> (was|is)\b/g, function (m, w) { return '<b>You</b> ' + (w === 'was' ? 'were' : 'are'); }).replace(/<b>You<\/b> (bet|missed|claimed|stayed|already owns)/g, function (m, w) { return '<b>You</b> ' + (w === 'already owns' ? 'already own' : w); }).replace(/to <b>You<\/b>/g, 'to <b>you</b>').replace(/from <b>You<\/b>/g, 'from <b>you</b>'); }
    function end() {
      var pct = Math.round(100 * G.right / G.deck.length), bs = soloBest(), old = bs[gid], isBest = !old || G.score[0] > old.s;
      if (isBest) { bs[gid] = { s: G.score[0], p: pct }; try { localStorage.setItem(SOLOK, JSON.stringify(bs)); } catch (e) {} }
      main.innerHTML = '<div class="crumbs"><a class="back" href="#/solo">← Solo games</a></div><div class="card cgp" style="max-width:720px;margin:0 auto;text-align:center"><div style="font-size:60px">' + (pct >= 80 ? '🏆' : pct >= 60 ? '🎉' : '💪') + '</div><h2>' + g.icon + ' ' + esc(g.title) + ': done!</h2>' +
        '<div class="cgres">⭐ ' + G.score[0] + ' points</div><p style="font-size:20px">You got <b>' + pct + '%</b> right.' + (isBest ? (old ? ' 🎊 A new best score!' : '') : ' Your best is ' + old.s + '.') + '</p>' +
        '<p>' + (pct >= 80 ? 'Excellent work. Try a harder game next!' : pct >= 60 ? 'Good work. Play again to lock it in.' : 'Every round teaches something. Play again and read each explanation.') + '</p>' +
        '<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn primary" id="soagain">🔁 Play again</button><a class="btn" href="#/solo">🎮 Another solo game</a><a class="btn" href="#/">🏠 Home</a></div></div>';
      main.querySelector('#soagain').onclick = intro;
      if (pct >= 60) { FX.confetti(); FX.snd('fanfare'); }
    }
    intro();
  }
  window.addEventListener('hashchange', function () { var h = location.hash; if (!/^#\/?class/.test(h)) stopHost(); if (!/^#\/?join/.test(h)) stopPlayer(); if (!/^#\/?(class|join|solo)/.test(h)) { var m = document.getElementById('app'); if (m) m.style.maxWidth = ''; } });
  window.GEOGAMES = { host: host, join: join, solo: solo, soloIds: soloIds, games: GAMES, groups: GROUPS, _stats: statsHtml, _mult: teamMult };
})();
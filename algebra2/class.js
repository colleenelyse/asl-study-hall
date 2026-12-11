/* Algebra 2 class games (asl.cool/algebra2 #/class and #/join, 2026-12-11, Colleen: "Build all seven", for the whole class).
   The teacher's projector (#/class) runs the game; students join on Chromebooks or phones (#/join) with a 5-digit code.
   Forked from the AP Gov class-game engine (apgov/class.js, itself from dmv/class.js) and its small room on asl.cool (rt/dmv-room.js, /rt/dmv/<code>/...),
   which only passes messages along. No sign-in and no names: a student is a number (p1, p2...) on a color team.
   Teams score by the SHARE of their members who get it right (out of the larger of answers or half the team), so no one student can sink a team.
   Content is made in code from the course's lessons (every number is computed, so the answers are always right), plus Error Doctor's worked solutions.
   Games: Crack the Code, Transformation Tug-of-War, Graph Match, Launch Challenge, Error Doctor, Zero Hunt, Exponent Climb. Each also plays solo (#/solo). */
(function () {
  'use strict';
  var KEY = 'aslcool-algebra2-class', TOKK = 'aslcool-algebra2-ctok';
  var TEAMS = [['Red', '#ef5b5b', '🔴'], ['Blue', '#4ab0f5', '🔵'], ['Green', '#3ecf7a', '🟢'], ['Gold', '#f5c537', '🟡'], ['Purple', '#a685f2', '🟣'], ['Orange', '#ff9a3c', '🟠']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function hex(n) { var a = new Uint8Array(n / 2); (window.crypto || window.msCrypto).getRandomValues(a); return [].map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function now() { return Date.now(); }
  function rich(s) { return esc(s).replace(/&lt;(\/?)(i|b|em|strong|sup|sub|br)&gt;/g, '<$1$2>'); }      // keeps simple formatting and powers
  function strip(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/^(Right|Correct|Yes)[.!]\s*/i, ''); }
  function ref(src) { return src ? '<div class="cgref">📖 ' + esc(src) + '</div>' : ''; }
  function api(code, op, body) {
    return fetch(rtBase() + '/rt/dmv/' + code + '/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  function rtBase() { return window.ALG2_RT || window.GOV_RT || (/^https?:/.test(location.protocol) && /asl\.cool$/.test(location.hostname) ? location.origin : 'https://asl.cool'); }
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
      '@media (max-width:700px){.cgzrow{grid-template-columns:repeat(4,1fr)}.cgwork{font-size:19px}}';
    document.head.appendChild(st);
  }
  function teamChip(t) { return '<span style="color:' + TEAMS[t][1] + ';font-weight:900">' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</span>'; }
  function top(s, key) { var m = (s.vk || {})[key] || {}, ks = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }); if (!ks.length || (ks[1] != null && m[ks[0]] === m[ks[1]])) return null; return ks[0]; }
  function flat(pts, G) { return pts; }
  // ---------- shared pieces for multiple-choice rounds ----------
  function mcBoard(q, el, extra) {
    el.innerHTML = (extra || '') + '<div class="cgq">' + rich(q.text) + '</div><div class="cgch">' + q.ch.map(function (c, k) { return '<div data-k="' + k + '"><b>' + 'ABCD'[k] + '.</b> ' + rich(c) + '</div>'; }).join('') + '</div><p class="cgbig">📱 Answer on your device.</p>';
  }
  function mcShow(el, rightPos) { [].forEach.call(el.querySelectorAll('.cgch div'), function (d) { d.className = +d.getAttribute('data-k') === rightPos ? 'ok' : 'dim'; }); }
  function mcPad(q, el, send, mine, rest) {      // rest: extra rows below the choices (a risk pick, a state...): [{key, title, opts:[[val,label]]}]
    var v = {}; if (mine && typeof mine === 'object') Object.keys(mine).forEach(function (k) { v[k] = mine[k]; });
    (rest || []).forEach(function (r) { if (v[r.key] == null && r.def != null) v[r.key] = r.def; });
    function draw() {
      el.innerHTML = (q.pre || '') + '<p><b>' + rich(q.text) + '</b></p><div class="cgpad">' + q.ch.map(function (c, k) { return '<button data-a="' + k + '"' + (v.a === k ? ' class="on"' : '') + '><b>' + 'ABCD'[k] + '.</b> ' + rich(c) + '</button>'; }).join('') + '</div>' +
        (rest || []).map(function (r) { return '<div class="cgrow"><h4>' + r.title + '</h4><div class="cgseg">' + r.opts.map(function (o) { return '<button data-r="' + r.key + '" data-v="' + o[0] + '"' + (String(v[r.key]) === String(o[0]) ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>'; }).join('');
      [].forEach.call(el.querySelectorAll('[data-a]'), function (x) { x.onclick = function () { v.a = +x.getAttribute('data-a'); draw(); send(v); }; });
      [].forEach.call(el.querySelectorAll('[data-r]'), function (x) { x.onclick = function () { var r = x.getAttribute('data-r'), val = x.getAttribute('data-v'); v[r] = /^\d+$/.test(val) ? +val : val; draw(); if (v.a != null) send(v); }; });
    }
    draw();
  }
  function std(it, G, st, mul) { return { pts: st.map(function (s) { return Math.round(100 * s.mult * (mul || 1)); }) }; }

  var GAMES = {};

  // =====================================================================================================
  // Algebra 2 math helpers (display uses a real minus sign −, powers as <sup>)
  // =====================================================================================================
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function mn(n) { n = Math.round(n * 1000) / 1000; return n < 0 ? '−' + (-n) : String(n); }
  function fr(v) { return v === 0.5 ? '½' : v === -0.5 ? '−½' : mn(v); }
  function coef(a, s) { return a === 1 ? s : a === -1 ? '−' + s : fr(a) + s; }
  function xh(h, v) { v = v || 'x'; return h === 0 ? v : h > 0 ? v + ' − ' + h : v + ' + ' + (-h); }
  function plusK(k) { return k === 0 ? '' : k > 0 ? ' + ' + k : ' − ' + (-k); }
  var SQ = '<sup>2</sup>', CU = '<sup>3</sup>';
  function sup(n) { return n === 1 ? '' : '<sup>' + n + '</sup>'; }
  function xp(n) { return n === 0 ? '1' : 'x' + sup(n); }
  function polyStr(cs) {      // coefficients, highest power first
    var deg = cs.length - 1, out = '';
    cs.forEach(function (c, k) { var p = deg - k; if (!c) return;
      var mag = Math.abs(c), body = p === 0 ? String(mag) : (mag === 1 ? '' : mag) + (p === 1 ? 'x' : 'x' + sup(p));
      out += out ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body; });
    return out || '0';
  }
  function sumStr(ns) { var out = ''; ns.forEach(function (n, k) { out += k === 0 ? mn(n) : (n < 0 ? ' − ' + (-n) : ' + ' + n); }); return out; }
  function evalP(cs, x) { return cs.reduce(function (acc, c) { return acc * x + c; }, 0); }
  function synRow(cs, k) { var row = [cs[0]]; for (var i = 1; i < cs.length; i++) row.push(cs[i] + row[i - 1] * k); return row; }
  function jsNum(n) { return '(' + n + ')'; }
  function figOk() { return !!(window.GEO && GEO.fig); }
  function fig(spec) { try { return figOk() ? GEO.fig(spec) : ''; } catch (e) { return ''; } }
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

  // =====================================================================================================
  // 🔢 CRACK THE CODE: type the whole-number answer; every right answer opens part of the team's safe
  // =====================================================================================================
  var CODE = [
    function () { var a = pick([1, 1, 2, -1, 3]), b = rint(-6, 6), c = rint(-9, 9), k = pick([-3, -2, -1, 2, 3, 4]), t = [a * k * k, b * k, c], v = a * k * k + b * k + c;
      return { u: 1, topic: 'Evaluating functions', q: 'f(x) = ' + polyStr([a, b, c]) + '<br>What is <b>f(' + mn(k) + ')</b>?', a: v,
        why: 'Plug in x = ' + mn(k) + ' with parentheses: f(' + mn(k) + ') = ' + coef(a, '(' + mn(k) + ')²') + (b ? (b < 0 ? ' − ' : ' + ') + Math.abs(b) + '(' + mn(k) + ')' : '') + plusK(c) + ' = ' + sumStr(t.filter(function (x, i) { return x || i === 0; })) + ' = ' + mn(v) + '.' }; },
    function () { var m = pick([2, 3, -2, 4]), b = rint(-5, 5), c = rint(-4, 4), k = pick([-3, -2, -1, 1, 2, 3]), g = k * k + c, v = m * g + b;
      return { u: 1, topic: 'Composition', q: 'f(x) = ' + polyStr([m, b]) + ' and g(x) = ' + polyStr([1, 0, c]) + '<br>What is <b>f(g(' + mn(k) + '))</b>?', a: v,
        why: 'Inside first: g(' + mn(k) + ') = (' + mn(k) + ')²' + plusK(c) + ' = ' + mn(g) + '. Then f(' + mn(g) + ') = ' + m + '(' + mn(g) + ')' + plusK(b) + ' = ' + mn(v) + '.' }; },
    function () { var a = pick([1, -1, 2, -2, 3]), h = pick([-4, -3, -2, -1, 1, 2, 3, 4]), c = rint(-6, 6), b = -2 * a * h;
      return { u: 2, topic: 'Vertex from standard form', q: 'y = ' + polyStr([a, b, c]) + '<br>What is the <b>x</b>-coordinate of the vertex?', a: h,
        why: 'x = −b ÷ (2a) = −(' + mn(b) + ') ÷ (2 · ' + mn(a) + ') = ' + mn(-b) + ' ÷ ' + mn(2 * a) + ' = ' + mn(h) + '.' }; },
    function () { var a = pick([1, -1, 2, -2]), h = pick([-3, -2, -1, 1, 2, 3]), c = rint(-6, 6), b = -2 * a * h, k = a * h * h + b * h + c;
      return { u: 2, topic: 'Vertex from standard form', q: 'y = ' + polyStr([a, b, c]) + '<br>What is the <b>y</b>-coordinate of the vertex?', a: k,
        why: 'First x = −b ÷ (2a) = ' + mn(h) + '. Then plug it in: y = ' + mn(a * h * h) + ' ' + (b * h < 0 ? '− ' + (-b * h) : '+ ' + b * h) + plusK(c) + ' = ' + mn(k) + '.' }; },
    function () { var cs = [1, rint(-5, 5), rint(-6, 6), rint(-9, 9)], k = pick([-2, -1, 1, 2, 3]), row = synRow(cs, k);
      return { u: 4, topic: 'Synthetic division', q: 'Divide <b>' + polyStr(cs) + '</b> by <b>(' + xh(k) + ')</b> with synthetic division.<br>What is the <b>remainder</b>?', a: row[3],
        why: 'Put ' + mn(k) + ' in the box. Drop the 1, multiply, add: the bottom row is ' + row.map(mn).join(', ') + '. The last number is the remainder: ' + mn(row[3]) + '.' }; },
    function () { var a = pick([1, 2, 3, -1]), b = rint(-7, 7), c = rint(-6, 6) || 2, d = b * b - 4 * a * c;
      return { u: 3, topic: 'The discriminant', q: 'What is the <b>discriminant</b> of ' + polyStr([a, b, c]) + ' = 0?', a: d,
        why: 'b² − 4ac = (' + mn(b) + ')² − 4(' + mn(a) + ')(' + mn(c) + ') = ' + b * b + ' ' + (4 * a * c < 0 ? '+ ' + (-4 * a * c) : '− ' + 4 * a * c) + ' = ' + mn(d) + '. ' + (d > 0 ? 'Positive: 2 real solutions.' : d === 0 ? 'Zero: 1 real solution.' : 'Negative: 2 imaginary solutions.') }; },
    function () { var b = rint(-5, 5), p = rint(-3, 2), q = p + rint(1, 4), f = function (x) { return x * x + b * x; }, v = (f(q) - f(p)) / (q - p);
      return { u: 1, topic: 'Average rate of change', q: 'f(x) = ' + polyStr([1, b, 0]) + '<br>What is the <b>average rate of change</b> from x = ' + mn(p) + ' to x = ' + mn(q) + '?', a: v,
        why: '(f(' + mn(q) + ') − f(' + mn(p) + ')) ÷ (' + mn(q) + ' − ' + (p < 0 ? '(' + mn(p) + ')' : p) + ') = (' + mn(f(q)) + ' − ' + (f(p) < 0 ? '(' + mn(f(p)) + ')' : f(p)) + ') ÷ ' + (q - p) + ' = ' + mn(v) + '.' }; },
    function () { var T = pick([[8, 2, 3], [27, 2, 3], [16, 3, 4], [32, 3, 5], [81, 3, 4], [125, 2, 3], [4, 3, 2], [9, 3, 2], [64, 2, 3], [25, 3, 2], [16, 3, 2], [32, 2, 5]]), r = Math.round(Math.pow(T[0], 1 / T[2])), v = Math.pow(r, T[1]);
      return { u: 5, topic: 'Rational exponents', q: 'What is <b>' + T[0] + '<sup>' + T[1] + '/' + T[2] + '</sup></b>?', a: v,
        why: 'Do the root first: the ' + (T[2] === 2 ? 'square' : T[2] === 3 ? 'cube' : T[2] + 'th') + ' root of ' + T[0] + ' is ' + r + '. Then the power: ' + r + '<sup>' + T[1] + '</sup> = ' + v + '.' }; },
    function () { var b = pick([2, 3, 5, 6, 7]), a = rint(2, 7), n = a * a * b;
      return { u: 5, topic: 'Simplifying roots', q: 'Simplify: √' + n + ' = <b>?</b>√' + b + '<br>What number goes in front?', a: a,
        why: n + ' = ' + a * a + ' · ' + b + ', and ' + a * a + ' is a perfect square. √' + n + ' = √' + a * a + ' · √' + b + ' = ' + a + '√' + b + '.' }; },
    function () { var a = rint(-5, 9), b = rint(2, 6), x = b * b - a;
      return { u: 5, topic: 'Radical equations', q: 'Solve: <b>√(' + xh(-a) + ') = ' + b + '</b><br>x = ?', a: x,
        why: 'Square both sides: ' + xh(-a) + ' = ' + b * b + ', so x = ' + mn(x) + '. Check: √(' + mn(x) + plusK(a) + ') = √' + b * b + ' = ' + b + ' ✓' }; },
    function () { var a = pick([1, 2, -1, 3, -2]), p = pick([-4, -3, -2, -1, 1, 2, 3]), q = pick([-3, -2, 1, 2, 4, 5]), v = a * p * q;
      return { u: 2, topic: 'Intercept form', q: 'y = ' + coef(a, '(' + xh(p) + ')(' + xh(q) + ')') + '<br>What is the <b>y-intercept</b>?', a: v,
        why: 'Plug in x = 0: y = ' + (a === 1 ? '' : mn(a)) + '(0 ' + (p < 0 ? '+ ' + (-p) : '− ' + p) + ')(0 ' + (q < 0 ? '+ ' + (-q) : '− ' + q) + ') = ' + (a === 1 ? '' : mn(a) + ' · ') + '(' + mn(-p) + ')(' + mn(-q) + ') = ' + mn(v) + '.' }; },
    function () { var p = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 7]), q = pick([-5, -3, -1, 1, 2, 4, 6]); if (p + q === 0) q = q + 1; var s = p + q;
      return { u: 3, topic: 'Multiplying binomials', q: '(' + xh(-p) + ')(' + xh(-q) + ') = x² + <b>?</b>x ' + (p * q < 0 ? '− ' + (-p * q) : '+ ' + p * q) + '<br>What number goes in the box?', a: s,
        why: 'The middle term is the outer plus inner: ' + mn(p) + 'x + ' + (q < 0 ? '(' + mn(q) + ')' : q) + 'x = ' + mn(s) + 'x. (The two numbers multiply to ' + mn(p * q) + ' and add to ' + mn(s) + '.)' }; },
    function () { var a = rint(3, 9), b = rint(2, 8), c = rint(1, Math.min(9, a + b - 1)), v = a + b - c;
      return { u: 5, topic: 'Exponent rules', q: 'Simplify: x' + sup(a) + ' · x' + sup(b) + ' ÷ x' + sup(c) + ' = x<sup>?</sup><br>What is the exponent?', a: v,
        why: 'Multiply: add the exponents (' + a + ' + ' + b + ' = ' + (a + b) + '). Divide: subtract (' + (a + b) + ' − ' + c + ' = ' + v + ').' }; },
    function () { var a = rint(1, 6), b = rint(1, 6), v = a * a + b * b;
      return { u: 3, topic: 'Imaginary numbers', q: 'Multiply: <b>(' + a + ' + ' + (b === 1 ? '' : b) + 'i)(' + a + ' − ' + (b === 1 ? '' : b) + 'i)</b><br>The answer is a whole number. What is it?', a: v,
        why: 'FOIL: ' + a * a + ' − ' + a * b + 'i + ' + a * b + 'i − ' + b * b + 'i². The i terms cancel, and i² = −1, so ' + a * a + ' + ' + b * b + ' = ' + v + '.' }; },
    function () { var m = [rint(1, 3), rint(1, 3), rint(1, 2)], r = shuffle([-3, -1, 2, 4]).slice(0, 3), v = m[0] + m[1] + m[2];
      return { u: 4, topic: 'Degree and multiplicity', q: 'What is the <b>degree</b> of y = ' + r.map(function (z, k) { return '(' + xh(z) + ')' + sup(m[k]); }).join('') + '?', a: v,
        why: 'Add the multiplicities (the little exponents): ' + m.join(' + ') + ' = ' + v + '.' }; }
  ];
  GAMES.code = { title: 'Crack the Code', icon: '🔢', rounds: 10, secs: 45, group: 'warm',
    blurb: 'Every answer is a whole number. Type it on the keypad. Each right answer opens more of your team’s safe.',
    how: ['A problem appears: evaluate a function, find a vertex, a remainder, a discriminant…', 'Work it out on scratch paper, type the number on your keypad, and press ✔ Enter. You can change it until time is up.', 'Your team’s safe opens by how many of you get it right. 💎 Diamond rounds count double.', 'When the answer shows, read the steps: they are the fastest way to fix a mistake.'],
    deck: function (n) { var kinds = shuffle(range(CODE.length)), out = [];
      for (var k = 0; k < n; k++) { var x = CODE[kinds[k % kinds.length]](); x.dbl = k > 0 && Math.random() < 0.25 ? 1 : 0; out.push(x); } return out; },
    ask: function (it) { return { text: it.q, dbl: it.dbl, topic: it.topic }; },
    right: function (it, v) { return v && +v.a === it.a ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? mn(+v.a) : ''; },
    score: function (it, G, st) { return std(it, G, st, it.dbl ? 2 : 1); },
    reveal: function (it) { return { ans: 'The code is ' + mn(it.a), rule: strip(it.why), src: 'Unit ' + it.u + ' · ' + it.topic }; },
    board: function (it, el, G) { var max = Math.max(100, G.deck.length * 120);
      el.innerHTML = (it.dbl ? '<span class="cgdbl">💎 Diamond round: double points</span>' : '') + '<div class="small mute">' + esc(it.topic) + '</div><div class="cgq cgmath" style="font-size:32px">' + rich(it.q) + '</div><p class="cgbig">📱 Type the number on your keypad.</p>' +
        '<div class="cgvault">' + G.score.map(function (s, t) { var p = Math.min(100, Math.round(100 * s / max)), fp = G.snap ? Math.min(100, Math.round(100 * (G.snap.score[t] || 0) / max)) : p; return '<div style="--c:' + TEAMS[t][1] + '"><div class="door">' + (p >= 100 ? '🔓' : '🔐') + '</div>' + teamChip(t) + '<div class="bar"><i style="--from:' + fp + '%;width:' + p + '%"></i></div><div class="small">' + p + '% open</div></div>'; }).join('') + '</div>'; },
    showBoard: function (it, el, G) { var wrong = {}, w = null, wn = 0;
      (G.ansList || []).forEach(function (v) { if (v && v.a != null && +v.a !== it.a) wrong[v.a] = (wrong[v.a] || 0) + 1; }); Object.keys(wrong).forEach(function (k) { if (wrong[k] > wn) { wn = wrong[k]; w = +k; } });
      el.insertAdjacentHTML('beforeend', '<div class="cgstamp ok">🔓 ' + mn(it.a) + '</div>' + (w != null && !G.solo ? '<div class="fb no" style="margin-top:10px"><b>Many typed ' + mn(w) + '.</b> Check that step above.</div>' : '')); },
    pad: function (q, el, send, mine) {
      el.innerHTML = (q.dbl ? '<span class="cgdbl">💎 Double points</span>' : '') + '<p class="cgmath"><b>' + rich(q.text) + '</b></p><div id="cgkp"></div>';
      keypad(el.querySelector('#cgkp'), mine && mine.a, function (n) { send({ a: n }); }); } };

  // =====================================================================================================
  // 🪢 TRANSFORMATION TUG-OF-WAR (2 teams): match the moves to the equation, or the equation to the moves
  // =====================================================================================================
  var PAR = { abs: { e: 'abs(x)', s: 'y = |x|' }, sq: { e: 'x*x', s: 'y = x²' } };
  function trEq(f, P) { var in_ = f === 'abs' ? '|' + xh(P[1]) + '|' : '(' + xh(P[1]) + ')²'; return 'y = ' + coef(P[0], in_) + plusK(P[2]); }
  function trE(f, P) { var in_ = f === 'abs' ? 'abs(x-' + jsNum(P[1]) + ')' : '(x-' + jsNum(P[1]) + ')*(x-' + jsNum(P[1]) + ')'; return jsNum(P[0]) + '*' + in_ + '+' + jsNum(P[2]); }
  function trWords(P) { var a = P[0], m = [];
    m.push(P[1] > 0 ? 'right ' + P[1] : 'left ' + (-P[1])); m.push(P[2] > 0 ? 'up ' + P[2] : 'down ' + (-P[2]));
    if (a < 0) m.push('flipped upside down'); if (Math.abs(a) > 1) m.push('stretched by ' + Math.abs(a)); if (Math.abs(a) < 1) m.push('compressed by ½');
    return m.join(', '); }
  function same(A, B) { return A[0] === B[0] && A[1] === B[1] && A[2] === B[2]; }
  function trItem() { var f = pick(['abs', 'sq']), a = pick([1, 1, -1, 2, -2, 0.5, -0.5, 3]), h = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), k = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), P = [a, h, k];
    var sw = Math.abs(a) === 2 ? a / 4 : Math.abs(a) === 0.5 ? a * 4 : a * -1, cand = shuffle([[a, -h, k], [-a, h, k], [a, h, -k], [a, -h, -k], [sw, h, k], [a, k, h], [-a, -h, k]]), ch = [P];
    cand.forEach(function (c) { if (ch.length < 4 && !ch.some(function (x) { return same(x, c); })) ch.push(c); });
    return { f: f, ch: ch, o: shuffle([0, 1, 2, 3]), mode: Math.random() < 0.5 ? 'w' : 'e' }; }
  GAMES.tug = { title: 'Transformation Tug-of-War', icon: '🪢', rounds: 10, secs: 30, teams: 2, group: 'warm',
    blurb: 'Two halves of the room. Match the moves (left, up, flipped, stretched) to the equation, or the equation to the moves. Every right answer pulls the rope.',
    how: ['The class splits into two teams, one on each end of the rope.', 'The board shows how a graph moves, like “right 3, up 2, flipped.” Pick the equation. Or it shows an equation: pick the moves.', 'Remember: the number inside does the OPPOSITE. y = |x − 3| moves RIGHT 3.', 'Your team pulls by how many of you are right. 🎲 Surprise stretch rounds pull double, and nobody knows which ones until the answer shows.'],
    deck: function (n) { var out = []; for (var k = 0; k < n; k++) { var it = trItem(); it.str = k > 0 && Math.random() < 0.25 ? 1 : 0; out.push(it); } return out; },
    ask: function (it) { var P = it.ch[0], par = PAR[it.f].s;
      return it.mode === 'w' ? { text: 'Start with <b>' + par + '</b>. Move it: <b>' + trWords(P) + '</b>. Which equation?', ch: it.o.map(function (k) { return trEq(it.f, it.ch[k]); }) }
        : { text: 'How does <b>' + trEq(it.f, P) + '</b> move the parent graph ' + par + '?', ch: it.o.map(function (k) { var w = trWords(it.ch[k]); return w.charAt(0).toUpperCase() + w.slice(1); }) }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? 'ABCD'[v.a] : ''; },
    score: function (it, G, st) { var r = std(it, G, st, it.str ? 2 : 1); if (it.str) r.note = '🪢 Stretch round! This pull counted double.'; return r; },
    reveal: function (it) { var P = it.ch[0]; return { ans: trEq(it.f, P) + ': ' + trWords(P), rule: 'Inside the ' + (it.f === 'abs' ? 'bars' : 'parentheses') + ', x ' + (P[1] > 0 ? '− ' + P[1] + ' moves RIGHT ' + P[1] : '+ ' + (-P[1]) + ' moves LEFT ' + (-P[1])) + ' (the opposite of the sign). Outside, ' + mn(P[2]) + ' moves ' + (P[2] > 0 ? 'up' : 'down') + '. The vertex is (' + mn(P[1]) + ', ' + mn(P[2]) + ').' + (P[0] < 0 ? ' The minus in front flips it.' : '') }; },
    board: function (it, el, G) { var q = this.ask(it), d = G.score[0] - G.score[1], span = Math.max(300, G.deck.length * 60), pos = 50 - Math.max(-45, Math.min(45, 45 * d / span)), ws = was(G), fpos = ws ? 50 - Math.max(-45, Math.min(45, 45 * (ws.score[0] - ws.score[1]) / span)) : pos;
      mcBoard(q, el, '<div class="cgrope"><div class="ln"></div><div class="mid"></div><div class="pl l" aria-hidden="true">💪</div><div class="pl r" aria-hidden="true">💪</div><div class="knot" style="--from:' + fpos + '%;left:' + pos + '%">🎀</div><div style="position:absolute;left:8px;top:6px">' + teamChip(0) + '</div><div style="position:absolute;right:8px;top:6px">' + teamChip(1) + '</div></div>'); },
    showBoard: function (it, el, G) { var P = it.ch[0]; mcShow(el, it.o.indexOf(0));
      el.insertAdjacentHTML('beforeend', (it.str ? '<div class="cgstamp ok">🪢 Stretch round: double pull!</div>' : '') + '<div class="cgsvg cgfig">' + fig({ alt: 'The parent graph ' + PAR[it.f].s + ' (dashed) and ' + trEq(it.f, P) + ' (solid), with its vertex.', grid: [-8, 8, -8, 8], step: 2, fn: [{ e: PAR[it.f].e, c: 'e', dash: 1 }, { e: trE(it.f, P), c: 'b' }], pt: [[P[1], P[2], 'closed', '(' + mn(P[1]) + ', ' + mn(P[2]) + ')', 'b', P[0] > 0 ? 's' : 'n']] }) + '</div>'); },
    pad: function (q, el, send, mine) { mcPad(q, el, send, mine); } };

  // =====================================================================================================
  // 📈 GRAPH MATCH: which of four graphs is the equation? Mystery rounds: match the key features, then see the graph
  // =====================================================================================================
  var GM = {
    vx: { make: function () { var a = pick([1, -1, 2, -2, 0.5, -0.5]), h = pick([-4, -3, -2, -1, 1, 2, 3, 4]), k = pick([-5, -3, -2, -1, 1, 2, 3, 5]); return [[a, h, k], [a, -h, k], [-a, h, k], [a, h, -k], [a, k, h], [-a, -h, -k]]; },
      eq: function (P) { return 'y = ' + coef(P[0], '(' + xh(P[1]) + ')²') + plusK(P[2]); }, e: function (P) { return jsNum(P[0]) + '*(x-' + jsNum(P[1]) + ')*(x-' + jsNum(P[1]) + ')+' + jsNum(P[2]); },
      feat: function (P) { return 'Opens ' + (P[0] > 0 ? 'up' : 'down') + ' · vertex (' + mn(P[1]) + ', ' + mn(P[2]) + ') · y-intercept ' + mn(P[0] * P[1] * P[1] + P[2]); } },
    abs: { make: function () { var a = pick([1, -1, 2, -2, 0.5]), h = pick([-4, -3, -2, -1, 1, 2, 3, 4]), k = pick([-4, -3, -1, 1, 2, 4]); return [[a, h, k], [a, -h, k], [-a, h, k], [a, h, -k], [a, k, h], [a, -h, -k]]; },
      eq: function (P) { return 'y = ' + coef(P[0], '|' + xh(P[1]) + '|') + plusK(P[2]); }, e: function (P) { return jsNum(P[0]) + '*abs(x-' + jsNum(P[1]) + ')+' + jsNum(P[2]); },
      feat: function (P) { return 'V opens ' + (P[0] > 0 ? 'up' : 'down') + ' · vertex (' + mn(P[1]) + ', ' + mn(P[2]) + ') · slopes ' + fr(Math.abs(P[0])) + ' and ' + fr(-Math.abs(P[0])); } },
    int: { make: function () { var a = pick([1, -1, 0.5, -0.5]), p = pick([-5, -4, -3, -2, -1]), q = pick([1, 2, 3, 4, 5]); if (p === -q) q = q === 5 ? 4 : q + 1; return [[a, p, q], [a, -p, -q], [-a, p, q], [-a, -p, -q], [a, p, q + 1]]; },
      eq: function (P) { return 'y = ' + coef(P[0], '(' + xh(P[1]) + ')(' + xh(P[2]) + ')'); }, e: function (P) { return jsNum(P[0]) + '*(x-' + jsNum(P[1]) + ')*(x-' + jsNum(P[2]) + ')'; },
      feat: function (P) { return 'x-intercepts ' + mn(Math.min(P[1], P[2])) + ' and ' + mn(Math.max(P[1], P[2])) + ' · opens ' + (P[0] > 0 ? 'up' : 'down') + ' · axis of symmetry x = ' + mn((P[1] + P[2]) / 2); } },
    poly: { make: function () { var s = pick([1, -1]), p = pick([-3, -2, -1, 1, 2, 3]), q = pick([-3, -2, -1, 1, 2, 3]); if (q === p || q === -p) q = p > 0 ? p - 4 : p + 4; return [[s, p, q], [s, q, p], [-s, p, q], [s, -p, -q], [-s, q, p]]; },
      eq: function (P) { return 'y = ' + (P[0] < 0 ? '−' : '') + '(' + xh(P[1]) + ')²(' + xh(P[2]) + ')'; }, e: function (P) { return jsNum(P[0]) + '*(x-' + jsNum(P[1]) + ')*(x-' + jsNum(P[1]) + ')*(x-' + jsNum(P[2]) + ')'; },
      feat: function (P) { return 'Bounces at x = ' + mn(P[1]) + ' · crosses at x = ' + mn(P[2]) + ' · right end goes ' + (P[0] > 0 ? 'up' : 'down'); } }
  };
  function gmGrid(fam) { return fam === 'poly' ? [-6, 6, -12, 12] : [-7, 7, -8, 8]; }
  function gmFig(fam, P, big) { var F = GM[fam]; return fig({ alt: 'Graph of ' + strip(F.eq(P)) + '.', grid: gmGrid(fam), step: fam === 'poly' ? [big ? 1 : 2, 4] : big ? 1 : 2, fn: [{ e: F.e(P), c: 'a' }] }); }
  GAMES.match = { title: 'Graph Match', icon: '📈', rounds: 10, secs: 35, group: 'warm',
    blurb: 'An equation and four graphs. Tap the one that matches: parabolas, V shapes, and polynomials that bounce or cross.',
    how: ['The board shows an equation and four graphs, A to D (they are on your device too).', 'Find the vertex, the intercepts, which way it opens, where it bounces or crosses. Tap the matching graph.', 'Your team scores by how many of you are right.', '❓ Mystery rounds hide the graphs: match the key features instead, then the graph appears. They count double.'],
    deck: function (n) { var fams = ['vx', 'abs', 'int', 'poly'], out = [];
      for (var k = 0; k < n; k++) { var fam = fams[k % 4], all = GM[fam].make(), ch = [all[0]]; shuffle(all.slice(1)).forEach(function (c) { if (ch.length < 4 && !ch.some(function (x) { return same(x, c); })) ch.push(c); });
        out.push({ fam: fam, ch: ch, o: shuffle([0, 1, 2, 3]), mys: k > 1 && Math.random() < 0.25 ? 1 : 0 }); }
      return shuffle(out); },
    ask: function (it) { var F = GM[it.fam]; return { text: F.eq(it.ch[0]), mys: it.mys, ch: it.o.map(function (k) { return it.mys ? F.feat(it.ch[k]) : F.e(it.ch[k]); }), fam: it.fam }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? 'ABCD'[v.a] : ''; },
    score: function (it, G, st) { return std(it, G, st, it.mys ? 2 : 1); },
    reveal: function (it) { var F = GM[it.fam]; return { ans: 'Graph ' + 'ABCD'[it.o.indexOf(0)] + ': ' + strip(F.eq(it.ch[0])), rule: F.feat(it.ch[0]) + '.' }; },
    board: function (it, el, G) { var F = GM[it.fam];
      el.innerHTML = (it.mys ? '<span class="cgdbl">❓ Mystery round: double points</span>' : '') + '<div class="cgq cgmath" style="font-size:34px;text-align:center">' + rich(F.eq(it.ch[0])) + '</div>' +
        (it.mys ? '<div class="cgch">' + it.o.map(function (k, j) { return '<div data-k="' + j + '"><b>' + 'ABCD'[j] + '.</b> ' + esc(F.feat(it.ch[k])) + '</div>'; }).join('') + '</div><p class="cgbig">❓ Which one has these features? The graph shows after everyone answers.</p>'
          : '<div class="cggm">' + it.o.map(function (k, j) { return '<div data-k="' + j + '"><b>' + 'ABCD'[j] + '</b>' + gmFig(it.fam, it.ch[k]) + '</div>'; }).join('') + '</div><p class="cgbig">📱 Tap A, B, C, or D on your device.</p>'); },
    showBoard: function (it, el, G) { var rp = it.o.indexOf(0);
      if (it.mys) { mcShow(el, rp); el.insertAdjacentHTML('beforeend', '<div class="cgsvg cgfig">' + gmFig(it.fam, it.ch[0], true) + '</div>'); }
      else [].forEach.call(el.querySelectorAll('.cggm>div'), function (d) { d.className = +d.getAttribute('data-k') === rp ? 'ok' : 'dim'; }); },
    pad: function (q, el, send, mine) { var a = mine && mine.a;
      function draw() { el.innerHTML = '<p class="cgmath" style="font-size:22px;text-align:center"><b>' + rich(q.text) + '</b></p>' + (q.mys ? '<div class="small">❓ Mystery round: match the features.</div>' : '') + '<div class="' + (q.mys ? 'cgpad' : 'cggm cggmp') + '">' + q.ch.map(function (c, k) {
          return '<button data-a="' + k + '"' + (a === k ? ' class="on"' : '') + ' aria-label="Graph ' + 'ABCD'[k] + '"><b>' + 'ABCD'[k] + '</b> ' + (q.mys ? esc(c) : fig({ alt: 'Graph ' + 'ABCD'[k], grid: gmGrid(q.fam), step: q.fam === 'poly' ? [2, 4] : 2, fn: [{ e: c, c: 'a' }] })) + '</button>'; }).join('') + '</div>';
        [].forEach.call(el.querySelectorAll('[data-a]'), function (x) { x.onclick = function () { a = +x.getAttribute('data-a'); draw(); send({ a: a }); }; }); }
      draw(); } };

  // =====================================================================================================
  // 🏀 LAUNCH CHALLENGE: pick the launch speed so the ball goes through the hoop and lands in the zone
  // =====================================================================================================
  var VS = []; for (var vv = 16; vv <= 80; vv += 4) VS.push(vv);
  function lh(t, v, s) { return -16 * t * t + v * t + s; }
  function land(v, s) { return (v + Math.sqrt(v * v + 64 * s)) / 32; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function launchItem(gusty) {
    for (var tries = 0; tries < 200; tries++) {
      var v = pick([28, 32, 36, 40, 44, 48, 52, 56, 60]), s = pick([0, 3, 5, 6, 8, 10]), th = pick([1, 1.5, 2]), T = land(v, s), H = lh(th, v, s);
      if (th > T - 0.5 || H < 10) continue;
      var W = gusty ? 0.5 : 0.3, lo = Math.round((T - W / 2 + (Math.random() - 0.5) * (gusty ? 0.06 : 0.12)) * 20) / 20, hi = r2(lo + W);
      if (T < lo + 0.05 || T > hi - 0.05) continue;
      var g = gusty ? (Math.random() < 0.5 ? -1 : 1) * (0.1 + Math.random() * 0.12) : 0;
      return { v: v, s: s, th: th, H: H, T: T, lo: r2(lo), hi: hi, g: r2(g), gusty: gusty ? 1 : 0 };
    }
    return { v: 40, s: 6, th: 1, H: 30, T: land(40, 6), lo: 2.35, hi: 2.65, g: 0, gusty: 0 };
  }
  function shot(it, v) { var hoop = Math.abs(lh(it.th, v, it.s) - it.H) <= 3, L = land(v, it.s) + it.g; return { hoop: hoop, zone: L >= it.lo && L <= it.hi, L: L }; }
  function launchSvg(it, arcs, show) {
    var X1 = Math.max(it.hi + 0.6, 3), apex = it.s + it.v * it.v / 64, Y1 = Math.max(apex * 1.35, it.H + 14, 30), W = 760, Hh = 360, L = 46, B = 34;
    var X = function (t) { return L + (W - L - 12) * t / X1; }, Y = function (y) { return Hh - B - (Hh - B - 12) * y / Y1; }, o = [];
    o.push('<svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Launch: start at ' + it.s + ' feet, the hoop at t = ' + it.th + ' seconds and ' + it.H + ' feet, the landing zone from ' + it.lo + ' to ' + it.hi + ' seconds.">');
    var ys = Y1 > 120 ? 40 : Y1 > 60 ? 20 : 10, xs = X1 > 5 ? 1 : 0.5;
    for (var y = 0; y <= Y1; y += ys) o.push('<line x1="' + L + '" x2="' + (W - 12) + '" y1="' + Y(y) + '" y2="' + Y(y) + '" stroke="#2c3058"/><text x="' + (L - 6) + '" y="' + (Y(y) + 5) + '" fill="#a4aaca" font-size="13" text-anchor="end">' + y + '</text>');
    for (var t = 0; t <= X1 + 0.001; t += xs) o.push('<text x="' + X(t) + '" y="' + (Hh - 12) + '" fill="#a4aaca" font-size="13" text-anchor="middle">' + r2(t) + '</text>');
    o.push('<text x="' + (W - 14) + '" y="' + (Hh - B - 6) + '" fill="#a4aaca" font-size="13" text-anchor="end">t (seconds)</text><text x="' + (L + 6) + '" y="24" fill="#a4aaca" font-size="13">h (feet)</text>');
    o.push('<rect x="' + X(it.lo) + '" y="' + (Y(0) - 8) + '" width="' + (X(it.hi) - X(it.lo)) + '" height="16" rx="6" fill="#3ecf8e" fill-opacity=".45" stroke="#3ecf8e" stroke-width="2"/><text x="' + X((it.lo + it.hi) / 2) + '" y="' + (Y(0) - 30) + '" fill="#9ff0c9" font-size="14" font-weight="800" text-anchor="middle">landing zone ' + it.lo + '–' + it.hi + ' s</text>');
    o.push('<line x1="' + L + '" x2="' + (W - 12) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="#7a809f" stroke-width="3"/>');
    if (it.s) o.push('<rect x="' + (L - 4) + '" y="' + Y(it.s) + '" width="18" height="' + (Y(0) - Y(it.s)) + '" fill="#4ab0f5" fill-opacity=".5"/><text x="' + (L + 18) + '" y="' + (Y(it.s) + 4) + '" fill="#8fd0ff" font-size="13">' + it.s + ' ft</text>');
    var hr = Math.max(8, (Y(0) - Y(3))), hx = X(it.th), hy = Y(it.H);
    o.push('<ellipse cx="' + hx + '" cy="' + hy + '" rx="7" ry="' + hr + '" fill="none" stroke="#ff9a3c" stroke-width="5"/><text x="' + (hx + 12) + '" y="' + (hy - hr - 4) + '" fill="#ffc48a" font-size="14" font-weight="800">hoop: t = ' + it.th + ' s, ' + it.H + ' ft</text>');
    (arcs || []).forEach(function (a, k) { var pts = [], T = land(a.v, it.s), g = show ? it.g : 0;
      for (var i = 0; i <= 60; i++) { var tt = T * i / 60, xx = tt + (tt > it.th && g ? g * (tt - it.th) / (T - it.th) : 0); pts.push(X(Math.min(xx, X1 + 0.5)).toFixed(1) + ',' + Y(Math.max(0, lh(tt, a.v, it.s))).toFixed(1)); }
      o.push('<polyline' + (a.dash ? '' : ' class="cgdraw" pathLength="1" style="animation-delay:' + (k * 0.25) + 's"') + ' points="' + pts.join(' ') + '" fill="none" stroke="' + a.c + '" stroke-width="' + (a.w || 3) + '"' + (a.dash ? ' stroke-dasharray="10 7"' : '') + ' stroke-linecap="round"/>'); });
    if (show && it.gusty) o.push('<text x="' + (W - 20) + '" y="40" fill="#cfe3ff" font-size="22" text-anchor="end">💨 ' + (it.g > 0 ? 'wind pushed the balls ' + it.g + ' s farther' : 'wind pushed the balls ' + (-it.g) + ' s shorter') + '</text>');
    o.push('</svg>'); return o.join('');
  }
  GAMES.launch = { title: 'Launch Challenge', icon: '🏀', rounds: 6, secs: 75, roundsOpts: [4, 6, 8], group: 'big',
    blurb: 'Pick the launch speed so the ball goes through the hoop and lands in the zone. Then watch every shot fly at once.',
    how: ['The ball’s height is h(t) = −16t² + vt + s (feet, seconds). The board gives the starting height s, the hoop, and the landing zone.', 'Choose the launch speed v on your device. Hint: plug the hoop’s time and height into h(t) and solve for v. Desmos is fine.', 'Through the hoop = half a point. Landing in the zone = the other half. Your team scores by how many of you get it.', '💨 Gusty rounds: after the hoop, the wind pushes every ball a little, the same for everyone. Aim for the middle of the zone.'],
    deck: function (n) { var out = []; for (var k = 0; k < n; k++) out.push(launchItem(k > 0 && Math.random() < 0.35)); return out; },
    ask: function (it) { return { text: 'Launch from ' + it.s + ' ft. Hoop at t = ' + it.th + ' s, ' + it.H + ' ft. Land between ' + it.lo + ' and ' + it.hi + ' s.', s: it.s, th: it.th, H: it.H, lo: it.lo, hi: it.hi, gusty: it.gusty }; },
    right: function (it, v) { if (!v || v.v == null) return 0; var r = shot(it, +v.v); return (r.hoop ? 0.5 : 0) + (r.zone ? 0.5 : 0); },
    label: function (it, v) { return v && v.v != null ? v.v + ' ft/s' : ''; },
    score: function (it, G, st) { return std(it, G, st); },
    reveal: function (it) { return { ans: 'Launch at ' + it.v + ' feet per second', rule: 'Hoop: h(' + it.th + ') = −16(' + it.th + ')² + v(' + it.th + ') + ' + it.s + ' = ' + it.H + ', so ' + (it.th === 1 ? 'v = ' + it.v : it.th + 'v = ' + (it.H + 16 * it.th * it.th - it.s) + ' and v = ' + it.v) + '. Then 0 = −16t² + ' + it.v + 't + ' + it.s + ' gives a landing at t ≈ ' + it.T.toFixed(2) + ' s' + (it.g ? ', and the wind moved it to about ' + (it.T + it.g).toFixed(2) + ' s.' : '.') }; },
    board: function (it, el, G) {
      el.innerHTML = (it.gusty ? '<span class="cgcrisis">💨 Gusty round: aim for the middle of the zone</span>' : '') + '<div class="cgq cgmath" style="font-size:24px">h(t) = −16t² + <b style="color:var(--yellow)">v</b>t + ' + it.s + '</div><div class="cgbig">Go through the hoop at <b>t = ' + it.th + ' s, height ' + it.H + ' ft</b>, then land between <b>' + it.lo + ' and ' + it.hi + ' seconds</b>.</div><div class="cgsvg cglaunch">' + launchSvg(it, [], false) + '</div><p class="cgbig">📱 Pick your launch speed on your device.</p>'; },
    showBoard: function (it, el, G) { var by = {};
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id], t = G.teamOf[id]; if (!v || v.v == null || t == null) return; var k = v.v + ':' + t; by[k] = by[k] || { v: +v.v, c: TEAMS[t][1], n: 0 }; by[k].n++; });
      var arcs = Object.keys(by).map(function (k) { var a = by[k]; a.w = Math.min(9, 2 + a.n); return a; }).concat([{ v: it.v, c: '#ffffff', dash: 1, w: 3 }]);
      var hit = 0, zone = 0, tot = 0; Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id]; if (!v || v.v == null) return; var r = shot(it, +v.v); tot++; if (r.hoop) hit++; if (r.zone) zone++; });
      el.querySelector('.cglaunch').innerHTML = launchSvg(it, arcs, true);
      el.insertAdjacentHTML('beforeend', '<div class="cgbig">🏀 ' + (G.solo ? (hit ? 'Through the hoop! ' : 'Missed the hoop. ') + (zone ? 'Landed in the zone!' : 'Missed the zone.') : hit + ' of ' + tot + ' shots went through the hoop · ' + zone + ' landed in the zone') + ' <span class="small mute">(white dashes = the perfect shot)</span></div>'); },
    pad: function (q, el, send, mine) { var v = mine && mine.v != null ? +mine.v : 40;
      function draw() {
        el.innerHTML = (q.gusty ? '<span class="cgcrisis">💨 Gusty round</span>' : '') + '<p>Hoop at <b>t = ' + q.th + ' s, ' + q.H + ' ft</b>. Land between <b>' + q.lo + ' and ' + q.hi + ' s</b>.</p>' +
          '<div class="cgq cgmath" style="font-size:22px;text-align:center">h(t) = −16t² + <b style="color:var(--yellow)">' + v + '</b>t + ' + q.s + '</div>' +
          '<div class="row" style="justify-content:center"><button class="btn" data-d="-4" aria-label="4 slower">−4</button><input type="range" min="16" max="80" step="4" value="' + v + '" aria-label="Launch speed in feet per second" style="flex:1;min-width:160px"><button class="btn" data-d="4" aria-label="4 faster">+4</button></div>' +
          '<div style="text-align:center;font-size:26px;font-weight:900;margin:6px 0">v = ' + v + ' ft/s</div><button class="cgenter" id="cgfire">🏀 Launch at ' + v + ' ft/s</button>';
        el.querySelector('input').oninput = function () { v = +this.value; draw(); el.querySelector('input').focus(); };
        [].forEach.call(el.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { v = Math.max(16, Math.min(80, v + +b.getAttribute('data-d'))); draw(); }; });
        el.querySelector('#cgfire').onclick = function () { send({ v: v }); };
      }
      draw(); } };

  // =====================================================================================================
  // 🩺 ERROR DOCTOR: find the line with the mistake and pick the fix (some cases have no mistake: double points)
  // =====================================================================================================
  // [problem, [lines], bad line index (−1 = no mistake), [fixes, the right one first], why]
  var CASES = [
    ['Solve x² = 49.', ['x² = 49', '√(x²) = √49', 'x = 7'], 2, ['x = ±7', 'x = 49 ÷ 2', 'x = 7 and x = 0', 'x = −7 only'], 'Taking a square root gives TWO answers: x = 7 or x = −7. Write ±.'],
    ['Solve x² + 16 = 0.', ['x² = −16', 'x = ±√(−16)', 'x = ±4'], 2, ['x = ±4i', 'x = ±16i', 'x = −4', 'x = ±8'], '√(−16) = √16 · √(−1) = 4i. The solutions are imaginary: x = ±4i.'],
    ['f(x) = x² + 2x. Find f(−3).', ['f(−3) = −3² + 2(−3)', '= −9 − 6', '= −15'], 0, ['f(−3) = (−3)² + 2(−3)', 'f(−3) = −3² − 2(−3)', 'f(−3) = 3² + 2(3)', 'f(−3) = (−3)² + 2 − 3'], 'Plug in with parentheses: (−3)² = 9, so f(−3) = 9 − 6 = 3. Without them, −3² means −9.'],
    ['Find the vertex of y = 2(x + 3)² − 5.', ['Vertex form is y = a(x − h)² + k', 'h = 3 and k = −5', 'Vertex: (3, −5)'], 1, ['h = −3 and k = −5', 'h = 3 and k = 5', 'h = −3 and k = 5', 'h = 2 and k = −5'], 'x + 3 is x − (−3), so h = −3. The vertex is (−3, −5).'],
    ['Factor x² − 5x − 14.', ['Two numbers that multiply to −14 and add to −5', '−7 and 2', '(x − 7)(x + 2)'], -1, [], '−7 · 2 = −14 and −7 + 2 = −5. Every line is right.'],
    ['Solve (x − 4)(x + 1) = 6.', ['x − 4 = 6 or x + 1 = 6', 'x = 10 or x = 5'], 0, ['First make it = 0: x² − 3x − 4 = 6, so x² − 3x − 10 = 0', 'x − 4 = 0 or x + 1 = 0', 'x − 4 = 3 or x + 1 = 2', 'Divide both sides by (x − 4)'], 'The zero product rule only works when one side is 0 (MUST = 0!). x² − 3x − 10 = (x − 5)(x + 2) = 0, so x = 5 or x = −2.'],
    ['Solve x² + 6x + 10 = 0.', ['a = 1, b = 6, c = 10', 'x = (−6 ± √(36 − 40)) ÷ 2', 'x = (−6 ± √(−4)) ÷ 2', 'x = (−6 ± 2i) ÷ 2', 'x = −3 ± i'], -1, [], 'Every step is right: √(−4) = 2i, and both parts divide by 2.'],
    ['Find the discriminant of 2x² − 3x + 5.', ['b² − 4ac = (−3)² − 4(2)(5)', '= −9 − 40', '= −49'], 1, ['= 9 − 40', '= 9 + 40', '= −9 + 40', '= 6 − 40'], '(−3)² = (−3)(−3) = +9. The discriminant is 9 − 40 = −31: two imaginary solutions.'],
    ['Simplify (x³)⁴ · x².', ['(x³)⁴ = x⁷', 'x⁷ · x² = x⁹'], 0, ['(x³)⁴ = x¹²', '(x³)⁴ = x⁸¹', '(x³)⁴ = 4x³', '(x³)⁴ = x⁶'], 'A power of a power MULTIPLIES the exponents: (x³)⁴ = x¹². Then x¹² · x² = x¹⁴.'],
    ['Simplify √72.', ['72 = 36 · 2', '√72 = √36 · √2', '= 6√2'], -1, [], '36 is the biggest perfect square in 72. Every line is right.'],
    ['Simplify √50 + √18.', ['√50 = 5√2', '√18 = 3√2', '√50 + √18 = √68'], 2, ['5√2 + 3√2 = 8√2', '= 8√4', '= 15√2', '= √68 = 2√17'], 'Add like radicals like like terms: 5√2 + 3√2 = 8√2. You can’t add the numbers under the roots.'],
    ['Evaluate 27<sup>2/3</sup>.', ['Do the root first: ∛27 = 3', 'Then the power: 3² = 9'], -1, [], 'Root first, then power. 27<sup>2/3</sup> = 9. Every line is right.'],
    ['Evaluate 16<sup>3/4</sup>.', ['Do the root first: ⁴√16 = 4', 'Then the power: 4³ = 64'], 0, ['⁴√16 = 2', '16 ÷ 4 = 4', '⁴√16 = 8', 'Cube first: 16³ = 4096'], '2 · 2 · 2 · 2 = 16, so ⁴√16 = 2 (not 4). Then 2³ = 8.'],
    ['(x³ − 2x² − 5x + 6) ÷ (x − 3)', ['Put 3 in the box: 1   −2   −5   6', 'Drop the 1. 1 · 3 = 3, and −2 + 3 = 1', '1 · 3 = 3, and −5 + 3 = −2', '−2 · 3 = −6, and 6 + (−6) = 0', 'Quotient x² + x − 2, remainder 0'], -1, [], 'Every step is right. The remainder is 0, so x = 3 is a zero.'],
    ['(x³ + 4x − 5) ÷ (x − 1)', ['Coefficients: 1   4   −5', 'Drop the 1. 1 · 1 = 1, and 4 + 1 = 5', '5 · 1 = 5, and −5 + 5 = 0', 'Quotient x + 5, remainder 0'], 0, ['Coefficients: 1   0   4   −5', 'Coefficients: 1   4   −5   0', 'Put −1 in the box', 'Coefficients: 1   1   4   −5'], 'There is no x² term, so it needs a 0 placeholder: 1, 0, 4, −5. Then the quotient is x² + x + 5, remainder 0.'],
    ['f(x) = 2x + 1 and g(x) = x². Find f(g(3)).', ['g(3) = 9', 'f(g(3)) = f(9)', 'f(9) = 2(9) + 1 = 19'], -1, [], 'Inside first: g(3) = 9, then f(9) = 19. Every line is right.'],
    ['Find the range of y = −(x − 2)² + 5.', ['It opens down, and the vertex is (2, 5)', 'The range uses the x of the vertex', 'Range: y ≤ 2'], 1, ['The range uses the y of the vertex: y ≤ 5', 'The range is y ≥ 5', 'The range is all real numbers', 'The range is x ≤ 2'], 'Range is about y. It opens down from a top of y = 5, so the range is y ≤ 5.'],
    ['Describe the end behavior of y = −2x³ + x.', ['Leading term −2x³: odd degree, negative', 'Start on the right: the right end goes up', 'So the left end goes down'], 1, ['The right end goes down, so the left end goes up', 'Both ends go up', 'Both ends go down', 'The right end goes up, so the left end goes up too'], 'Negative leading coefficient: the right end goes DOWN. Odd degree: the ends go opposite ways, so the left end goes up.'],
    ['Find the zeros of y = (x + 2)²(x − 1).', ['Zeros: x = 2 and x = 1', 'x = 2 has multiplicity 2: it bounces', 'x = 1 has multiplicity 1: it crosses'], 0, ['Zeros: x = −2 and x = 1', 'Zeros: x = 2 and x = −1', 'Zeros: x = −2 and x = −1', 'Zeros: x = 4 and x = 1'], 'Set each factor = 0: x + 2 = 0 gives x = −2. The zeros are −2 (bounces) and 1 (crosses).'],
    ['Solve √(x + 5) = x − 1.', ['Square both sides: x + 5 = x² − 2x + 1', '0 = x² − 3x − 4 = (x − 4)(x + 1)', 'x = 4 or x = −1', 'Answer: x = 4 and x = −1'], 3, ['Check both: only x = 4 works', 'Only x = −1 works', 'Both work, so keep both', 'Neither works: no solution'], 'Always check. x = 4: √9 = 3 ✓. x = −1: √4 = 2, but −1 − 1 = −2 ✗. Only x = 4.'],
    ['Write y = (x + 3)² − 4 in standard form.', ['y = (x + 3)² − 4', 'y = x² + 9 − 4', 'y = x² + 5'], 1, ['y = x² + 6x + 9 − 4', 'y = x² + 3x + 9 − 4', 'y = x² + 6x − 4', 'y = x² − 6x + 9 − 4'], '(x + 3)² = (x + 3)(x + 3) = x² + 6x + 9. Don’t forget the middle term! y = x² + 6x + 5.']
  ];
  GAMES.doctor = { title: 'Error Doctor', icon: '🩺', rounds: 8, secs: 50, group: 'big',
    blurb: 'A worked solution with one mistake, the kind real students make. Tap the line that goes wrong, then pick the fix. Some have no mistake at all.',
    how: ['The board shows a worked solution, line by line.', 'Tap the line where it first goes wrong. Then pick the fix. Right line = half a point, right fix = the other half.', 'Some solutions are perfect. If you think so, tap ✅ No mistake. Spotting a perfect one counts double.', 'Your team scores by how many of you diagnose it right.'],
    deck: function (n) { var bad = [], ok = []; CASES.forEach(function (c, k) { (c[2] < 0 ? ok : bad).push(k); });
      var nOk = Math.max(1, Math.round(n * 0.25)), ks = shuffle(shuffle(bad).slice(0, n - nOk).concat(shuffle(ok).slice(0, nOk)));
      return ks.map(function (k) { return { k: k, o: shuffle([0, 1, 2, 3]) }; }); },
    ask: function (it) { var c = CASES[it.k]; return { text: c[0], lines: c[1], fix: c[2] < 0 ? [] : it.o.map(function (j) { return c[3][j]; }) }; },
    right: function (it, v) { var c = CASES[it.k]; if (!v || v.l == null) return 0; if (c[2] < 0) return v.l === -1 ? 1 : 0; return v.l === c[2] ? (it.o[v.f] === 0 ? 1 : 0.5) : 0; },
    label: function (it, v) { return !v || v.l == null ? '' : v.l === -1 ? 'No mistake' : 'Line ' + (v.l + 1); },
    score: function (it, G, st) { return std(it, G, st, CASES[it.k][2] < 0 ? 2 : 1); },
    reveal: function (it) { var c = CASES[it.k]; return { ans: c[2] < 0 ? 'No mistake: every line is right' : 'Line ' + (c[2] + 1) + ' goes wrong. Fix: ' + c[3][0], rule: c[4].replace(/<sup>(.*?)<\/sup>/g, '^($1)') }; },
    board: function (it, el, G) { var c = CASES[it.k];
      el.innerHTML = '<div class="small mute">🩺 Find the first mistake</div><div class="cgq cgmath">' + rich(c[0]) + '</div><ol class="cgwork">' + c[1].map(function (L, k) { return '<li data-l="' + k + '">' + esc(L) + '</li>'; }).join('') + '</ol><p class="cgbig">📱 Tap the line with the mistake (or ✅ No mistake), then pick the fix.</p>'; },
    showBoard: function (it, el, G) { var c = CASES[it.k];
      [].forEach.call(el.querySelectorAll('.cgwork li'), function (li) { var k = +li.getAttribute('data-l'); if (k === c[2]) { li.className = 'bad'; li.insertAdjacentHTML('beforeend', '<div class="fixd">✔ ' + esc(c[3][0]) + '</div>'); } else if (c[2] < 0) li.className = 'good'; });
      if (c[2] < 0) el.insertAdjacentHTML('beforeend', '<div class="cgstamp ok">✅ No mistake!</div>'); },
    pad: function (q, el, send, mine) { var v = mine && mine.l != null ? { l: mine.l, f: mine.f } : {};
      function draw() {
        el.innerHTML = '<p class="cgmath"><b>' + rich(q.text) + '</b></p><div class="small">1. Where does it first go wrong?</div><div class="cgpad">' + q.lines.map(function (L, k) { return '<button data-l="' + k + '"' + (v.l === k ? ' class="on"' : '') + '><b>' + (k + 1) + '.</b> ' + esc(L) + '</button>'; }).join('') +
          '<button data-l="-1"' + (v.l === -1 ? ' class="on"' : '') + '>✅ No mistake</button></div>' +
          (v.l != null && v.l >= 0 ? '<div class="small" style="margin-top:10px">2. Pick the fix for line ' + (v.l + 1) + ':</div><div class="cgpad">' + q.fix.map(function (F, k) { return '<button data-f="' + k + '"' + (v.f === k ? ' class="on"' : '') + '>' + esc(F) + '</button>'; }).join('') + '</div>' : '');
        [].forEach.call(el.querySelectorAll('[data-l]'), function (b) { b.onclick = function () { v.l = +b.getAttribute('data-l'); if (v.l === -1) { delete v.f; send({ l: -1 }); } else if (v.f != null) send({ l: v.l, f: v.f }); draw(); }; });
        [].forEach.call(el.querySelectorAll('[data-f]'), function (b) { b.onclick = function () { v.f = +b.getAttribute('data-f'); send({ l: v.l, f: v.f }); draw(); }; });
      }
      draw(); } };

  // =====================================================================================================
  // 🎯 ZERO HUNT: pick a number, test it with synthetic division, type the remainder. Bigger zeros are worth more.
  // =====================================================================================================
  var ZC = [-4, -3, -2, -1, 1, 2, 3, 4];
  function zval(c) { var a = Math.abs(c); return a <= 1 ? 1 : a === 2 ? 2 : 3; }
  function zeroItem() {
    var roots = shuffle(ZC).slice(0, 3); if (Math.random() < 0.3) roots[2] = roots[1];      // sometimes a double zero
    var cs = [1]; roots.forEach(function (r) { var nx = cs.concat([0]); for (var i = cs.length; i > 0; i--) nx[i] -= r * cs[i - 1]; cs = nx; });
    return { cs: cs, roots: roots.slice().sort(function (a, b) { return a - b; }) };
  }
  function zFact(roots) { var m = {}; roots.forEach(function (r) { m[r] = (m[r] || 0) + 1; }); return Object.keys(m).map(Number).sort(function (a, b) { return a - b; }).map(function (r) { return '(' + xh(r) + ')' + sup(m[r]); }).join(''); }
  function zUniq(roots) { return roots.filter(function (r, k) { return roots.indexOf(r) === k; }); }
  GAMES.zeros = { title: 'Zero Hunt', icon: '🎯', rounds: 6, secs: 60, roundsOpts: [4, 6, 8], group: 'big',
    blurb: 'A polynomial and a row of numbers. Secretly pick one, test it with synthetic division, and type the remainder. A zero scores, and bigger zeros score more.',
    how: ['The board shows a polynomial and the numbers −4 to 4.', 'Pick ONE number. Test it with synthetic division on scratch paper, and type the remainder.', 'A remainder of 0 means you found a zero. ±1 is worth ★, ±2 is worth ★★, ±3 and ±4 are worth ★★★. A right remainder that isn’t 0 still earns ★.', 'Safe or risky? Small numbers are quick to test; big ones are worth more but are harder. A wrong remainder earns nothing, and only for you.'],
    deck: function (n) { var out = []; for (var k = 0; k < n; k++) out.push(zeroItem()); return out; },
    ask: function (it) { return { text: 'f(x) = ' + polyStr(it.cs), c: ZC }; },
    right: function (it, v) { return v && v.c != null && v.r != null && +v.r === evalP(it.cs, +v.c) ? 1 : 0; },
    label: function (it, v) { return v && v.c != null ? 'x = ' + mn(+v.c) : ''; },
    stars: function (it, v) { if (!this.right(it, v)) return 0; return evalP(it.cs, +v.c) === 0 ? zval(+v.c) : 1; },
    score: function (it, G, st) { var self = this, sum = G.score.map(function () { return 0; }), found = G.score.map(function () { return 0; });
      Object.keys(G.ans || {}).forEach(function (id) { var t = G.teamOf[id]; if (t == null || sum[t] == null) return; var s = self.stars(it, G.ans[id]); sum[t] += s; if (s && evalP(it.cs, +G.ans[id].c) === 0) found[t]++; });
      return { pts: st.map(function (s, t) { return s.den ? Math.round(100 * sum[t] / 3 / s.den) : 0; }), note: G.score.map(function (x, t) { return found[t] ? teamChip(t) + ' found ' + found[t] + ' zero' + (found[t] > 1 ? 's' : '') : ''; }).filter(Boolean).join(' · ') }; },
    reveal: function (it) { var u = zUniq(it.roots); return { ans: 'Zeros: ' + u.map(mn).join(', '), rule: 'f(x) = ' + zFact(it.roots).replace(/<sup>(\d)<\/sup>/g, function (m, d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+d); }) + '. A remainder of 0 means that number is a zero.' }; },
    board: function (it, el, G) { var show = G.phase === 'show' || G.solo && G.res && G.phase === 'show', pk = {};
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id]; if (v && v.c != null) pk[v.c] = (pk[v.c] || 0) + 1; });
      el.innerHTML = '<div class="small mute">🎯 Find a zero with synthetic division</div><div class="cgq cgmath" style="font-size:34px;text-align:center">f(x) = ' + polyStr(it.cs) + '</div><div class="cgzrow">' + ZC.map(function (c) { var r = evalP(it.cs, c), z = r === 0;
        return '<div class="' + (show ? (z ? 'z' : 'nz') : '') + '"><b>' + mn(c) + '</b><span class="st">' + '★★★'.slice(0, zval(c)) + '</span>' + (show ? '<span class="rm">' + (z ? '🎯 zero!' : 'R = ' + mn(r)) + '</span>' + (pk[c] ? '<span class="pk">' + (G.solo ? 'your pick' : pk[c] + ' picked') + '</span>' : '') : '') + '</div>'; }).join('') + '</div>' +
        (show ? '' : '<p class="cgbig">📱 Pick a number, do the synthetic division, and type the remainder.</p>'); },
    showBoard: function (it, el, G) { el.insertAdjacentHTML('beforeend', '<div class="cgbig cgmath" style="margin-top:10px">Factored: f(x) = ' + zFact(it.roots) + '</div>'); },
    pad: function (q, el, send, mine) { var c = mine && mine.c != null ? +mine.c : null, r = mine && mine.r;
      function draw() {
        el.innerHTML = '<p class="cgmath" style="font-size:20px"><b>' + rich(q.text) + '</b></p><div class="small">1. Pick a number to test:</div><div class="cgkeys">' + q.c.map(function (x) { return '<button data-c="' + x + '"' + (c === x ? ' class="on"' : '') + '>' + mn(x) + '<br><small>' + '★★★'.slice(0, zval(x)) + '</small></button>'; }).join('') + '</div>' +
          (c != null ? '<div class="small" style="margin-top:10px">2. Synthetic division with ' + mn(c) + ' in the box. The remainder is:</div><div id="cgkp"></div>' : '');
        [].forEach.call(el.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { c = +b.getAttribute('data-c'); r = null; draw(); }; });
        if (c != null) keypad(el.querySelector('#cgkp'), r, function (n) { r = n; send({ c: c, r: n }); }, 'the remainder');
      }
      draw(); } };

  // =====================================================================================================
  // 🧗 EXPONENT CLIMB: each player climbs their own ladder of exponent and radical questions; bank points or risk them
  // =====================================================================================================
  var RV = '√';
  function rt(n, inside) { return (n === 2 ? '' : '<sup>' + n + '</sup>') + RV + '(' + inside + ')'; }
  function mc(right, wrongs) { var ch = [right]; wrongs.forEach(function (w) { if (ch.length < 4 && ch.indexOf(w) < 0) ch.push(w); });
    for (var k = 1; ch.length < 4 && k < 30; k++) { var f = right.replace(/(\d+)(?!.*\d)/, function (m) { return String(+m + k); }); if (ch.indexOf(f) < 0) ch.push(f); } return ch; }
  var RUNGS = [
    function () { var a = rint(2, 7), b = rint(2, 6); return { q: 'Simplify: x' + sup(a) + ' · x' + sup(b), ch: mc(xp(a + b), [xp(a * b), '2' + xp(a + b), xp(a + b + 1)]), why: 'Multiplying: ADD the exponents. ' + a + ' + ' + b + ' = ' + (a + b) + '.' }; },
    function () { var a = rint(2, 5), b = rint(2, 4); return { q: 'Simplify: (x' + sup(a) + ')' + sup(b), ch: mc(xp(a * b), [xp(a + b), b + xp(a), xp(a * b + 1)]), why: 'A power of a power: MULTIPLY the exponents. ' + a + ' · ' + b + ' = ' + a * b + '.' }; },
    function () { var b = rint(2, 4), a = b + rint(2, 6); return { q: 'Simplify: x' + sup(a) + ' ÷ x' + sup(b), ch: mc(xp(a - b), [xp(a + b), a % b ? xp(a * b) : xp(a / b), xp(a - b - 1)]), why: 'Dividing: SUBTRACT the exponents. ' + a + ' − ' + b + ' = ' + (a - b) + '.' }; },
    function () { var c = pick([2, 3]), b = pick([2, 3]), a = rint(2, 4), C = Math.pow(c, b); return { q: 'Simplify: (' + c + 'x' + sup(a) + ')' + sup(b), ch: mc(C + xp(a * b), [c + xp(a * b), C + xp(a + b), c * b + xp(a * b)]), why: 'Raise BOTH parts: ' + c + sup(b) + ' = ' + C + ' and (x' + sup(a) + ')' + sup(b) + ' = x' + sup(a * b) + '.' }; },
    function () { var T = pick([[8, 2, 3], [27, 2, 3], [16, 3, 4], [32, 3, 5], [81, 3, 4], [125, 2, 3], [4, 3, 2], [9, 3, 2], [64, 2, 3], [25, 3, 2]]), r = Math.round(Math.pow(T[0], 1 / T[2])), v = Math.pow(r, T[1]);
      return { q: 'Evaluate: ' + T[0] + '<sup>' + T[1] + '/' + T[2] + '</sup>', ch: mc(String(v), [String(r), String(Math.pow(r, T[1] + 1)), String(T[0] * T[1])]), why: 'Root first: the ' + (T[2] === 2 ? 'square' : T[2] === 3 ? 'cube' : T[2] + 'th') + ' root of ' + T[0] + ' is ' + r + '. Then ' + r + '<sup>' + T[1] + '</sup> = ' + v + '.' }; },
    function () { var p = pick([2, 3, 5]), q = pick([2, 3, 4, 7]); if (p === q) q = q + 1; return { q: 'Write as a radical: x<sup>' + p + '/' + q + '</sup>', ch: mc(rt(q, 'x' + sup(p)), [rt(p, 'x' + sup(q)), rt(2, 'x' + sup(p * q)), 'x' + sup(p) + ' ÷ ' + q]), why: 'The bottom of the fraction is the root; the top is the power: x<sup>' + p + '/' + q + '</sup> = ' + rt(q, 'x' + sup(p)) + '.' }; },
    function () { var b = pick([2, 3, 5, 6, 7]), a = rint(2, 7), n = a * a * b; return { q: 'Simplify: √' + n, ch: mc(a + '√' + b, [b + '√' + a, a * a + '√' + b, (a + 1) + '√' + b]), why: n + ' = ' + a * a + ' · ' + b + '. √' + a * a + ' = ' + a + ', so √' + n + ' = ' + a + '√' + b + '.' }; },
    function () { var b = pick([2, 3, 4, 5]), k = pick([2, 3]), n = k * k * k * b; return { q: 'Simplify: <sup>3</sup>√' + n, ch: mc(k + '<sup>3</sup>√' + b, [b + '<sup>3</sup>√' + k, k * k * k + '<sup>3</sup>√' + b, k + '√' + (k * b)]), why: n + ' = ' + k * k * k + ' · ' + b + ', and ' + k * k * k + ' = ' + k + '³. So <sup>3</sup>√' + n + ' = ' + k + '<sup>3</sup>√' + b + '.' }; },
    function () { var b = pick([2, 3, 5]), a = rint(2, 5), c = rint(2, 4); if (c === a) c++; var m = rint(1, 3), A = a * a * b, C = c * c * b, s = m * a + c;
      return { q: 'Simplify: ' + (m > 1 ? m : '') + '√' + A + ' + √' + C, ch: mc(s + '√' + b, [(m * a * c) + '√' + b, (a + c) + '√' + (2 * b), '√' + (m * m * A + C)]), why: (m > 1 ? m : '') + '√' + A + ' = ' + m * a + '√' + b + ' and √' + C + ' = ' + c + '√' + b + '. Like radicals add: ' + m * a + ' + ' + c + ' = ' + s + ', so ' + s + '√' + b + '.' }; },
    function () { var b = pick([2, 3, 5]), a = rint(2, 5), p = rint(1, 3), q = rint(1, 3), n = a * a * b;
      var y = function (k) { return 'y' + sup(k); }, X = function (k) { return 'x' + sup(k); };
      return { q: 'Simplify: √(' + n + X(2 * p + 1) + y(2 * q) + ')', ch: mc(a + X(p) + y(q) + '√(' + b + 'x)', [a + X(p + 1) + y(q) + '√' + b, a + X(p) + y(2 * q) + '√(' + b + 'x)', a * a + X(p) + y(q) + '√(' + b + 'x)']),
        why: n + ' = ' + a * a + ' · ' + b + '; x' + sup(2 * p + 1) + ' = x' + sup(2 * p) + ' · x; y' + sup(2 * q) + ' is a perfect square. Take out ' + a + ', x' + sup(p) + ', y' + sup(q) + '; ' + b + 'x stays inside.' }; }
  ];
  function climbVal(r) { return 10 * (r + 1); }
  GAMES.climb = { title: 'Exponent Climb', icon: '🧗', rounds: 10, secs: 40, roundsOpts: [8, 10, 12, 15], group: 'skill',
    blurb: 'Your own ladder of exponent and root questions, harder at every rung. After each answer, climb higher or bank your points.',
    how: ['Everyone climbs their own ladder. Each rung is a harder exponent or root question, worth more points (rung 1 = 10, rung 10 = 100).', 'Answer your question, and choose: 🧗 keep climbing, or 🏦 bank. A right answer climbs one rung either way.', 'Banked points are safe. Unbanked points are lost on a wrong answer, and you slip down one rung.', 'Your team’s score is its members’ banked points, averaged, so everyone counts. Everything banks at the end of the last round.'],
    init: function (G) { G.lvl = {}; G.un = {}; G.bk = {}; },
    deck: function (n) { var out = []; for (var k = 0; k < n; k++) out.push({ qs: RUNGS.map(function (f) { var x = f(), o = shuffle([0, 1, 2, 3]); return { q: x.q, ch: o.map(function (j) { return x.ch[j]; }), r: o.indexOf(0), why: x.why }; }) }); return out; },
    ask: function (it) { return { text: '🧗 Exponent Climb (each student had a question at their own rung)', rungs: it.qs.map(function (x) { return { q: x.q, ch: x.ch }; }) }; },
    pubx: function (q, G) { q.lv = G.lvl; q.un = G.un; q.bk = G.bk; if (G.phase === 'show') q.keys = G.deck[G.i].qs.map(function (x) { return [x.r, x.why]; }); },
    right: function (it, v) { return v && v.r != null && it.qs[v.r] && v.a === it.qs[v.r].r ? 1 : 0; },
    label: function () { return ''; },
    score: function (it, G, st, last) { var self = this, gain = G.score.map(function () { return 0; }), cnt = { up: 0, bank: 0, slip: 0 }, note = '';
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id], t = G.teamOf[id]; if (!v || v.a == null || t == null) return;
        var r = G.lvl[id] || 0;      // the rung the projector has for them
        var ok = self.right(it, v), before = G.bk[id] || 0;
        if (ok) { G.un[id] = (G.un[id] || 0) + climbVal(r); G.lvl[id] = Math.min(RUNGS.length - 1, r + 1); if (v.d === 'bank') { G.bk[id] = before + G.un[id]; G.un[id] = 0; cnt.bank++; } else cnt.up++; }
        else { G.un[id] = 0; G.lvl[id] = Math.max(0, r - 1); cnt.slip++; }
        if (G.solo) { var Q = it.qs[r]; note = (ok ? 'Right! ' : 'The answer was <b>' + Q.ch[Q.r] + '</b>. ') + Q.why; }
        gain[t] += (G.bk[id] || 0) - before; });
      if (last) Object.keys(G.teamOf).forEach(function (id) { var t = G.teamOf[id]; if (G.un[id]) { G.bk[id] = (G.bk[id] || 0) + G.un[id]; if (gain[t] != null) gain[t] += G.un[id]; G.un[id] = 0; } });
      G.climb = cnt;
      return { pts: st.map(function (s, t) { var den = Math.max(s.den || 0, 1); return Math.round(gain[t] / den); }), note: note || (cnt.up + ' climbed · ' + cnt.bank + ' banked · ' + cnt.slip + ' slipped' + (last ? ' · everything banked at the end' : '')) }; },
    reveal: function () { return { ans: 'Each climber had their own question', rule: 'Right: up one rung. Wrong: unbanked points are lost and you slip one rung. Banked points are safe.' }; },
    board: function (it, el, G) { var at = {}; Object.keys(G.teamOf).forEach(function (id) { var r = (G.lvl || {})[id] || 0; (at[r] = at[r] || []).push(G.teamOf[id]); });
      el.innerHTML = '<div class="cgq">🧗 Everyone has their own question, at their own rung</div><p class="cgbig">📱 Answer on your device, then choose: 🧗 climb or 🏦 bank.</p><div class="cgladder">' + range(RUNGS.length).reverse().map(function (r) {
        return '<div class="rg"><span class="rv">Rung ' + (r + 1) + ' · ' + climbVal(r) + '</span><span class="dots">' + (at[r] || []).map(function (t) { return '<i style="background:' + TEAMS[t][1] + '"></i>'; }).join('') + '</span></div>'; }).join('') + '</div>'; },
    showBoard: function (it, el, G) { var c = G.climb || { up: 0, bank: 0, slip: 0 }; el.insertAdjacentHTML('afterbegin', G.solo ? '' : '<div class="cgst"><div><b>🧗 ' + c.up + '</b><span>climbed</span></div><div><b>🏦 ' + c.bank + '</b><span>banked</span></div><div><b>⬇️ ' + c.slip + '</b><span>slipped</span></div></div>'); },
    after: function (s, me) { var q = s.q || {}, mine = (s.res && s.res.ok) ? s.res.ok[me] : undefined, r = q.lv ? (q.lv[me] || 0) : 0;
      return '<p style="text-align:center">You’re on rung <b>' + (r + 1) + '</b> · 🏦 banked <b>' + ((q.bk || {})[me] || 0) + '</b> · at risk <b>' + ((q.un || {})[me] || 0) + '</b></p>'; },
    pad: function (q, el, send, mine, t, me) { var r = (q.lv || {})[me] || 0, Q = q.rungs[r], a = mine && mine.a, d = (mine && mine.d) || 'climb';
      function draw() {
        el.innerHTML = '<div class="cgban" style="background:var(--card2);color:var(--ink);font-size:17px">🧗 Rung ' + (r + 1) + ' (' + climbVal(r) + ' pts) · 🏦 ' + ((q.bk || {})[me] || 0) + ' banked · ⚠️ ' + ((q.un || {})[me] || 0) + ' at risk</div><p class="cgmath" style="font-size:22px"><b>' + rich(Q.q) + '</b></p><div class="cgpad">' +
          Q.ch.map(function (c, k) { return '<button data-a="' + k + '"' + (a === k ? ' class="on"' : '') + '><b>' + 'ABCD'[k] + '.</b> <span class="cgmath">' + rich(c) + '</span></button>'; }).join('') + '</div>' +
          '<div class="cgrow"><h4>If I’m right:</h4><div class="cgseg"><button data-d="climb"' + (d === 'climb' ? ' class="on"' : '') + '>🧗 Keep climbing</button><button data-d="bank"' + (d === 'bank' ? ' class="on"' : '') + '>🏦 Bank my points</button></div></div>';
        [].forEach.call(el.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { a = +b.getAttribute('data-a'); draw(); send({ a: a, r: r, d: d }); }; });
        [].forEach.call(el.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { d = b.getAttribute('data-d'); draw(); if (a != null) send({ a: a, r: r, d: d }); }; });
      }
      draw(); } };

  function gOn(id) { try { return !window.ASLF || !window.ASLF.show || window.ASLF.show('games.' + id) !== false; } catch (e) { return true; } }      // Teacher Portal: a closed game leaves the menus
  var GROUPS = [['warm', '⚡ Quick warm-ups (5 to 10 minutes)', ['code', 'tug', 'match']], ['big', '🎲 Strategy games', ['launch', 'doctor', 'zeros']], ['skill', '🧗 Skill game', ['climb']]];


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
    function key(role) { return 'aslcool-algebra2-snd' + (role === 'p' ? '-p' : ''); }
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
    main.innerHTML = '<div class="crumbs"><a class="back" href="#/">← Home</a></div><div class="card"><h2>👥 Class games</h2><p>For the whole class, on the projector. Students join on their Chromebooks or phones at <b>asl.cool/algebra2</b> › <b>🙋 Join a class game</b>, with the code this screen shows. No sign-in and no names: everyone is put on a color team.</p>' +
      (old ? '<div class="fb ok" style="margin-bottom:12px"><b>A game is still open:</b> ' + GAMES[old.gid].icon + ' ' + esc(GAMES[old.gid].title) + ' · code ' + esc(old.code) + ' · ' + (old.phase === 'lobby' ? 'waiting to start' : old.phase === 'end' ? 'finished' : 'round ' + (old.i + 1) + ' of ' + old.deck.length) + '<div class="row" style="margin-top:8px"><button class="btn primary" id="cgcont">▶ Go back to it</button><button class="btn" id="cgdrop">✖ Close it</button></div></div>' : '') +
      GROUPS.map(function (gr) { var ids = gr[2].filter(gOn); if (!ids.length) return ''; return '<h3 style="margin:14px 0 8px">' + gr[1] + '</h3><div class="cgcards">' + ids.map(function (id) { var g = GAMES[id]; return '<button class="cgcard" data-g="' + id + '"><b>' + g.icon + ' ' + esc(g.title) + '</b>' + esc(g.blurb) + (g.teams ? '<div class="small" style="margin-top:6px">👥 Always ' + g.teams + ' teams</div>' : '') + '</button>'; }).join('') + '</div>'; }).join('') +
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
    main.innerHTML = '<div class="cgbar"><span style="font-size:28px">' + g.icon + '</span><b style="font-size:22px">' + esc(g.title) + '</b><span class="small">Join at <b>asl.cool/algebra2</b> › 🙋 Join a class game · code</span><span class="cgcode">' + esc(G.code) + '</span>' +
      '<span class="grow"></span><span id="cgnet" class="small">…</span><span id="cgcount" class="small"></span>' + FX.btn() + '<span class="cgring off" id="cgring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="bg" r="19" cx="22" cy="22"/><circle class="fg" r="19" cx="22" cy="22" pathLength="100" stroke-dasharray="100 100"/></svg><span class="cgtime" id="cgtime"></span></span></div>' +
      '<div class="cg"><div class="stage" id="cgstage"></div><div class="side"><div id="cgteams" style="display:grid;gap:8px"></div><div id="cgctl" style="display:grid;gap:8px"></div></div></div>';
    var stage = main.querySelector('#cgstage'); FX.wire(main);
    H.conn = Conn(wsUrl(G.code, 'role=host&k=' + G.k), onMsg, function (up) { var n = main.querySelector('#cgnet'); if (n) n.innerHTML = up ? '🟢 connected' : '🟠 reconnecting…'; if (up) publish(); });
    function onMsg(m) {
      if (m.t === 'roster') { H.on = m.on || {}; (m.ids || []).forEach(assign); if (m.r != null && m.r === rkey() && m.ans) Object.keys(m.ans).forEach(function (id) { G.ans[id] = m.ans[id]; }); save(G); publish(); side(); }
      if (m.t === 'join') { H.on[m.id] = 1; if (assign(m.id)) { save(G); publish(); } side(); }
      if (m.t === 'left') { delete H.on[m.id]; side(); }
      if (m.t === 'ans' && m.r === rkey() && G.phase === 'ask') { G.lk = G.lk || {}; G.cf = G.cf || {};
        if (m.v && m.v._lk) { G.lk[m.id] = 1; G.cf[m.id] = m.v._cf || 0; m.v = m.v._v; } else if (G.lk[m.id]) return;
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
        stage.innerHTML = '<div style="text-align:center"><div class="cgq">Join the game!</div><p class="cgbig">On a Chromebook or phone, go to</p><div style="font-size:48px;font-weight:900">asl.cool/algebra2</div><p class="cgbig">and tap <b>🙋 Join a class game</b>. The code is</p><div class="cgcode" style="font-size:90px">' + esc(G.code) + '</div>' +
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
      if (m.t === 'got' && P.s && m.r === P.s.r) { P.mine = m.v; if (m.v && m.v._lk && P.s.ph === 'ask') { lockedView(P.s); return; } var g = main.querySelector('#cgsent'); if (g) g.textContent = '✓ Sent! You can change it until time is up.'; }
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
      if (!newRound && s.ph === 'ask') return;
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
  var SOLOK = 'aslcool-algebra2-solo', SOLO_SKIP = {};
  var SOLO_NOTE = { tug: 'You pull for Red every round. Stretch rounds pull double.', launch: 'One ball each round. Through the hoop and into the zone!', zeros: 'Pick a number, do the synthetic division on paper, and type the remainder.', climb: 'Bank often to keep your points safe, or keep climbing for bigger ones.', doctor: 'Find the first line that goes wrong, or say it has no mistake.' };
  function soloBest() { try { return JSON.parse(localStorage.getItem(SOLOK) || '{}'); } catch (e) { return {}; } }
  function soloIds() { var out = []; GROUPS.forEach(function (gr) { gr[2].forEach(function (id) { if (!SOLO_SKIP[id] && gOn(id)) out.push(id); }); }); return out; }
  function solo(main, gid) {
    css(); stopHost(); stopPlayer(); wide(main, true);
    gid = gid || (/^#\/?solo\/(\w+)/.exec(location.hash) || [])[1];
    var best = soloBest();
    if (!gid || !GAMES[gid] || SOLO_SKIP[gid]) {
      main.innerHTML = '<div class="crumbs"><a class="back" href="#/">← Home</a></div><div class="card"><h2>🎮 Play solo</h2><p>The class games, just for you. No timer and no code: take your time, read every explanation, and try to beat your best score.</p>' +
        GROUPS.map(function (gr) { var ids = gr[2].filter(function (id) { return !SOLO_SKIP[id] && gOn(id); }); if (!ids.length) return ''; return '<h3 style="margin:14px 0 8px">' + gr[1].replace(/\s*\(.*\)/, '') + '</h3><div class="cgcards">' + ids.map(function (id) { var g = GAMES[id], b = best[id]; return '<a class="cgcard" href="#/solo/' + id + '"><b>' + g.icon + ' ' + esc(g.title) + '</b>' + esc(g.blurb) + (b ? '<div class="small" style="margin-top:6px">⭐ Your best: ' + b.s + ' (' + b.p + '% right)</div>' : '') + '</a>'; }).join('') + '</div>'; }).join('') + '</div>';
      return;
    }
    var g = GAMES[gid], ro = g.roundsOpts || [5, g.rounds, 10].filter(function (v, k, a) { return a.indexOf(v) === k; }).sort(function (x, y) { return x - y; });
    var intro = function () {
      main.innerHTML = '<div class="crumbs"><a class="back" href="#/solo">← Solo games</a></div><div class="card cgp" style="max-width:820px;margin:0 auto"><h2>' + g.icon + ' ' + esc(g.title) + ' <span class="small">solo</span></h2><p>' + esc(g.blurb) + '</p>' +
        (SOLO_NOTE[gid] ? '<div class="fb">🎮 <b>Solo:</b> ' + esc(SOLO_NOTE[gid]) + '</div>' : '') + '<h3>How to play</h3><ol>' + g.how.map(function (x) { return '<li>' + esc(x.replace(/ on your device/gi, '').replace(/your team’s|your team's/gi, 'your').replace(/your team/gi, 'you')) + '</li>'; }).join('') + '</ol>' +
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
      G.phase = 'ask'; G.ans = {}; cur = undefined;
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
      G.ans = { me: cur }; G.ansList = [cur];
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
  window.ALG2GAMES = { host: host, join: join, solo: solo, soloIds: soloIds, games: GAMES, groups: GROUPS, _stats: statsHtml, _mult: teamMult };
})();
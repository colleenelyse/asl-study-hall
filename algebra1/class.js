/* Algebra 1 class games (asl.cool/algebra1 #/class and #/join, 2026-12-12; forked from algebra2/class.js, same engine and room).
   The teacher's projector (#/class) runs the game; students join on Chromebooks or phones (#/join) with a 5-digit code.
   Forked from the AP Gov class-game engine (apgov/class.js, itself from dmv/class.js) and its small room on asl.cool (rt/dmv-room.js, /rt/dmv/<code>/...),
   which only passes messages along. No sign-in and no names: a student is a number (p1, p2...) on a color team.
   Teams score by the SHARE of their members who get it right (out of the larger of answers or half the team), so no one student can sink a team.
   Content is made in code from the course's lessons (every number is computed, and re-solved where it can be, so the answers are always right), plus Error Doctor's hand-checked worked solutions.
   Games: Crack the Code (Units 1-3; about a third of its rounds are pgen.js picture problems with whole-number answers, 2026-12-13), Slope Tug-of-War (4), Graph Match (3-4, 8), Where Do They Cross? (5), Error Doctor (all), Exponent Climb (6), Launch Challenge (8). Each also plays solo (#/solo).
   The room protocol (/rt/dmv/<code>/...) is shared with the other asl.cool sites and must not change. */
(function () {
  'use strict';
  var KEY = 'aslcool-algebra1-class', TOKK = 'aslcool-algebra1-ctok';
  var TEAMS = [['Red', '#ef5b5b', '🔴'], ['Blue', '#4ab0f5', '🔵'], ['Green', '#3ecf7a', '🟢'], ['Gold', '#f5c537', '🟡'], ['Purple', '#a685f2', '🟣'], ['Orange', '#ff9a3c', '🟠']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function hex(n) { var a = new Uint8Array(n / 2); (window.crypto || window.msCrypto).getRandomValues(a); return [].map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function now() { return Date.now(); }
  function rich(s) { return esc(s).replace(/&lt;(\/?)(i|b|em|strong|sup|sub|br)&gt;/g, '<$1$2>'); }      // keeps simple formatting and powers
  function strip(s) { return String(s || '').replace(/<\/?[a-z][^>]*>/gi, '').replace(/^(Right|Correct|Yes)[.!]\s*/i, ''); }
  function ref(src) { return src ? '<div class="cgref">📖 ' + esc(src) + '</div>' : ''; }
  function api(code, op, body) {
    return fetch(rtBase() + '/rt/dmv/' + code + '/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  function rtBase() { return window.ALG1_RT || window.ALG2_RT || window.GOV_RT || (/^https?:/.test(location.protocol) && /asl\.cool$/.test(location.hostname) ? location.origin : 'https:' + '/' + '/asl.cool'); }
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
      '.cgcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.cgcard{text-align:left;background:var(--card2);border:2px solid var(--line);border-radius:16px;padding:14px;color:inherit;font:inherit;cursor:pointer}.cgcard:hover,.cgcard.on{border-color:var(--purple)}.cgcard b{font-size:20px;display:block;margin-bottom:4px}.cgcov{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;object-position:50% 35%;border-radius:10px;margin-bottom:10px}.cgtro{display:block;width:150px;height:auto;margin:0 auto}' +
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
      '.cgsk{background:var(--card2);border:1px solid var(--line);border-left:10px solid #8a8fb5;border-radius:12px;padding:10px 14px;margin:8px 0}.cgsk.lo{border-left-color:#ff6b6b}.cgsk.mid{border-left-color:#f5c537}.cgsk.hi{border-left-color:#3ecf7a}.cgskw{font-weight:900}.cgskb{height:10px;border-radius:999px;background:var(--card);margin:6px 0;overflow:hidden}.cgskb i{display:block;height:100%;background:#8a8fb5}.cgsk.lo i{background:#ff6b6b}.cgsk.mid i{background:#f5c537}.cgsk.hi i{background:#3ecf7a}.cgskx{margin-top:6px}' +
      '@media print{body *{visibility:hidden}#cgstage,#cgstage *{visibility:visible}#cgstage{position:absolute;left:0;top:0;width:100%;background:#fff!important;color:#000!important}#cgstage *{color:#000!important;background:transparent!important;border-color:#888!important}#cgstage .cgskx,#cgstage #cgprint,#cgstage .cgbars,#cgstage .cgbl{display:none!important}#cgstage .cgskb{border:1px solid #888}#cgstage .cgskb i{background:#555!important}}' +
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
      '.cgcodes{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:26px;font-weight:900;margin:8px 0}.cgcodes span{min-width:38px;text-align:center;background:var(--card2);border:2px solid var(--yellow);border-radius:8px;padding:2px 6px;color:var(--yellow);animation:cgpop .5s both}.cgcodes span.off{border-color:var(--line);color:var(--k-mute,#999);animation:none}' +
      '.cgtb{border-collapse:collapse;margin:10px auto;font-size:24px;font-weight:800}.cgtb th,.cgtb td{border:2px solid var(--line);padding:6px 16px;text-align:center}.cgtb th{background:var(--card2)}#sop .cgtb{font-size:18px}' +
      '.cgpadfig svg{max-height:30vh}.cgxy{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.cgxy button{font:inherit;font-size:26px;font-weight:900;min-height:56px;border-radius:12px;border:3px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer}.cgxy button.on{border-color:var(--purple);background:#a685f233}.cgxy .mute{opacity:.6}' +
      '.cgladder{display:grid;gap:4px;margin-top:10px}.cgladder .rg{display:flex;align-items:center;gap:10px;background:var(--card2);border-radius:10px;padding:5px 10px;min-height:34px;border-left:6px solid #c9a46a}.cgladder .rv{width:130px;font-weight:800;font-size:14px;flex:none}.cgladder .dots{display:flex;flex-wrap:wrap;gap:4px}.cgladder i{width:16px;height:16px;border-radius:50%;box-shadow:0 0 0 2px #0008;animation:cgpop .4s both}' +
      '.cgpgrow{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:center;margin:6px 0}.cgpg .pgs,.cgpgpad .pgs{margin:0}.cgpgpad{max-width:520px;margin:0 auto 8px}.cgpgrow .pghide,.cgpgpad .pghide{display:none}.cgsolo .cgpgpad{display:none}@media (max-width:900px){.cgpgrow{grid-template-columns:1fr}}' +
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
  function cover(id) { return '<img class="cgcov" src="img/games/' + id + '.jpg" alt="" width="480" height="480" loading="lazy" onerror="this.remove()">'; }      // 2026-12-15 her game covers (zips 37, 38); decorative

  // =====================================================================================================
  // Algebra 1 math helpers (display uses a real minus sign −, powers as <sup>)
  // =====================================================================================================
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var v = 0; while (!v) v = rint(a, b); return v; }
  function mn(n) { n = Math.round(n * 1000) / 1000; return n < 0 ? '−' + (-n) : String(n); }
  function fr(v) { return v === 0.5 ? '½' : v === -0.5 ? '−½' : near(v, 1 / 3) ? '⅓' : near(v, -1 / 3) ? '−⅓' : near(v, 2 / 3) ? '⅔' : near(v, -2 / 3) ? '−⅔' : mn(v); }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  function coef(a, s) { return a === 1 ? s : a === -1 ? '−' + s : fr(a) + s; }
  function xh(h, v) { v = v || 'x'; return h === 0 ? v : h > 0 ? v + ' − ' + h : v + ' + ' + (-h); }
  function plusK(k) { return k === 0 ? '' : k > 0 ? ' + ' + k : ' − ' + (-k); }
  function more(a, s) { return a === 0 ? '' : a === 1 ? ' + ' + s : a === -1 ? ' − ' + s : a < 0 ? ' − ' + fr(-a) + s : ' + ' + fr(a) + s; }
  function sup(n) { return n === 1 ? '' : '<sup>' + mn(n) + '</sup>'; }
  function xp(n) { return n === 0 ? '1' : 'x' + sup(n); }
  function lin(m, b) { return m === 0 ? mn(b) : coef(m, 'x') + plusK(b); }                 // mx + b
  function stdF(A, B, C) { return coef(A, 'x') + more(B, 'y') + ' = ' + mn(C); }            // Ax + By = C
  function polyStr(cs) {      // coefficients, highest power first
    var deg = cs.length - 1, out = '';
    cs.forEach(function (c, k) { var p = deg - k; if (!c) return;
      var mag = Math.abs(c), body = p === 0 ? String(mag) : (mag === 1 ? '' : mag) + (p === 1 ? 'x' : 'x' + sup(p));
      out += out ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body; });
    return out || '0';
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function frac(n, d) { if (d === 0) return 'undefined'; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g; return d === 1 ? mn(n) : (n < 0 ? '−' : '') + Math.abs(n) + '/' + d; }
  function par(n) { return n < 0 ? '(' + mn(n) + ')' : mn(n); }
  function jsNum(n) { return '(' + n + ')'; }
  function same(A, B) { return A.length === B.length && A.every(function (x, k) { return near(x, B[k]); }); }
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
  // 🔢 CRACK THE CODE: solve for a whole number; every right answer opens part of the team's safe, and each answer's
  // last digit becomes the next digit of the code
  // =====================================================================================================
  function solveSteps(a, rhs, v) { return a === 1 ? 'x = ' + mn(v) : a === -1 ? '−x = ' + mn(rhs) + ', so x = ' + mn(v) : 'Divide by ' + mn(a) + ': x = ' + mn(v); }
  var CODE = [
    function () { var a = nz(-9, 9), x = rint(-9, 9), b = nz(-12, 12); if (Math.abs(a) === 1) a = 3; var c = a * x + b;
      return { u: 1, topic: 'Two-step equations', q: 'Solve: <b>' + coef(a, 'x') + plusK(b) + ' = ' + mn(c) + '</b><br>x = ?', a: x,
        why: (b > 0 ? 'Subtract ' + b + ' from' : 'Add ' + (-b) + ' to') + ' both sides: ' + coef(a, 'x') + ' = ' + mn(c - b) + '. ' + solveSteps(a, c - b, x) + '.' }; },
    function () { var a = pick([2, 3, 4, 5, -2, -3]), b = nz(-6, 6), c = nz(-9, 9), x = rint(-8, 8), d = a * (x + b) + c;
      return { u: 1, topic: 'Multi-step equations', q: 'Solve: <b>' + mn(a) + '(' + xh(-b) + ')' + plusK(c) + ' = ' + mn(d) + '</b><br>x = ?', a: x,
        why: 'Distribute the ' + mn(a) + ' to BOTH terms: ' + coef(a, 'x') + plusK(a * b) + plusK(c) + ' = ' + mn(d) + '. Combine: ' + coef(a, 'x') + plusK(a * b + c) + ' = ' + mn(d) + '. Then ' + coef(a, 'x') + ' = ' + mn(d - a * b - c) + ', so x = ' + mn(x) + '.' }; },
    function () { var a, c; do { a = nz(-6, 8); c = nz(-6, 6); } while (a + c === 0 || Math.abs(a + c) === 1 && Math.random() < 0.6); var b = nz(-9, 9), x = rint(-8, 8), d = (a + c) * x + b;
      return { u: 1, topic: 'Combining like terms', q: 'Solve: <b>' + coef(a, 'x') + plusK(b) + more(c, 'x') + ' = ' + mn(d) + '</b><br>x = ?', a: x,
        why: 'Combine the x terms first: ' + mn(a) + ' + ' + par(c) + ' = ' + mn(a + c) + ', so ' + coef(a + c, 'x') + plusK(b) + ' = ' + mn(d) + '. Then ' + coef(a + c, 'x') + ' = ' + mn(d - b) + ', so x = ' + mn(x) + '.' }; },
    function () { var a = rint(2, 9), c = nz(-5, 8); if (c === a) c = a - 1; if (c === 0) c = -2; var b = nz(-12, 12), x = rint(-8, 8), d = (a - c) * x + b;
      return { u: 1, topic: 'Variables on both sides', q: 'Solve: <b>' + coef(a, 'x') + plusK(b) + ' = ' + coef(c, 'x') + plusK(d) + '</b><br>x = ?', a: x,
        why: (c > 0 ? 'Subtract ' + coef(c, 'x') + ' from' : 'Add ' + coef(-c, 'x') + ' to') + ' both sides: ' + coef(a - c, 'x') + plusK(b) + ' = ' + mn(d) + '. Then ' + coef(a - c, 'x') + ' = ' + mn(d - b) + ', so x = ' + mn(x) + '.' }; },
    function () { var a = pick([2, 3, 4, 5]), b = nz(-5, 5), c = pick([1, 2, 3, -1, -2]); if (c === a) c = -1; var x = rint(-6, 6), d = a * (x + b) - c * x;
      return { u: 1, topic: 'Variables on both sides', q: 'Solve: <b>' + a + '(' + xh(-b) + ') = ' + coef(c, 'x') + plusK(d) + '</b><br>x = ?', a: x,
        why: 'Distribute: ' + coef(a, 'x') + plusK(a * b) + ' = ' + coef(c, 'x') + plusK(d) + '. Move the x terms to one side: ' + coef(a - c, 'x') + plusK(a * b) + ' = ' + mn(d) + '. Then ' + coef(a - c, 'x') + ' = ' + mn(d - a * b) + ', so x = ' + mn(x) + '.' }; },
    function () { var a = pick([2, 3, 4, 5, 6]), k = rint(-6, 6), x = a * k, b = nz(-9, 9), c = k + b;
      return { u: 1, topic: 'Equations with fractions', q: 'Solve: <b>x/' + a + plusK(b) + ' = ' + mn(c) + '</b><br>x = ?', a: x,
        why: (b > 0 ? 'Subtract ' + b : 'Add ' + (-b)) + ': x/' + a + ' = ' + mn(k) + '. Undo dividing by MULTIPLYING by ' + a + ': x = ' + mn(k) + ' · ' + a + ' = ' + mn(x) + '.' }; },
    function () { var a = nz(-5, 5); if (Math.abs(a) === 1) a = a * 2; var bnd = rint(-6, 6), b = nz(-9, 9), c = a * bnd + b, ops = ['<', '≤', '>', '≥'], op = pick(ops);
      var flip = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' }, op2 = a < 0 ? flip[op] : op;
      return { u: 2, topic: 'Solving inequalities', q: 'Solve: <b>' + coef(a, 'x') + plusK(b) + ' ' + op + ' ' + mn(c) + '</b><br>The answer is x ' + op2 + ' <b>▢</b>. What number goes in the box?', a: bnd,
        why: (b > 0 ? 'Subtract ' + b : 'Add ' + (-b)) + ': ' + coef(a, 'x') + ' ' + op + ' ' + mn(c - b) + '. Divide by ' + mn(a) + (a < 0 ? ' and FLIP the sign (you divided by a negative)' : '') + ': x ' + op2 + ' ' + mn(bnd) + '.' }; },
    function () {       // counting tests the direction and the open/closed end
      var a = nz(-4, 4); if (Math.abs(a) === 1) a = a * 3; var bnd = rint(2, 8), b = nz(-9, 9), c = a * bnd + b, op = pick(['<', '≤', '>', '≥']), flip = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' }, op2 = a < 0 ? flip[op] : op, cnt = 0, k;
      for (k = 1; k <= 10; k++) { var L = a * k + b; if (op === '<' ? L < c : op === '≤' ? L <= c : op === '>' ? L > c : L >= c) cnt++; }
      return { u: 2, topic: 'Solving inequalities', q: '<b>' + coef(a, 'x') + plusK(b) + ' ' + op + ' ' + mn(c) + '</b><br>How many of the whole numbers 1, 2, 3, … 10 make it true?', a: cnt,
        why: 'Solve it: ' + coef(a, 'x') + ' ' + op + ' ' + mn(c - b) + ', so x ' + op2 + ' ' + bnd + (a < 0 ? ' (the sign FLIPS: you divided by a negative)' : '') + '. ' + (op2 === '<' || op2 === '≤' ? 'Count up from 1' : 'Count down from 10') + (op2 === '≤' || op2 === '≥' ? ', and ' + bnd + ' itself counts' : ', but ' + bnd + ' itself does not count') + ': ' + cnt + ' numbers.' }; },
    function () { var m = nz(-5, 6), b = nz(-9, 9), x = rint(-7, 7), y = m * x + b;
      return { u: 3, topic: 'Function notation', q: 'f(x) = ' + lin(m, b) + '<br>If <b>f(x) = ' + mn(y) + '</b>, what is x?', a: x,
        why: 'f(x) = ' + mn(y) + ' means ' + lin(m, b) + ' = ' + mn(y) + '. ' + (b > 0 ? 'Subtract ' + b : 'Add ' + (-b)) + ': ' + coef(m, 'x') + ' = ' + mn(y - b) + ', so x = ' + mn(x) + '. (It asks for the INPUT x, not f(' + mn(y) + ').)' }; },
    function () { var a = pick([1, 2, 3, -1, -2]), x = pick([-3, -2, -1, 2, 3, 4]), b = rint(-5, 5), c = rint(-9, 9), v = a * x * x + b * x + c;
      return { u: 3, topic: 'Evaluating functions', q: 'f(x) = ' + polyStr([a, b, c]) + '<br>What is <b>f(' + mn(x) + ')</b>?', a: v,
        why: 'Plug in x = ' + mn(x) + ' with parentheses: ' + (a === 1 ? '' : a === -1 ? '−' : mn(a)) + '(' + mn(x) + ')²' + (b ? (b < 0 ? ' − ' : ' + ') + Math.abs(b) + '(' + mn(x) + ')' : '') + plusK(c) + ' = ' + mn(a * x * x) + plusK(b * x) + plusK(c) + ' = ' + mn(v) + '.' + (x < 0 ? ' (' + mn(x) + ')² is ' + x * x + ', never ' + mn(-x * x) + '.' : '') }; },
    function () { var w = rint(2, 12), l = w + rint(1, 9), P = 2 * l + 2 * w;
      return { u: 1, topic: 'Literal equations', q: 'The perimeter of a rectangle is <b>P = 2l + 2w</b>.<br>If P = ' + P + ' and l = ' + l + ', what is <b>w</b>?', a: w,
        why: 'Put in what you know: ' + P + ' = 2(' + l + ') + 2w = ' + 2 * l + ' + 2w. Subtract ' + 2 * l + ': 2w = ' + (P - 2 * l) + '. Divide by 2: w = ' + w + '.' }; },
    function () { var S = pick([['A gym', 'to join', 'per month', 'months'], ['A phone plan', 'to start', 'per month', 'months'], ['A bowling alley', 'for shoes', 'per game', 'games'], ['A taxi', 'to start a ride', 'per mile', 'miles']]), j = pick([10, 15, 20, 25, 30, 40]), p = pick([3, 4, 5, 6, 8, 12, 15]), n = rint(3, 12), t = j + p * n;
      return { u: 1, topic: 'Word problems', q: S[0] + ' costs $' + j + ' ' + S[1] + ' plus $' + p + ' ' + S[2] + '. The total was <b>$' + t + '</b>.<br>How many ' + S[3] + '?', a: n,
        why: 'Write it: ' + j + ' + ' + p + 'x = ' + t + '. Subtract ' + j + ': ' + p + 'x = ' + (t - j) + '. Divide by ' + p + ': x = ' + n + ' ' + S[3] + '.' }; },
    function () { var a = nz(-6, 6), b = rint(1, 8), big = Math.random() < 0.5, v = big ? a + b : a - b;
      return { u: 2, topic: 'Absolute value equations', q: 'Solve: <b>|' + xh(a) + '| = ' + b + '</b><br>What is the ' + (big ? '<b>larger</b>' : '<b>smaller</b>') + ' solution?', a: v,
        why: 'Two cases: ' + xh(a) + ' = ' + b + ' gives x = ' + mn(a + b) + ', and ' + xh(a) + ' = −' + b + ' gives x = ' + mn(a - b) + '. The ' + (big ? 'larger' : 'smaller') + ' one is ' + mn(v) + '.' }; },
    function () { var a = rint(2, 6), m = pick([2, 3, 4]), n = rint(1, 4), p = rint(1, 5), q = m * Math.pow(n + p, 2), v = a + q;
      return { u: 1, topic: 'Order of operations', q: 'Evaluate: <b>' + a + ' + ' + m + '(' + n + ' + ' + p + ')<sup>2</sup></b>', a: v,
        why: 'Parentheses first: ' + n + ' + ' + p + ' = ' + (n + p) + '. Then the exponent: ' + (n + p) + '² = ' + (n + p) * (n + p) + '. Then multiply: ' + m + ' · ' + (n + p) * (n + p) + ' = ' + q + '. Add last: ' + a + ' + ' + q + ' = ' + v + '.' }; }
  ];
  // 📷 picture rounds (pgen.js): word problems on real pictures whose answer is a whole number; new numbers every game
  function pgOn() { try { return !!(window.GEO && GEO.pgen) && (!window.ASLF || !window.ASLF.show || window.ASLF.show('picprob') !== false); } catch (e) { return false; } }
  function pgNum(a) { var m = String(a).replace(/,/g, '').match(/^\$?(−|-)?(\d+)( ?°F| ?°C|( [a-z]+){0,2})$/); return m ? (m[1] ? -1 : 1) * +m[2] : null; }
  var PGW = null;
  function pgWhole() {       // templates for Units 1-3 whose answers are always a whole number
    if (PGW) return PGW; PGW = [];
    if (!pgOn()) return PGW;
    GEO.pgen.list.forEach(function (tp) { if (!GEO.pgen.active(tp) || !/^[123]\./.test(tp.t)) return;
      for (var s = 1; s <= 30; s++) { var o = GEO.pgen.inst(tp, s * 9973); if (!o || pgNum(o.a) == null) return; }
      PGW.push(tp.id); });
    return PGW;
  }
  function pgCodeItem() {
    var ids = pgWhole(); if (!ids.length) return null;
    for (var t = 0; t < 8; t++) { var id = pick(ids), seed = (Math.random() * 4294967295) >>> 0, o = GEO.pgen.inst(GEO.pgen.get(id), seed), a = o && pgNum(o.a);
      if (a != null) return { pg: [id, seed], u: +String(o.t).charAt(0), topic: 'Picture problem', q: o.q + '<br><i>Type just the number' + (/^\$/.test(o.a) ? ' of dollars' : '') + '.</i>', a: a, why: o.why }; }
    return null;
  }
  function pgPic(pg, cls) { try { var o = GEO.pgen.inst(GEO.pgen.get(pg[0]), pg[1]); return o ? '<div class="' + cls + '">' + GEO.pgen.html(o) + '</div>' : ''; } catch (e) { return ''; } }
  function codeDigits(G) { var k = G.i + (G.phase === 'show' || G.phase === 'end' ? 1 : 0); return G.deck.map(function (it, j) { return j < k ? String(Math.abs(it.a) % 10) : '_'; }); }
  GAMES.code = { title: 'Crack the Code', icon: '🔢', rounds: 10, secs: 60, group: 'warm',
    blurb: 'Solve equations and inequalities. Every answer is a whole number. Each right answer opens more of your team’s safe, and each answer’s last digit adds to the code.',
    how: ['A problem appears: an equation, an inequality, a formula, or a word problem. 📷 About a third are picture problems: the numbers are on the picture, new every game.', 'Work it out on scratch paper, type the number on your keypad, and press ✔ Enter. You can change it until time is up.', 'Your team’s safe opens by how many of you get it right. 💎 Diamond rounds count double.', 'When the answer shows, read the steps: they are the fastest way to fix a mistake.'],
    deck: function (n) { var kinds = shuffle(range(CODE.length)), out = [];
      var npg = pgWhole().length ? Math.max(1, Math.round(n / 3)) : 0, pgAt = shuffle(range(n)).slice(0, npg);
      for (var k = 0; k < n; k++) { var x = (pgAt.indexOf(k) >= 0 && pgCodeItem()) || CODE[kinds[k % kinds.length]](); x.dbl = k > 0 && Math.random() < 0.25 ? 1 : 0; out.push(x); } return out; },
    ask: function (it) { return { text: it.q, dbl: it.dbl, topic: it.topic, pg: it.pg }; },
    right: function (it, v) { return v && v.a != null && +v.a === it.a ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? mn(+v.a) : ''; },
    score: function (it, G, st) { return std(it, G, st, it.dbl ? 2 : 1); },
    reveal: function (it) { return { ans: 'The answer is ' + mn(it.a), rule: strip(it.why), src: 'Unit ' + it.u + ' · ' + it.topic }; },
    board: function (it, el, G) { var max = Math.max(100, G.deck.length * 120);
      el.innerHTML = (it.dbl ? '<span class="cgdbl">💎 Diamond round: double points</span>' : '') + '<div class="small mute">' + esc(it.topic) + '</div>' + (it.pg ? '<div class="cgpgrow">' + pgPic(it.pg, 'cgpg') + '<div class="cgq" style="font-size:26px">' + rich(it.q) + '</div></div>' : '<div class="cgq cgmath" style="font-size:32px">' + rich(it.q) + '</div>') + '<p class="cgbig">📱 Type the number on your keypad.</p>' +
        '<div class="cgcodes" aria-label="The code so far">🔐 ' + codeDigits(G).map(function (d) { return '<span' + (d === '_' ? ' class="off"' : '') + '>' + d + '</span>'; }).join('') + '</div>' +
        '<div class="cgvault">' + G.score.map(function (s, t) { var p = Math.min(100, Math.round(100 * s / max)), fp = G.snap ? Math.min(100, Math.round(100 * (G.snap.score[t] || 0) / max)) : p; return '<div style="--c:' + TEAMS[t][1] + '"><div class="door">' + (p >= 100 ? '🔓' : '🔐') + '</div>' + teamChip(t) + '<div class="bar"><i style="--from:' + fp + '%;width:' + p + '%"></i></div><div class="small">' + p + '% open</div></div>'; }).join('') + '</div>'; },
    showBoard: function (it, el, G) { var wrong = {}, w = null, wn = 0;
      (G.ansList || []).forEach(function (v) { if (v && v.a != null && +v.a !== it.a) wrong[v.a] = (wrong[v.a] || 0) + 1; }); Object.keys(wrong).forEach(function (k) { if (wrong[k] > wn) { wn = wrong[k]; w = +k; } });
      el.insertAdjacentHTML('beforeend', '<div class="cgstamp ok">🔓 ' + mn(it.a) + '</div>' + (w != null && !G.solo ? '<div class="fb no" style="margin-top:10px"><b>Many typed ' + mn(w) + '.</b> Check the steps below.</div>' : '')); },
    pad: function (q, el, send, mine) {
      el.innerHTML = (q.dbl ? '<span class="cgdbl">💎 Double points</span>' : '') + (q.pg ? pgPic(q.pg, 'cgpgpad') : '') + '<p class="cgmath"><b>' + rich(q.text) + '</b></p><div id="cgkp"></div>';
      keypad(el.querySelector('#cgkp'), mine && mine.a, function (n) { send({ a: n }); }); } };

  // =====================================================================================================
  // 🪢 SLOPE TUG-OF-WAR (2 teams): slope from two points, a graph, or a table; slope and y-intercept from equations
  // =====================================================================================================
  function slopeCh(n, d) {      // the right slope first, then real mistakes: upside down, wrong sign
    if (d === 0) return ['undefined', '0', '1', mn(n)];
    if (n === 0) return ['0', 'undefined', '1', '−1'];
    var out = [frac(n, d)];
    [frac(d, n), frac(-n, d), frac(-d, n), frac(n + d, d), frac(n, d + (d > 0 ? 1 : -1)), frac(2 * n, d)].forEach(function (c) { if (out.length < 4 && out.indexOf(c) < 0) out.push(c); });
    return out;
  }
  function numCh(v, ws) { var out = [mn(v)]; ws.concat([v + 1, v - 1, v + 2, -v - 1]).forEach(function (w) { var s = typeof w === 'string' ? w : mn(w); if (out.length < 4 && out.indexOf(s) < 0) out.push(s); }); return out; }
  function rr() { var run = pick([1, 2, 3, 4, 5]) * pick([1, -1]), rise = rint(-6, 6); return [rise, run]; }
  function tugItem() {
    var mode = pick(['pts', 'pts', 'graph', 'table', 'si', 'std', 'ps']), it = { mode: mode }, R, x1, y1;
    if (mode === 'pts') { R = rr(); if (Math.random() < 0.1) R = [nz(-6, 6), 0]; x1 = rint(-7, 7 - Math.abs(R[1])); y1 = rint(-8, 8); if (Math.abs(y1 + R[0]) > 9) y1 = -y1;
      var A = [x1, y1], B = [x1 + R[1], y1 + R[0]]; if (Math.random() < 0.5 && R[1] !== 0) { var t = A; A = B; B = t; }
      it.q = 'What is the slope of the line through <b>(' + mn(A[0]) + ', ' + mn(A[1]) + ')</b> and <b>(' + mn(B[0]) + ', ' + mn(B[1]) + ')</b>?'; it.ch = slopeCh(B[1] - A[1], B[0] - A[0]);
      it.why = R[1] === 0 ? 'The x values are the same, so the run is 0. You can’t divide by 0: the slope is undefined (a vertical line).' : 'Slope = (change in y) ÷ (change in x) = (' + mn(B[1]) + ' − ' + par(A[1]) + ') ÷ (' + mn(B[0]) + ' − ' + par(A[0]) + ') = ' + mn(B[1] - A[1]) + ' ÷ ' + par(B[0] - A[0]) + ' = ' + it.ch[0] + '.';
    } else if (mode === 'graph') {
      do { R = rr(); } while (R[1] === 0 || Math.abs(R[0]) > 5 || Math.abs(R[1]) > 4);
      x1 = rint(-5, 5 - Math.abs(R[1])); if (R[1] < 0) x1 = rint(-5 + Math.abs(R[1]), 5); y1 = rint(-5, 5 - Math.max(0, R[0])); if (y1 + R[0] < -5) y1 = -5 - R[0];
      var m = R[0] / R[1], b = y1 - m * x1, x2 = x1 + R[1], y2 = y1 + R[0];
      it.fs = { alt: 'A line on a grid through two marked points.', grid: [-6, 6, -6, 6], fn: [{ e: jsNum(m) + '*x+' + jsNum(b), c: 'a' }], pt: [[x1, y1, 'closed', '', 'b'], [x2, y2, 'closed', '', 'b']] };
      it.q = 'What is the slope of this line? Count the rise and the run between the two dots.'; it.ch = slopeCh(R[0], R[1]);
      it.why = 'From (' + mn(Math.min(x1, x2)) + ', ' + mn(x1 < x2 ? y1 : y2) + ') to (' + mn(Math.max(x1, x2)) + ', ' + mn(x1 < x2 ? y2 : y1) + '): run ' + Math.abs(R[1]) + ' to the right, rise ' + mn(R[1] > 0 ? R[0] : -R[0]) + '. Slope = rise ÷ run = ' + it.ch[0] + (R[0] === 0 ? ' (flat).' : R[0] / R[1] > 0 ? ' (it goes up, so it is positive).' : ' (it goes down, so it is negative).');
    } else if (mode === 'table') {
      var s = pick([1, 2]), d = s === 2 ? pick([1, 2]) : 1, n = nz(-4, 4), x0 = rint(-3, 2), y0 = rint(-6, 6), sl = n / d;
      if (s === 2 && d === 1 && Math.random() < 0.5) d = 2;
      it.tb = range(4).map(function (k) { return [x0 + k * s, y0 + k * s * n / d]; });
      if (!it.tb.every(function (r) { return Math.round(r[1]) === r[1]; })) { d = 1; it.tb = range(4).map(function (k) { return [x0 + k * s, y0 + k * s * n]; }); sl = n; }
      it.q = 'This table shows a linear function. What is its <b>rate of change</b> (slope)?'; it.ch = slopeCh(n, d);
      it.why = 'Each time x goes up ' + s + ', y changes by ' + mn(it.tb[1][1] - it.tb[0][1]) + '. Rate of change = ' + mn(it.tb[1][1] - it.tb[0][1]) + ' ÷ ' + s + ' = ' + it.ch[0] + '.';
    } else if (mode === 'si') {
      var m2 = nz(-6, 6), b2 = nz(-9, 9), askB = Math.random() < 0.4;
      it.q = 'y = <b>' + lin(m2, b2) + '</b><br>What is the ' + (askB ? '<b>y-intercept</b>' : '<b>slope</b>') + '?';
      it.ch = askB ? numCh(b2, [m2, -b2, '(' + mn(b2) + ', 0)']) : numCh(m2, [b2, -m2, frac(1, m2)]);
      it.why = 'In y = mx + b, m is the slope and b is the y-intercept. Here m = ' + mn(m2) + ' and b = ' + mn(b2) + '.';
    } else if (mode === 'std') {
      var A2 = rint(1, 6), B2 = nz(-5, 5), k = nz(-4, 4), C2 = B2 * k, askB2 = Math.random() < 0.45;
      if (A2 === Math.abs(B2) && !askB2) A2 = A2 + 1;
      it.q = '<b>' + stdF(A2, B2, C2) + '</b><br>What is the ' + (askB2 ? '<b>y-intercept</b>' : '<b>slope</b>') + '?';
      it.ch = askB2 ? numCh(k, [C2, -k, frac(C2, A2)]) : slopeCh(-A2, B2).slice(0, 1).concat([frac(A2, B2), frac(-B2, A2), frac(B2, A2), frac(-A2, B2 + 1)].filter(function (c, j, a) { return c !== frac(-A2, B2) && a.indexOf(c) === j; })).slice(0, 4);
      it.why = 'Solve for y: ' + coef(B2, 'y') + ' = ' + coef(-A2, 'x') + plusK(C2) + ', so y = ' + (frac(-A2, B2) === '1' ? '' : frac(-A2, B2) === '−1' ? '−' : frac(-A2, B2)) + 'x' + plusK(k) + '. The slope is ' + frac(-A2, B2) + ' and the y-intercept is ' + mn(k) + '.';
    } else {
      var m3 = nz(-4, 4), h = nz(-6, 6), k3 = nz(-6, 6), askP = Math.random() < 0.5;
      it.q = '<b>y ' + (k3 > 0 ? '− ' + k3 : '+ ' + (-k3)) + ' = ' + (m3 === 1 ? '' : m3 === -1 ? '−' : mn(m3)) + '(' + xh(h) + ')</b><br>' + (askP ? 'Which point is on this line?' : 'What is the <b>slope</b>?');
      if (askP) { var on = function (P) { return P[1] - k3 === m3 * (P[0] - h); }, cand = [[-h, -k3], [k3, h], [-h, k3], [h, -k3], [-k3, -h], [h + 1, k3]].filter(function (P) { return !on(P); });
        it.ch = ['(' + mn(h) + ', ' + mn(k3) + ')'].concat(cand.map(function (P) { return '(' + mn(P[0]) + ', ' + mn(P[1]) + ')'; })); }
      else it.ch = numCh(m3, [h, k3, -m3]);
      it.why = 'Point-slope form is y − y₁ = m(x − x₁). Here m = ' + mn(m3) + ' and the point is (' + mn(h) + ', ' + mn(k3) + '). The signs inside are the OPPOSITE of the point.';
    }
    var seen = {}; it.ch = it.ch.filter(function (c) { if (seen[c]) return false; seen[c] = 1; return true; });
    var pad = ['7', '−7', '1/2', '−1/2', '3', '−3']; for (var j = 0; it.ch.length < 4; j++) if (!seen[pad[j]]) { seen[pad[j]] = 1; it.ch.push(pad[j]); } it.ch = it.ch.slice(0, 4);
    it.o = shuffle([0, 1, 2, 3]);
    return it;
  }
  function tbHtml(tb) { return '<table class="cgtb"><tr><th>x</th>' + tb.map(function (r) { return '<td>' + mn(r[0]) + '</td>'; }).join('') + '</tr><tr><th>y</th>' + tb.map(function (r) { return '<td>' + mn(r[1]) + '</td>'; }).join('') + '</tr></table>'; }
  function tugExtra(q) { return q.fs ? '<div class="cgsvg cgfig">' + fig(q.fs) + '</div>' : q.tb ? tbHtml(q.tb) : ''; }
  GAMES.tug = { title: 'Slope Tug-of-War', icon: '🪢', rounds: 10, secs: 35, teams: 2, group: 'warm',
    blurb: 'Two halves of the room. Find the slope from two points, a graph, a table, or an equation. Every right answer pulls the rope.',
    how: ['The class splits into two teams, one on each end of the rope.', 'Find the slope (or the y-intercept). It might come from two points, a graph, a table, or an equation.', 'Slope = rise ÷ run = (change in y) ÷ (change in x). Watch for upside-down slopes and wrong signs.', 'Your team pulls by how many of you are right. 🎲 Surprise stretch rounds pull double, and nobody knows which ones until the answer shows.'],
    deck: function (n) { var out = []; for (var k = 0; k < n; k++) { var it = tugItem(); it.str = k > 0 && Math.random() < 0.25 ? 1 : 0; out.push(it); } return out; },
    ask: function (it) { return { text: it.q, ch: it.o.map(function (k) { return it.ch[k]; }), fs: it.fs, tb: it.tb }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? 'ABCD'[v.a] : ''; },
    score: function (it, G, st) { var r = std(it, G, st, it.str ? 2 : 1); if (it.str) r.note = '🪢 Stretch round! This pull counted double.'; return r; },
    reveal: function (it) { return { ans: 'Answer ' + 'ABCD'[it.o.indexOf(0)] + ': ' + strip(it.ch[0]), rule: strip(it.why), src: 'Unit 4 · Slope and linear functions' }; },
    board: function (it, el, G) { var q = this.ask(it), d = G.score[0] - G.score[1], span = Math.max(300, G.deck.length * 60), pos = 50 - Math.max(-45, Math.min(45, 45 * d / span)), ws = was(G), fpos = ws ? 50 - Math.max(-45, Math.min(45, 45 * (ws.score[0] - ws.score[1]) / span)) : pos;
      mcBoard(q, el, '<div class="cgrope"><div class="ln"></div><div class="mid"></div><div class="pl l" aria-hidden="true">💪</div><div class="pl r" aria-hidden="true">💪</div><div class="knot" style="--from:' + fpos + '%;left:' + pos + '%">🎀</div><div style="position:absolute;left:8px;top:6px">' + teamChip(0) + '</div><div style="position:absolute;right:8px;top:6px">' + teamChip(1) + '</div></div>');
      var x = tugExtra(q); if (x) el.querySelector('.cgq').insertAdjacentHTML('afterend', x); },
    showBoard: function (it, el, G) { mcShow(el, it.o.indexOf(0)); if (it.str) el.insertAdjacentHTML('beforeend', '<div class="cgstamp ok">🪢 Stretch round: double pull!</div>'); },
    pad: function (q, el, send, mine) { q.pre = q.tb ? tbHtml(q.tb) : q.fs ? '<div class="cgsvg cgpadfig">' + fig(q.fs) + '</div>' : ''; mcPad(q, el, send, mine); } };

  // =====================================================================================================
  // 📈 GRAPH MATCH: which of four graphs is the equation? Mystery rounds: match the key features, then see the graph
  // =====================================================================================================
  var SLOPES = [-3, -2, -1, -0.5, 0.5, 1, 2, 3, 2 / 3, -2 / 3];
  function psEq(P) { return 'y' + (P[2] ? (P[2] > 0 ? ' − ' + P[2] : ' + ' + (-P[2])) : '') + ' = ' + (P[0] === 1 ? '' : P[0] === -1 ? '−' : fr(P[0])) + '(' + xh(P[1]) + ')'; }
  var GM = {
    si: { make: function () { var m = pick(SLOPES), b = nz(-5, 5); return [[m, b], [-m, b], [m, -b], [b, m], [1 / m, b]].filter(function (P) { return Math.abs(P[0]) <= 4 && Math.abs(P[1]) <= 6; }); },
      eq: function (P) { return 'y = ' + coef(P[0], 'x') + plusK(P[1]); }, f: function (P) { return function (x) { return P[0] * x + P[1]; }; },
      feat: function (P) { return 'Slope ' + fr(P[0]) + ' · y-intercept ' + mn(P[1]) + ' · goes ' + (P[0] > 0 ? 'up' : 'down') + ' from left to right'; } },
    ps: { make: function () { var m = pick([-3, -2, -0.5, 0.5, 2, 3]), h = nz(-4, 4), k = nz(-4, 4); return [[m, h, k], [m, -h, -k], [-m, h, k], [m, k, h], [m, -h, k], [m, h, -k]]; },
      eq: psEq, f: function (P) { return function (x) { return P[0] * (x - P[1]) + P[2]; }; },
      feat: function (P) { return 'Slope ' + fr(P[0]) + ' · passes through (' + mn(P[1]) + ', ' + mn(P[2]) + ')'; } },
    sf: { make: function () { var A = rint(1, 3), B = nz(-3, 3), k = pick([1, 2, -1, -2]); if (A === Math.abs(B)) B = B > 0 ? B + 1 : B - 1; if (Math.abs(B * k) > 6) k = k > 0 ? 1 : -1; var C = A * B * k; return [[A, B, C], [A, -B, C], [B < 0 ? -B : B, B < 0 ? -A : A, B < 0 ? -C : C], [A, B, -C], [A, -B, -C]]; },
      eq: function (P) { return stdF(P[0], P[1], P[2]); }, f: function (P) { return function (x) { return (P[2] - P[0] * x) / P[1]; }; },
      feat: function (P) { return 'x-intercept ' + fr(P[2] / P[0]) + ' · y-intercept ' + fr(P[2] / P[1]) + ' · slope ' + frac(-P[0], P[1]); } },
    vx: { make: function () { var a = pick([1, -1, 2, -2, 0.5, -0.5]), h = nz(-4, 4), k = pick([-5, -3, -2, -1, 1, 2, 3, 5]); return [[a, h, k], [a, -h, k], [-a, h, k], [a, h, -k], [a, k, h], [-a, -h, -k]]; },
      eq: function (P) { return 'y = ' + coef(P[0], '(' + xh(P[1]) + ')<sup>2</sup>') + plusK(P[2]); }, f: function (P) { return function (x) { return P[0] * (x - P[1]) * (x - P[1]) + P[2]; }; },
      feat: function (P) { return 'Opens ' + (P[0] > 0 ? 'up' : 'down') + ' · vertex (' + mn(P[1]) + ', ' + mn(P[2]) + ') · ' + (P[0] > 0 ? 'minimum' : 'maximum') + ' y = ' + mn(P[2]); } }
  };
  function gmE(fam, P) { if (fam === 'si') return jsNum(P[0]) + '*x+' + jsNum(P[1]); if (fam === 'ps') return jsNum(P[0]) + '*(x-' + jsNum(P[1]) + ')+' + jsNum(P[2]); if (fam === 'sf') return '(' + jsNum(P[2]) + '-' + jsNum(P[0]) + '*x)/' + jsNum(P[1]); return jsNum(P[0]) + '*(x-' + jsNum(P[1]) + ')*(x-' + jsNum(P[1]) + ')+' + jsNum(P[2]); }
  function sameGraph(fam, A, B) { var f = GM[fam].f(A), g = GM[fam].f(B); return [-3, 0, 1, 2.5].every(function (x) { return near(f(x), g(x)); }); }
  function gmFig(fam, e, big, alt) { return fig({ alt: alt || 'A graph.', grid: [-7, 7, -8, 8], step: big ? 1 : 2, fn: [{ e: e, c: 'a' }] }); }
  GAMES.match = { title: 'Graph Match', icon: '📈', rounds: 10, secs: 40, group: 'warm',
    blurb: 'An equation and four graphs. Tap the one that matches: slope-intercept, point-slope, and standard form lines, plus a few parabolas.',
    how: ['The board shows an equation and four graphs, A to D (they are on your device too).', 'Find the slope, the y-intercept, a point it passes through, or the vertex. Tap the matching graph.', 'Your team scores by how many of you are right.', '❓ Mystery rounds hide the graphs: match the key features instead, then the graph appears. They count double.'],
    deck: function (n) { var fams = ['si', 'ps', 'sf', 'si', 'vx', 'ps', 'sf'], out = [];
      for (var k = 0; k < n; k++) { var fam = fams[k % fams.length], all = GM[fam].make(), ch = [all[0]]; shuffle(all.slice(1)).forEach(function (c) { if (ch.length < 4 && !ch.some(function (x) { return sameGraph(fam, x, c); })) ch.push(c); });
        if (ch.length < 4) { k--; continue; }
        out.push({ fam: fam, ch: ch, o: shuffle([0, 1, 2, 3]), mys: k > 1 && Math.random() < 0.25 ? 1 : 0 }); }
      return shuffle(out); },
    ask: function (it) { var F = GM[it.fam]; return { text: F.eq(it.ch[0]), mys: it.mys, ch: it.o.map(function (k) { return it.mys ? F.feat(it.ch[k]) : gmE(it.fam, it.ch[k]); }), fam: it.fam }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? 'ABCD'[v.a] : ''; },
    score: function (it, G, st) { return std(it, G, st, it.mys ? 2 : 1); },
    reveal: function (it) { var F = GM[it.fam]; return { ans: 'Graph ' + 'ABCD'[it.o.indexOf(0)] + ': ' + strip(F.eq(it.ch[0])), rule: F.feat(it.ch[0]) + '.', src: it.fam === 'vx' ? 'Unit 8 · Graphing quadratics' : 'Unit 4 · Linear functions' }; },
    board: function (it, el, G) { var F = GM[it.fam];
      el.innerHTML = (it.mys ? '<span class="cgdbl">❓ Mystery round: double points</span>' : '') + '<div class="cgq cgmath" style="font-size:34px;text-align:center">' + rich(F.eq(it.ch[0])) + '</div>' +
        (it.mys ? '<div class="cgch">' + it.o.map(function (k, j) { return '<div data-k="' + j + '"><b>' + 'ABCD'[j] + '.</b> ' + esc(F.feat(it.ch[k])) + '</div>'; }).join('') + '</div><p class="cgbig">❓ Which one has these features? The graph shows after everyone answers.</p>'
          : '<div class="cggm">' + it.o.map(function (k, j) { return '<div data-k="' + j + '"><b>' + 'ABCD'[j] + '</b>' + gmFig(it.fam, gmE(it.fam, it.ch[k]), false, 'Graph ' + 'ABCD'[j] + '.') + '</div>'; }).join('') + '</div><p class="cgbig">📱 Tap A, B, C, or D on your device.</p>'); },
    showBoard: function (it, el, G) { var rp = it.o.indexOf(0);
      if (it.mys) { mcShow(el, rp); el.insertAdjacentHTML('beforeend', '<div class="cgsvg cgfig">' + gmFig(it.fam, gmE(it.fam, it.ch[0]), true, 'Graph of ' + strip(GM[it.fam].eq(it.ch[0])) + '.') + '</div>'); }
      else [].forEach.call(el.querySelectorAll('.cggm>div'), function (d) { d.className = +d.getAttribute('data-k') === rp ? 'ok' : 'dim'; }); },
    pad: function (q, el, send, mine) { var a = mine && mine.a;
      function draw() { el.innerHTML = '<p class="cgmath" style="font-size:22px;text-align:center"><b>' + rich(q.text) + '</b></p>' + (q.mys ? '<div class="small">❓ Mystery round: match the features.</div>' : '') + '<div class="' + (q.mys ? 'cgpad' : 'cggm cggmp') + '">' + q.ch.map(function (c, k) {
          return '<button data-a="' + k + '"' + (a === k ? ' class="on"' : '') + ' aria-label="Graph ' + 'ABCD'[k] + '"><b>' + 'ABCD'[k] + '</b> ' + (q.mys ? esc(c) : gmFig(q.fam, c, false, 'Graph ' + 'ABCD'[k] + '.')) + '</button>'; }).join('') + '</div>';
        [].forEach.call(el.querySelectorAll('[data-a]'), function (x) { x.onclick = function () { a = +x.getAttribute('data-a'); draw(); send({ a: a }); }; }); }
      draw(); } };

  // =====================================================================================================
  // ✖️ WHERE DO THEY CROSS? Systems of equations: type the crossing point (or say no solution / infinitely many).
  // Risk: 🛡️ Safe (half credit for each right coordinate) or 🎯 All in (1.5× for the exact point, nothing otherwise).
  // =====================================================================================================
  function stdE(A, B, C) { return '(' + jsNum(C) + '-' + jsNum(A) + '*x)/' + jsNum(B); }
  function crossItem(special) {      // each line is kept two ways: what students see (it.e) and [A, B, C] for Ax + By = C (it.lines)
    var x0 = rint(-5, 5), y0 = rint(-5, 5), form = pick(['si', 'sub', 'elim', 'elim', 'graph']), sp = special || '', E = [];
    function si(m, b) { E.push(['y = ' + lin(m, b), [-m, 1, b]]); }
    function st(A, B, C) { if (A < 0 || A === 0 && B < 0) { A = -A; B = -B; C = -C; } E.push([stdF(A, B, C), [A, B, C]]); }
    function stAt(A, B) { var g = gcd(A, B); st(A / g, B / g, (A * x0 + B * y0) / g); }
    if (sp) {
      if (form === 'graph') form = 'si';
      if (form === 'si') { var m = pick([-3, -2, -1, 1, 2, 3, 0.5, -0.5]), b = nz(-5, 5); si(m, b);
        if (sp === 'none') si(m, b + nz(-4, 4)); else E.push(['2y = ' + lin(2 * m, 2 * b), [-2 * m, 2, 2 * b]]); }
      else if (form === 'sub') { var mm = pick([-2, -1, 1, 2, 3]), bb = nz(-6, 6), kk = pick([2, 3, -1, -2]); si(mm, bb); st(-mm * kk, kk, bb * kk + (sp === 'none' ? nz(-4, 4) : 0)); }
      else { var A = rint(1, 4), B = nz(-4, 4), C = rint(-8, 8), k = pick([2, 3, -2, -1]); if (A === Math.abs(B)) B = B > 0 ? B + 1 : B - 1; st(A, B, C); st(k * A, k * B, k * C + (sp === 'none' ? nz(-5, 5) : 0)); }
    } else if (form === 'si' || form === 'graph') {
      var ms = form === 'graph' ? [-3, -2, -1, 1, 2, 3].filter(function (q) { return Math.abs(y0 - q * x0) <= 7; }) : [-3, -2, -1, -0.5, 0.5, 1, 2, 3];
      if (ms.length < 2) { x0 = rint(-2, 2); y0 = rint(-2, 2); ms = [-2, -1, 1, 2]; }
      ms = shuffle(ms); si(ms[0], y0 - ms[0] * x0); si(ms[1], y0 - ms[1] * x0);
    } else if (form === 'sub') { var m1 = pick([-3, -2, -1, 1, 2, 3, 4]), A2, B2; si(m1, y0 - m1 * x0); do { A2 = nz(-4, 4); B2 = nz(-4, 4); } while (A2 === -m1 * B2); stAt(A2, B2);
    } else { var a1, b1, a2, b2; do { a1 = nz(-4, 4); b1 = nz(-4, 4); a2 = nz(-4, 4); b2 = nz(-4, 4); } while (a1 * b2 === a2 * b1); stAt(a1, b1); stAt(a2, b2); }
    return { x: x0, y: y0, sp: sp, form: form, e: E.map(function (q) { return q[0]; }), lines: E.map(function (q) { return q[1]; }) };
  }
  function crossSolve(L) { var a = L[0], b = L[1], det = a[0] * b[1] - b[0] * a[1];
    if (near(det, 0)) { var same0 = near(a[0] * b[2] - b[0] * a[2], 0) && near(a[1] * b[2] - b[1] * a[2], 0); return { sp: same0 ? 'inf' : 'none' }; }
    return { x: (a[2] * b[1] - b[2] * a[1]) / det, y: (a[0] * b[2] - b[0] * a[2]) / det }; }
  function crossFig(it, show) { var cols = ['a', 'b'], fn = it.lines.map(function (L, k) { return L[1] ? { e: stdE(L[0], L[1], L[2]), c: cols[k], dash: it.sp === 'inf' && k === 1 } : null; }).filter(Boolean);
    return fig({ alt: show ? (it.sp === 'none' ? 'Two parallel lines that never meet.' : it.sp === 'inf' ? 'The two equations make the same line.' : 'Two lines that cross at (' + mn(it.x) + ', ' + mn(it.y) + ').') : 'Two lines on a grid.', grid: [-8, 8, -8, 8], step: 1, fn: fn,
      pt: show && !it.sp ? [[it.x, it.y, 'closed', '(' + mn(it.x) + ', ' + mn(it.y) + ')', 'c', it.y > 5 ? 's' : 'n']] : [] }); }
  function crossWhy(it) {
    if (it.sp === 'none') return 'The lines have the same slope but different y-intercepts, so they are parallel. When you solve, the x’s cancel and you get something false (like 3 = 7): no solution.';
    if (it.sp === 'inf') return 'One equation is the other one multiplied by a number. They are the same line, so every point works: infinitely many solutions. When you solve, you get something always true (like 0 = 0).';
    var L = it.lines, chk = 'Check (' + mn(it.x) + ', ' + mn(it.y) + ') in both equations.';
    if (it.form === 'si' || it.form === 'graph') { var m1 = -L[0][0] / L[0][1], b1 = L[0][2] / L[0][1], m2 = -L[1][0] / L[1][1], b2 = L[1][2] / L[1][1];
      return (it.form === 'graph' ? 'Read the point where the lines meet. Or solve: ' : 'Set them equal: ') + lin(m1, b1) + ' = ' + lin(m2, b2) + ', so ' + coef(m1 - m2, 'x') + ' = ' + mn(b2 - b1) + ' and x = ' + mn(it.x) + '. Then y = ' + mn(it.y) + '. ' + chk; }
    if (it.form === 'sub') return 'Substitute ' + strip(it.e[0]) + ' into ' + strip(it.e[1]) + ', solve for x = ' + mn(it.x) + ', then put it back in to get y = ' + mn(it.y) + '. ' + chk;
    return 'Elimination: multiply so the x’s or y’s cancel, add the equations, and solve. x = ' + mn(it.x) + ' and y = ' + mn(it.y) + '. ' + chk;
  }
  function crossVal(it, v) { if (!v) return 0; if (it.sp) return v.s === it.sp ? 1 : 0; if (v.s) return 0; return (+v.x === it.x ? 0.5 : 0) + (+v.y === it.y ? 0.5 : 0); }
  GAMES.cross = { title: 'Where Do They Cross?', icon: '✖️', rounds: 8, secs: 75, roundsOpts: [5, 6, 8, 10], group: 'big',
    blurb: 'Two lines. Solve the system any way you like and type where they cross. Play it safe for partial credit, or go all in for more.',
    how: ['The board shows a system of two equations (sometimes as a graph).', 'Solve it any way you like: graphing, substitution, or elimination. Type the x and the y of the crossing point.', 'Watch out: some systems have NO solution (parallel lines) or INFINITELY MANY (the same line). There are buttons for those.', 'Pick 🛡️ Safe (half a point for each right number) or 🎯 All in (1½ points for the exact answer, 0 if anything is off). Your team scores by how many of you get it, so everyone counts.'],
    deck: function (n) { var out = [], nSp = n >= 5 ? 1 + (Math.random() < 0.5 ? 1 : 0) : Math.random() < 0.5 ? 1 : 0, sp = shuffle(range(n - 1).map(function (k) { return k + 1; })).slice(0, nSp);
      for (var k = 0; k < n; k++) { var it = crossItem(sp.indexOf(k) >= 0 ? pick(['none', 'inf']) : ''), s = crossSolve(it.lines);
        if (it.sp ? s.sp !== it.sp : (s.sp || !near(s.x, it.x) || !near(s.y, it.y))) { k--; continue; }      // re-solve check
        out.push(it); } return out; },
    ask: function (it) { return { text: it.e.join('<br>'), fs: it.form === 'graph' ? 1 : 0 }; },
    right: function (it, v) { return crossVal(it, v); },
    label: function (it, v) { return !v ? '' : v.s === 'none' ? 'No solution' : v.s === 'inf' ? 'Infinitely many' : v.x != null ? '(' + mn(+v.x) + ', ' + mn(+v.y) + ')' : ''; },
    score: function (it, G, st) { var sum = G.score.map(function () { return 0; }), all = 0, hit = 0;
      Object.keys(G.ans || {}).forEach(function (id) { var t = G.teamOf[id], v = G.ans[id]; if (t == null || sum[t] == null || !v) return; var r = crossVal(it, v);
        if (v.w === 'all') { all++; if (r >= 1) { hit++; sum[t] += 1.5; } } else sum[t] += r; });
      return { pts: st.map(function (s, t) { return s.den ? Math.round(100 * sum[t] / s.den) : 0; }), note: all ? (G.solo ? (hit ? '🎯 All in paid off: 1½ points!' : '🎯 All in missed this time.') : '🎯 ' + hit + ' of ' + all + ' all-in answers hit.') : '' }; },
    reveal: function (it) { return { ans: it.sp === 'none' ? 'No solution: the lines are parallel' : it.sp === 'inf' ? 'Infinitely many solutions: it is the same line' : 'They cross at (' + mn(it.x) + ', ' + mn(it.y) + ')', rule: crossWhy(it), src: 'Unit 5 · Systems of equations' }; },
    board: function (it, el, G) {
      el.innerHTML = '<div class="small mute">✖️ Where do these lines cross?</div><div class="cgq cgmath" style="font-size:32px;text-align:center">' + it.e.join('<br>') + '</div>' + (it.form === 'graph' ? '<div class="cgsvg cgfig cgcross">' + crossFig(it, false) + '</div>' : '<div class="cgsvg cgfig cgcross"></div>') +
        '<p class="cgbig">📱 Type the point, or tap No solution / Infinitely many. Then pick 🛡️ Safe or 🎯 All in.</p>'; },
    showBoard: function (it, el, G) { var box = el.querySelector('.cgcross'); if (box) box.innerHTML = crossFig(it, true);
      el.insertAdjacentHTML('beforeend', '<div class="cgstamp ok">' + (it.sp === 'none' ? '🚫 No solution' : it.sp === 'inf' ? '♾️ Same line' : '✖️ (' + mn(it.x) + ', ' + mn(it.y) + ')') + '</div>'); },
    pad: function (q, el, send, mine) {
      var v = { x: mine && mine.x != null ? String(mine.x) : '', y: mine && mine.y != null ? String(mine.y) : '', s: mine && mine.s || '', w: mine && mine.w || 'safe' }, act = 'x';
      function full() { return /^-?\d+$/.test(v.x) && /^-?\d+$/.test(v.y); }
      function out() { return v.s ? { s: v.s, w: v.w } : { x: +v.x, y: +v.y, w: v.w }; }
      function shown(s) { return s === '' ? '<span class="mute">?</span>' : esc(s.replace('-', '−')); }
      function draw() {
        el.innerHTML = '<p class="cgmath" style="font-size:22px;text-align:center"><b>' + q.text + '</b></p>' + (q.fs ? '<p class="small" style="text-align:center">📈 Read the crossing point on the board’s graph.</p>' : '') +
          '<div class="cgxy"><button data-f="x"' + (act === 'x' && !v.s ? ' class="on"' : '') + '>x = ' + shown(v.x) + '</button><button data-f="y"' + (act === 'y' && !v.s ? ' class="on"' : '') + '>y = ' + shown(v.y) + '</button></div>' +
          '<div class="cgnpad">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫'].map(function (k) { return '<button data-k="' + k + '" aria-label="' + (k === '⌫' ? 'Delete' : k === '−' ? 'Minus' : k) + '">' + k + '</button>'; }).join('') + '</div>' +
          '<button class="cgenter" data-k="ok"' + (full() ? '' : ' disabled style="opacity:.5"') + '>✔ Send (' + (v.x || 'x').replace('-', '−') + ', ' + (v.y || 'y').replace('-', '−') + ')</button>' +
          '<div class="cgseg" style="margin-top:8px"><button data-s="none"' + (v.s === 'none' ? ' class="on"' : '') + '>🚫 No solution</button><button data-s="inf"' + (v.s === 'inf' ? ' class="on"' : '') + '>♾️ Infinitely many</button></div>' +
          '<div class="cgrow"><h4>How sure are you?</h4><div class="cgseg"><button data-w="safe"' + (v.w === 'safe' ? ' class="on"' : '') + '>🛡️ Safe: ½ point for each right number</button><button data-w="all"' + (v.w === 'all' ? ' class="on"' : '') + '>🎯 All in: 1½ points, or 0</button></div></div>';
        [].forEach.call(el.querySelectorAll('[data-f]'), function (b) { b.onclick = function () { act = b.getAttribute('data-f'); if (v.s) v.s = ''; draw(); }; });
        [].forEach.call(el.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { var k = b.getAttribute('data-k'), s = v[act];
          if (k === 'ok') { if (full()) { v.s = ''; send(out()); } return; }
          if (v.s) v.s = '';
          if (k === '⌫') s = s.slice(0, -1); else if (k === '−') s = s.charAt(0) === '-' ? s.slice(1) : '-' + s; else if (s.replace('-', '').length < 3) s += k;
          v[act] = s; draw(); }; });
        [].forEach.call(el.querySelectorAll('[data-s]'), function (b) { b.onclick = function () { v.s = b.getAttribute('data-s'); send(out()); draw(); }; });
        [].forEach.call(el.querySelectorAll('[data-w]'), function (b) { b.onclick = function () { v.w = b.getAttribute('data-w'); if (v.s || full()) send(out()); draw(); }; });
      }
      draw(); } };

  // =====================================================================================================
  // 🩺 ERROR DOCTOR: find the line with the mistake and pick the fix (some cases have no mistake: double points)
  // =====================================================================================================
  // [problem, [lines], bad line index (−1 = no mistake), [fixes, the right one first], why]. Every case checked by hand (2026-12-12).
  var CASES = [
    ['Solve 3(x − 4) = 18.', ['3x − 4 = 18', '3x = 22', 'x = 22/3'], 0, ['3x − 12 = 18', '3x − 7 = 18', 'x − 4 = 54', '3x + 12 = 18'], 'Distribute to BOTH terms: 3 · x − 3 · 4 = 3x − 12. Then 3x = 30 and x = 10.'],
    ['Solve −2(x − 5) = 14.', ['−2x − 10 = 14', '−2x = 24', 'x = −12'], 0, ['−2x + 10 = 14', '−2x − 5 = 14', '2x − 10 = 14', '−2x + 5 = 14'], '−2 times −5 is +10. So −2x + 10 = 14, −2x = 4, and x = −2.'],
    ['Solve −3x + 4 > 19.', ['−3x > 15', 'x > −5'], 1, ['x < −5', 'x > 5', 'x < 5', 'x ≥ −5'], 'Dividing both sides by a NEGATIVE number flips the inequality sign: x < −5.'],
    ['Solve 2x − 7 = 11.', ['2x = 18', 'x = 9'], -1, [], 'Add 7, then divide by 2. Check: 2(9) − 7 = 11. Every line is right.'],
    ['Solve 5x + 3 = 2x − 9.', ['3x + 3 = −9', '3x = −6', 'x = −2'], 1, ['3x = −12', '3x = −9', '3x = −3', '7x = −6'], 'Subtract 3 from both sides: −9 − 3 = −12. So 3x = −12 and x = −4.'],
    ['Solve x/4 − 2 = 3.', ['x/4 = 5', 'x = 5/4'], 1, ['x = 20', 'x = 1', 'x = 9', 'x = 4/5'], 'Undo dividing by 4 by MULTIPLYING by 4: x = 5 · 4 = 20.'],
    ['Solve 4x − 2(x + 3) = 10.', ['4x − 2x − 6 = 10', '2x − 6 = 10', '2x = 16', 'x = 8'], -1, [], 'The −2 multiplies both terms (−2x and −6). Check: 4(8) − 2(11) = 32 − 22 = 10. Every line is right.'],
    ['Solve |x − 2| = 5.', ['x − 2 = 5', 'x = 7', 'Answer: x = 7'], 2, ['Also x − 2 = −5, so x = 7 or x = −3', 'x = 7 or x = −7', 'x = 3', 'x = 7 or x = 3'], 'Absolute value equations have two cases: x − 2 = 5 OR x − 2 = −5. So x = 7 or x = −3.'],
    ['Find the slope through (1, 2) and (4, 8).', ['m = (4 − 1) ÷ (8 − 2)', 'm = 3/6 = 1/2'], 0, ['m = (8 − 2) ÷ (4 − 1)', 'm = (8 − 1) ÷ (4 − 2)', 'm = (4 − 2) ÷ (8 − 1)', 'm = (8 + 2) ÷ (4 + 1)'], 'Slope is rise over run: the change in y goes on TOP. (8 − 2) ÷ (4 − 1) = 6/3 = 2.'],
    ['Find the slope through (−2, 5) and (3, −5).', ['m = (−5 − 5) ÷ (3 − (−2))', 'm = −10 ÷ 5', 'm = −2'], -1, [], 'Change in y over change in x, in the same order. Every line is right.'],
    ['Find the slope through (2, 7) and (5, 1).', ['m = (1 − 7) ÷ (2 − 5)', 'm = −6 ÷ (−3)', 'm = 2'], 0, ['m = (1 − 7) ÷ (5 − 2)', 'm = (7 − 1) ÷ (5 − 2)', 'm = (5 − 2) ÷ (1 − 7)', 'm = (1 + 7) ÷ (5 + 2)'], 'Subtract in the SAME order on top and bottom: (1 − 7) ÷ (5 − 2) = −6/3 = −2. The line goes down, so the slope is negative.'],
    ['Write y − 3 = 2(x + 4) in slope-intercept form.', ['y − 3 = 2x + 8', 'y = 2x + 5'], 1, ['y = 2x + 11', 'y = 2x + 8', 'y = 2x − 5', 'y = 2x + 4'], 'To undo − 3, ADD 3 to both sides: y = 2x + 8 + 3 = 2x + 11.'],
    ['Find the slope and y-intercept of 2x + 3y = 12.', ['3y = 2x + 12', 'y = (2/3)x + 4', 'Slope 2/3, y-intercept 4'], 0, ['3y = −2x + 12', '3y = 2x − 12', 'y = 2x + 12', '3y = −2x − 12'], 'Subtract 2x from both sides: 3y = −2x + 12. So y = −(2/3)x + 4: slope −2/3, y-intercept 4.'],
    ['Find the x-intercept of 3x − 4y = 12.', ['Put y = 0: 3x = 12', 'x = 4', 'x-intercept: (4, 0)'], -1, [], 'The x-intercept is where y = 0. Every line is right.'],
    ['Solve the system y = 2x + 1 and 3x + y = 11.', ['3x + 2x + 1 = 11', '5x + 1 = 11', 'x = 2', 'y = 2(2) + 1 = 5', 'Solution: (5, 2)'], 4, ['Solution: (2, 5)', 'Solution: (2, 2)', 'Solution: (5, 5)', 'Solution: x = 2 only'], 'Write x first: (2, 5). Check: 3(2) + 5 = 11 ✓'],
    ['Solve by elimination: x + y = 10 and x − y = 4.', ['Add: 2x = 14', 'x = 7', '7 + y = 10', 'y = 17'], 3, ['y = 3', 'y = −3', 'y = 10', 'y = 4'], 'Subtract 7 from both sides: y = 10 − 7 = 3. The solution is (7, 3).'],
    ['Solve the system y = 3x + 2 and y = 3x − 5.', ['3x + 2 = 3x − 5', '2 = −5', 'So x = 0'], 2, ['That is never true: no solution', 'So there are infinitely many solutions', 'So x = −7', 'So x = 7'], 'The x terms cancel and 2 = −5 is false. The lines are parallel (same slope, different y-intercepts): no solution.'],
    ['Simplify x³ · x⁴.', ['x³ · x⁴ = (x · x · x)(x · x · x · x)', '= x¹²'], 1, ['= x⁷', '= 2x⁷', '= x¹', '= 7x'], 'Count the x’s: there are 7. Multiplying powers with the same base ADDS the exponents: x³ · x⁴ = x⁷.'],
    ['Simplify (x³)⁴ · x².', ['(x³)⁴ = x⁷', 'x⁷ · x² = x⁹'], 0, ['(x³)⁴ = x¹²', '(x³)⁴ = x⁸¹', '(x³)⁴ = 4x³', '(x³)⁴ = x⁶'], 'A power of a power MULTIPLIES the exponents: (x³)⁴ = x¹². Then x¹² · x² = x¹⁴.'],
    ['Simplify (2x³)².', ['(2x³)² = 2² · (x³)²', '= 2x⁶'], 1, ['= 4x⁶', '= 4x⁵', '= 2x⁵', '= 4x⁹'], 'Square BOTH parts: 2² = 4 and (x³)² = x⁶. So (2x³)² = 4x⁶.'],
    ['Write 3x⁻² with a positive exponent.', ['The negative exponent is only on the x', '3x⁻² = 1/(3x²)'], 1, ['3x⁻² = 3/x²', '3x⁻² = −3x²', '3x⁻² = 9x', '3x⁻² = 1/(9x²)'], 'Only x has the exponent −2, so only x moves to the bottom: 3x⁻² = 3/x².'],
    ['Write 0.00045 in scientific notation.', ['Move the decimal 4 places to the right: 4.5', '0.00045 = 4.5 × 10⁴'], 1, ['0.00045 = 4.5 × 10⁻⁴', '0.00045 = 45 × 10⁻⁵', '0.00045 = 4.5 × 10⁻³', '0.00045 = 0.45 × 10⁻³'], 'A number smaller than 1 has a NEGATIVE power of 10: 0.00045 = 4.5 × 10⁻⁴.'],
    ['Expand (x + 3)².', ['(x + 3)² = x² + 3²', '= x² + 9'], 0, ['(x + 3)² = (x + 3)(x + 3)', '(x + 3)² = x² + 3', '(x + 3)² = 2x + 6', '(x + 3)² = x² − 9'], '(x + 3)² means (x + 3)(x + 3) = x² + 3x + 3x + 9 = x² + 6x + 9. Don’t forget the middle term.'],
    ['Multiply (x − 5)(x + 2).', ['x² + 2x − 5x − 10', 'x² − 3x − 10'], -1, [], 'Multiply each term, then combine 2x and −5x. Every line is right.'],
    ['Factor x² + 2x − 15.', ['Find two numbers that multiply to −15 and add to 2', '−5 and 3', '(x − 5)(x + 3)'], 1, ['5 and −3', '−5 and −3', '15 and −1', '5 and 3'], '5 · (−3) = −15 and 5 + (−3) = 2. So x² + 2x − 15 = (x + 5)(x − 3).'],
    ['Factor 2x² + 10x.', ['The GCF is 2x', '2x² + 10x = 2x(x + 10)'], 1, ['= 2x(x + 5)', '= 2(x² + 5x)', '= 2x(x + 8)', '= x(2x + 5)'], 'Divide EACH term by 2x: 2x² ÷ 2x = x and 10x ÷ 2x = 5. So 2x² + 10x = 2x(x + 5).'],
    ['Solve x² = 36.', ['√(x²) = √36', 'x = 6'], 1, ['x = ±6', 'x = 18', 'x = −6 only', 'x = 6 and x = 0'], 'A square root gives TWO answers: 6² = 36 and (−6)² = 36. So x = ±6.'],
    ['Solve (x − 4)(x + 1) = 0.', ['x − 4 = 0 or x + 1 = 0', 'x = −4 or x = 1'], 1, ['x = 4 or x = −1', 'x = 4 or x = 1', 'x = −4 or x = −1', 'x = 4 only'], 'Solve each part: x − 4 = 0 gives x = 4, and x + 1 = 0 gives x = −1.'],
    ['Solve x² + 5x + 6 = 0.', ['(x + 2)(x + 3) = 0', 'x = −2 or x = −3'], -1, [], '2 · 3 = 6 and 2 + 3 = 5, and each factor gives one answer. Every line is right.'],
    ['Find the vertex of y = x² − 6x + 5.', ['x = −b ÷ (2a) = −(−6) ÷ 2 = 3', 'y = 3² − 6(3) + 5', 'y = 9 − 18 + 5 = −4', 'Vertex: (3, −4)'], -1, [], 'x = −b ÷ (2a) = 3, then plug 3 in for y. Every line is right.'],
    ['f(x) = x² + 2x. Find f(−3).', ['f(−3) = −3² + 2(−3)', '= −9 − 6', '= −15'], 0, ['f(−3) = (−3)² + 2(−3)', 'f(−3) = −3² − 2(−3)', 'f(−3) = 3² + 2(3)', 'f(−3) = (−3)² + 2 − 3'], 'Plug in with parentheses: (−3)² = 9, so f(−3) = 9 − 6 = 3. Without them, −3² means −9.']
  ];
  GAMES.doctor = { title: 'Error Doctor', icon: '🩺', rounds: 8, secs: 50, group: 'big',
    blurb: 'A worked solution with one mistake, the kind real students make. Tap the line that goes wrong, then pick the fix. Some have no mistake at all.',
    how: ['The board shows a worked solution, line by line.', 'Tap the line where it FIRST goes wrong. Then pick the fix. Right line = half a point, right fix = the other half.', 'Some solutions are perfect. If you think so, tap ✅ No mistake. Spotting a perfect one counts double.', 'Your team scores by how many of you diagnose it right.'],
    deck: function (n) { var bad = [], ok = []; CASES.forEach(function (c, k) { (c[2] < 0 ? ok : bad).push(k); });
      var nOk = Math.max(1, Math.round(n * 0.25)), ks = shuffle(shuffle(bad).slice(0, n - nOk).concat(shuffle(ok).slice(0, nOk)));
      return ks.map(function (k) { return { k: k, o: shuffle([0, 1, 2, 3]) }; }); },
    ask: function (it) { var c = CASES[it.k]; return { text: c[0], lines: c[1], fix: c[2] < 0 ? [] : it.o.map(function (j) { return c[3][j]; }) }; },
    right: function (it, v) { var c = CASES[it.k]; if (!v || v.l == null) return 0; if (c[2] < 0) return v.l === -1 ? 1 : 0; return v.l === c[2] ? (it.o[v.f] === 0 ? 1 : 0.5) : 0; },
    label: function (it, v) { return !v || v.l == null ? '' : v.l === -1 ? 'No mistake' : 'Line ' + (v.l + 1); },
    score: function (it, G, st) { return std(it, G, st, CASES[it.k][2] < 0 ? 2 : 1); },
    reveal: function (it) { var c = CASES[it.k]; return { ans: c[2] < 0 ? 'No mistake: every line is right' : 'Line ' + (c[2] + 1) + ' goes wrong. Fix: ' + c[3][0], rule: c[4] }; },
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
  // 🧗 EXPONENT CLIMB: each player climbs their own ladder of exponent and scientific-notation questions; bank points or risk them
  // =====================================================================================================
  function mc(right, wrongs) { var ch = [right]; wrongs.forEach(function (w) { if (ch.length < 4 && ch.indexOf(w) < 0) ch.push(w); });
    for (var k = 1; ch.length < 4 && k < 30; k++) { var f = right.replace(/(\d+)(?!.*\d)/, function (m) { return String(+m + k); }); if (ch.indexOf(f) < 0) ch.push(f); } return ch; }
  function sciStd(dg, e) {      // digits like '32' (meaning 3.2) and a power of ten → the number written out, with commas
    var s;
    if (e >= 0) { s = dg; while (s.length < e + 1) s += '0'; if (s.length > e + 1) s = s.slice(0, e + 1) + '.' + s.slice(e + 1); var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); s = p.join('.'); }
    else { s = '0.'; for (var i = 1; i < -e; i++) s += '0'; s += dg; }
    return s;
  }
  function sciS(m, e) { return m + ' × 10<sup>' + mn(e) + '</sup>'; }
  var RUNGS = [
    function () { var a = rint(2, 7), b = rint(2, 6); return { q: 'Simplify: x' + sup(a) + ' · x' + sup(b), ch: mc(xp(a + b), [xp(a * b), '2' + xp(a + b), xp(a + b + 1)]), why: 'Multiplying with the same base: ADD the exponents. ' + a + ' + ' + b + ' = ' + (a + b) + '.' }; },
    function () { var b = rint(2, 4), a = b + rint(2, 6); return { q: 'Simplify: x' + sup(a) + ' ÷ x' + sup(b), ch: mc(xp(a - b), [xp(a + b), a % b ? xp(a * b) : xp(a / b), xp(a - b - 1)]), why: 'Dividing with the same base: SUBTRACT the exponents. ' + a + ' − ' + b + ' = ' + (a - b) + '.' }; },
    function () { var a = rint(2, 5), b = rint(2, 4); return { q: 'Simplify: (x' + sup(a) + ')' + sup(b), ch: mc(xp(a * b), [xp(a + b), b + xp(a), xp(a * b + 1)]), why: 'A power of a power: MULTIPLY the exponents. ' + a + ' · ' + b + ' = ' + a * b + '.' }; },
    function () { if (Math.random() < 0.5) { var n = rint(2, 9), m = rint(3, 12); return { q: 'Evaluate: ' + n + '<sup>0</sup> + ' + m + '<sup>0</sup>', ch: mc('2', ['0', String(n + m), '1']), why: 'Anything (except 0) to the zero power is 1. So 1 + 1 = 2.' }; }
      var a = pick([2, 3, 4, 5]), b = pick([2, 3]), x = pick([2, 3, 4]), v = a * Math.pow(b, x); return { q: 'f(x) = ' + a + ' · ' + b + '<sup>x</sup>. What is f(' + x + ')?', ch: mc(String(v), [String(Math.pow(a * b, x)), String(a * b * x), String(a + Math.pow(b, x))]), why: 'Do the power first: ' + b + '<sup>' + x + '</sup> = ' + Math.pow(b, x) + '. Then multiply: ' + a + ' · ' + Math.pow(b, x) + ' = ' + v + '.' }; },
    function () { var b = pick([2, 3, 4, 5, 10]), n = b === 10 ? pick([1, 2, 3]) : pick([2, 3]), p = Math.pow(b, n); return { q: 'Evaluate: ' + b + '<sup>−' + n + '</sup>', ch: mc('1/' + p, ['−' + p, '−' + b * n, '1/' + b * n]), why: 'A negative exponent means “one over”: ' + b + '<sup>−' + n + '</sup> = 1/' + b + '<sup>' + n + '</sup> = 1/' + p + '. It does NOT make the number negative.' }; },
    function () { var c = pick([2, 3, 5]), b = pick([2, 3]), a = rint(2, 4), C = Math.pow(c, b); return { q: 'Simplify: (' + c + 'x' + sup(a) + ')' + sup(b), ch: mc(C + xp(a * b), [c + xp(a * b), C + xp(a + b), c * b + xp(a * b)]), why: 'Raise BOTH parts to the power: ' + c + sup(b) + ' = ' + C + ' and (x' + sup(a) + ')' + sup(b) + ' = x' + sup(a * b) + '.' }; },
    function () { var c = pick([2, 3, 4, 5]), k = pick([2, 3, 4, 6]), b = rint(2, 4), a = b + rint(2, 5); return { q: 'Simplify: ' + k * c + 'x' + sup(a) + ' ÷ ' + c + 'x' + sup(b), ch: mc(k + xp(a - b), [(k * c - c) + xp(a - b), k + xp(a + b), k * c * c + xp(a - b)]), why: 'Divide the numbers: ' + k * c + ' ÷ ' + c + ' = ' + k + '. Subtract the exponents: ' + a + ' − ' + b + ' = ' + (a - b) + '.' }; },
    function () { var a = rint(2, 4), b = a + rint(1, 4), d = b - a; return { q: 'Simplify. Write it with a positive exponent: x' + sup(a) + ' · x<sup>−' + b + '</sup>', ch: mc('1/' + xp(d), ['1/' + xp(a * b), xp(a + b), xp(d)]), why: 'Add the exponents: ' + a + ' + (−' + b + ') = −' + d + '. A negative exponent moves the x to the bottom: x<sup>−' + d + '</sup> = 1/' + xp(d) + '.' }; },
    function () { var dg = pick(['15', '24', '32', '47', '56', '61', '73', '89', '205', '38']), e = pick([-4, -3, -2, 3, 4, 5]), m = dg.charAt(0) + '.' + dg.slice(1);
      return { q: 'Write in standard form: ' + sciS(m, e), ch: mc(sciStd(dg, e), [sciStd(dg, e + 1), sciStd(dg, e - 1), sciStd(dg, -e)]), why: e > 0 ? 'A positive power of 10 makes the number BIG: move the decimal ' + e + ' places to the right.' : 'A negative power of 10 makes the number SMALL: move the decimal ' + (-e) + ' places to the left.' }; },
    function () { var a = rint(2, 9), b = rint(2, 9); while (a * b < 10) { a = rint(3, 9); b = rint(4, 9); } var p = rint(2, 6), q = pick([-3, -2, 2, 3, 4]), ab = a * b, m = String(ab / 10), e = p + q + 1;
      return { q: 'Multiply. Write the answer in scientific notation: (' + a + ' × 10<sup>' + p + '</sup>)(' + b + ' × 10<sup>' + mn(q) + '</sup>)', ch: mc(sciS(m, e), [sciS(m, p + q), sciS(m, p * q), sciS(m, e + 1)]),
        why: 'Multiply the numbers: ' + a + ' · ' + b + ' = ' + ab + '. Add the powers: ' + p + ' + ' + par(q) + ' = ' + (p + q) + '. ' + ab + ' is too big for scientific notation, so ' + ab + ' × 10<sup>' + mn(p + q) + '</sup> = ' + m + ' × 10<sup>' + mn(e) + '</sup>.' }; }
  ];
  function climbVal(r) { return 10 * (r + 1); }
  GAMES.climb = { title: 'Exponent Climb', icon: '🧗', rounds: 10, secs: 40, roundsOpts: [8, 10, 12, 15], group: 'skill',
    blurb: 'Your own ladder of exponent and scientific notation questions, harder at every rung. After each answer, climb higher or bank your points.',
    how: ['Everyone climbs their own ladder. Each rung is a harder exponent question, worth more points (rung 1 = 10, rung 10 = 100).', 'Answer your question, and choose: 🧗 keep climbing, or 🏦 bank. A right answer climbs one rung either way.', 'Banked points are safe. Unbanked points are lost on a wrong answer, and you slip down one rung.', 'Your team’s score is its members’ banked points, averaged, so everyone counts. Everything banks at the end of the last round.'],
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
    reveal: function () { return { ans: 'Each climber had their own question', rule: 'Right: up one rung. Wrong: unbanked points are lost and you slip one rung. Banked points are safe.', src: 'Unit 6 · Exponents and scientific notation' }; },
    board: function (it, el, G) { var at = {}; Object.keys(G.teamOf).forEach(function (id) { var r = (G.lvl || {})[id] || 0; (at[r] = at[r] || []).push(G.teamOf[id]); });
      el.innerHTML = '<div class="cgq">🧗 Everyone has their own question, at their own rung</div><p class="cgbig">📱 Answer on your device, then choose: 🧗 climb or 🏦 bank.</p><div class="cgladder">' + range(RUNGS.length).reverse().map(function (r) {
        return '<div class="rg"><span class="rv">Rung ' + (r + 1) + ' · ' + climbVal(r) + '</span><span class="dots">' + (at[r] || []).map(function (t) { return '<i style="background:' + TEAMS[t][1] + '"></i>'; }).join('') + '</span></div>'; }).join('') + '</div>'; },
    showBoard: function (it, el, G) { var c = G.climb || { up: 0, bank: 0, slip: 0 }; el.insertAdjacentHTML('afterbegin', G.solo ? '' : '<div class="cgst"><div><b>🧗 ' + c.up + '</b><span>climbed</span></div><div><b>🏦 ' + c.bank + '</b><span>banked</span></div><div><b>⬇️ ' + c.slip + '</b><span>slipped</span></div></div>'); },
    after: function (s, me) { var q = s.q || {}, r = q.lv ? (q.lv[me] || 0) : 0;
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

  // =====================================================================================================
  // 🏀 LAUNCH CHALLENGE: a ball follows h = −16t² + vt + s. Find the top, the time to the top, or when it lands,
  // and set your marker. Risk: 🥅 exact (1 point) or 🧺 big net (½ point if close). ⭐ Golden balls count double.
  // =====================================================================================================
  function r2(x) { return Math.round(x * 100) / 100; }
  function lh(t, v, s) { return -16 * t * t + v * t + s; }
  var LK = { top: { ask: 'How high does the ball go? (maximum height, in feet)', unit: 'ft', short: 'max height', tol: 8 }, tt: { ask: 'When does the ball reach the top? (seconds)', unit: 's', short: 'time to the top', tol: 0.5 }, land: { ask: 'When does the ball hit the ground? (seconds)', unit: 's', short: 'landing time', tol: 0.5 } };
  function launchItem(gold) {      // h = −16(t − T)(t + r): the numbers always come out exact
    var T = pick([2, 2.5, 3, 3.5, 4, 4.5, 5]), r = pick([0, 0, 0.5, 1]), v = 16 * (T - r), s = 16 * T * r, graph = Math.random() < 0.3, kind = graph ? pick(['land', 'tt', 'land']) : pick(['top', 'tt', 'land', 'top']);
    var tt = v / 32, H = s + v * v / 64, ans = kind === 'top' ? H : kind === 'tt' ? tt : T;
    return { T: T, r: r, v: v, s: s, tt: tt, H: H, kind: kind, ans: ans, graph: graph ? 1 : 0, gold: gold ? 1 : 0 };
  }
  function launchCheck(it) { var a = -16, b = it.v, c = it.s, tt = -b / (2 * a), H = lh(tt, b, c), T = (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);      // re-solve with the vertex and quadratic formulas
    return near(tt, it.tt) && near(H, it.H) && near(T, it.T) && near(lh(it.T, it.v, it.s), 0); }
  function eqH(it) { return 'h = −16t² + ' + it.v + 't' + (it.s ? ' + ' + it.s : ''); }
  function launchSvg(it, show, marks) {
    var X1 = it.T + 0.5, Y1 = Math.max(it.H * 1.18, 24), W = 760, Hh = 360, L = 50, B = 34, o = [];
    var X = function (t) { return L + (W - L - 12) * t / X1; }, Y = function (y) { return Hh - B - (Hh - B - 12) * y / Y1; };
    var ys = Y1 > 160 ? 20 : Y1 > 80 ? 10 : Y1 > 40 ? 5 : 4, xs = it.graph ? 0.25 : 0.5;
    o.push('<svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="' + (it.graph || show ? 'Graph of the ball’s height over time. ' : '') + 'The ball starts at ' + it.s + ' feet.' + (show ? ' It reaches ' + it.H + ' feet at ' + it.tt + ' seconds and lands at ' + it.T + ' seconds.' : '') + '">');
    for (var y = 0; y <= Y1; y += ys) o.push('<line x1="' + L + '" x2="' + (W - 12) + '" y1="' + Y(y) + '" y2="' + Y(y) + '" stroke="#2c3058"/><text x="' + (L - 6) + '" y="' + (Y(y) + 5) + '" fill="#a4aaca" font-size="13" text-anchor="end">' + y + '</text>');
    for (var t = 0; t <= X1 + 0.001; t += xs) { var major = Math.abs(t * 2 - Math.round(t * 2)) < 1e-9; o.push('<line x1="' + X(t) + '" x2="' + X(t) + '" y1="' + Y(0) + '" y2="12" stroke="#2c3058"' + (major ? '' : ' stroke-dasharray="3 5"') + '/>' + (major ? '<text x="' + X(t) + '" y="' + (Hh - 12) + '" fill="#a4aaca" font-size="13" text-anchor="middle">' + r2(t) + '</text>' : '')); }
    o.push('<text x="' + (W - 14) + '" y="' + (Hh - B - 6) + '" fill="#a4aaca" font-size="13" text-anchor="end">t (seconds)</text><text x="' + (L + 6) + '" y="24" fill="#a4aaca" font-size="13">h (feet)</text>');
    o.push('<line x1="' + L + '" x2="' + (W - 12) + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="#7a809f" stroke-width="3"/><line x1="' + L + '" x2="' + L + '" y1="' + Y(0) + '" y2="12" stroke="#7a809f" stroke-width="2"/>');
    if (it.s) o.push('<rect x="' + (L - 4) + '" y="' + Y(it.s) + '" width="18" height="' + (Y(0) - Y(it.s)) + '" fill="#4ab0f5" fill-opacity=".5"/><text x="' + (L + 18) + '" y="' + (Y(it.s) + 4) + '" fill="#8fd0ff" font-size="13">' + it.s + ' ft</text>');
    (marks || []).forEach(function (m) { var w = Math.min(8, 2 + m.n);
      if (it.kind === 'top') { if (m.v <= Y1) o.push('<line x1="' + L + '" x2="' + (W - 12) + '" y1="' + Y(m.v) + '" y2="' + Y(m.v) + '" stroke="' + m.c + '" stroke-width="' + w + '" stroke-opacity=".75"/>'); }
      else if (m.v <= X1) o.push('<line x1="' + X(m.v) + '" x2="' + X(m.v) + '" y1="' + Y(0) + '" y2="20" stroke="' + m.c + '" stroke-width="' + w + '" stroke-opacity=".75"/>'); });
    if (it.graph || show) { var pts = []; for (var i = 0; i <= 80; i++) { var tt = it.T * i / 80; pts.push(X(tt).toFixed(1) + ',' + Y(Math.max(0, lh(tt, it.v, it.s))).toFixed(1)); }
      o.push('<polyline' + (show && !it.graph ? ' class="cgdraw" pathLength="1"' : '') + ' points="' + pts.join(' ') + '" fill="none" stroke="#ff9a3c" stroke-width="4" stroke-linecap="round"/>');
      if (show) { o.push('<circle cx="' + X(it.tt) + '" cy="' + Y(it.H) + '" r="7" fill="#f5c537"/><text x="' + (X(it.tt) + 10) + '" y="' + (Y(it.H) - 10) + '" fill="#ffe08a" font-size="15" font-weight="800">top (' + it.tt + ' s, ' + it.H + ' ft)</text>');
        o.push('<circle cx="' + X(it.T) + '" cy="' + Y(0) + '" r="7" fill="#3ecf8e"/><text x="' + (X(it.T) - 8) + '" y="' + (Y(0) - 30) + '" fill="#9ff0c9" font-size="15" font-weight="800" text-anchor="end">lands at ' + it.T + ' s</text>'); } }
    o.push('<text x="' + (L + 4) + '" y="' + (Y(it.s) - 12) + '" font-size="26">🏀</text></svg>');
    return o.join('');
  }
  function launchVal(it, v) { if (!v || v.v == null) return 0; var d = Math.abs(+v.v - it.ans); return v.n === 'net' ? (d <= LK[it.kind].tol + 1e-9 ? 0.5 : 0) : (d < 1e-9 ? 1 : 0); }
  GAMES.launch = { title: 'Launch Challenge', icon: '🏀', rounds: 6, secs: 90, roundsOpts: [4, 6, 8], group: 'big',
    blurb: 'A ball flies on h = −16t² + vt + s. Find how high it goes, when it reaches the top, or when it lands. Then watch the ball fly past everyone’s markers.',
    how: ['The board shows the ball’s height equation h = −16t² + vt + s (feet and seconds), and sometimes its graph.', 'Find what it asks: the maximum height, the time to the top (t = −b ÷ 2a), or when it lands (h = 0). Desmos and scratch paper are fine.', 'Set your marker. 🥅 Exact = 1 point if it is exactly right. 🧺 Big net = ½ point if you are close (within ½ second or 8 feet).', '⭐ Golden balls count double, and nobody knows which ones until the ball flies. Your team scores by how many of you get it.'],
    deck: function (n) { var out = []; for (var k = 0; k < n; k++) { var it = launchItem(k > 0 && Math.random() < 0.25); if (!launchCheck(it)) { k--; continue; } out.push(it); } return out; },
    ask: function (it) { return { text: eqH(it) + ' · ' + LK[it.kind].ask, k: it.kind, eq: eqH(it), graph: it.graph }; },
    right: function (it, v) { return launchVal(it, v); },
    label: function (it, v) { return v && v.v != null ? mn(+v.v) + ' ' + LK[it.kind].unit : ''; },
    score: function (it, G, st) { var r = std(it, G, st, it.gold ? 2 : 1); if (it.gold) r.note = '⭐ Golden ball! This round counted double.'; return r; },
    reveal: function (it) { var f = it.r ? '−16(t − ' + it.T + ')(t + ' + it.r + ')' : '−16t(t − ' + it.T + ')';
      return { ans: it.kind === 'top' ? 'Maximum height: ' + it.H + ' feet' : it.kind === 'tt' ? 'It reaches the top at ' + it.tt + ' seconds' : 'It lands at ' + it.T + ' seconds',
        rule: 'Top: t = −b ÷ (2a) = −' + it.v + ' ÷ (−32) = ' + it.tt + ' s. Height there: h(' + it.tt + ') = −16(' + it.tt + ')² + ' + it.v + '(' + it.tt + ')' + (it.s ? ' + ' + it.s : '') + ' = ' + it.H + ' ft. Lands when h = 0: ' + eqH(it).replace('h = ', '') + ' = ' + f + ', so t = ' + it.T + ' s.', src: 'Unit 8 · Quadratic functions' }; },
    board: function (it, el, G) {
      el.innerHTML = '<div class="cgq cgmath" style="font-size:26px">' + esc(eqH(it)) + '</div><div class="cgbig"><b>' + esc(LK[it.kind].ask) + '</b></div><div class="cgsvg cglaunch">' + launchSvg(it, false) + '</div><p class="cgbig">📱 Set your marker on your device.</p>'; },
    showBoard: function (it, el, G) { var by = {}, hit = 0, tot = 0;
      Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id], t = G.teamOf[id]; if (!v || v.v == null || t == null) return; var k = v.v + ':' + t; by[k] = by[k] || { v: +v.v, c: TEAMS[t][1], n: 0 }; by[k].n++; tot++; if (launchVal(it, v) > 0) hit++; });
      el.querySelector('.cglaunch').innerHTML = launchSvg(it, true, Object.keys(by).map(function (k) { return by[k]; }));
      el.insertAdjacentHTML('beforeend', (it.gold ? '<div class="cgstamp ok">⭐ Golden ball: double points!</div>' : '') + '<div class="cgbig">🏀 ' + (G.solo ? (hit ? 'Caught it!' : 'Missed this one.') : hit + ' of ' + tot + ' markers caught the ball') + ' <span class="small mute">(the colored lines are the markers)</span></div>'); },
    pad: function (q, el, send, mine) { var K = LK[q.k], isT = K.unit === 's', step = isT ? 0.25 : 1, max = isT ? 6 : 200, v = mine && mine.v != null ? +mine.v : isT ? 2 : 40, n = (mine && mine.n) || 'exact';
      function draw() {
        el.innerHTML = '<p class="cgmath" style="font-size:20px;text-align:center"><b>' + esc(q.eq) + '</b></p><p style="text-align:center">' + esc(K.ask) + (q.graph ? ' 📈 Use the graph on the board.' : '') + '</p>' +
          '<div class="row" style="justify-content:center">' + (isT ? '' : '<button class="btn" data-d="-10" aria-label="10 less">−10</button>') + '<button class="btn" data-d="' + (-step) + '" aria-label="' + step + ' less">−' + step + '</button><input type="range" min="0" max="' + max + '" step="' + step + '" value="' + v + '" aria-label="Your answer" style="flex:1;min-width:140px"><button class="btn" data-d="' + step + '" aria-label="' + step + ' more">+' + step + '</button>' + (isT ? '' : '<button class="btn" data-d="10" aria-label="10 more">+10</button>') + '</div>' +
          '<div style="text-align:center;font-size:30px;font-weight:900;margin:6px 0">' + mn(v) + ' ' + (isT ? 'seconds' : 'feet') + '</div>' +
          '<div class="cgrow"><h4>Your marker:</h4><div class="cgseg"><button data-n="exact"' + (n === 'exact' ? ' class="on"' : '') + '>🥅 Exact: 1 point</button><button data-n="net"' + (n === 'net' ? ' class="on"' : '') + '>🧺 Big net: ½ point, within ' + (isT ? '½ second' : '8 feet') + '</button></div></div>' +
          '<button class="cgenter" id="cgfire">🏀 Set my marker at ' + mn(v) + ' ' + K.unit + '</button>';
        el.querySelector('input').oninput = function () { v = +this.value; draw(); el.querySelector('input').focus(); };
        [].forEach.call(el.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { v = r2(Math.max(0, Math.min(max, v + +b.getAttribute('data-d')))); draw(); }; });
        [].forEach.call(el.querySelectorAll('[data-n]'), function (b) { b.onclick = function () { n = b.getAttribute('data-n'); draw(); }; });
        el.querySelector('#cgfire').onclick = function () { send({ v: v, n: n }); };
      }
      draw(); } };

  // =====================================================================================================
  // 🎭 RUN THE SEASON (class version, 2026-12-15): every team runs its own theatre. The whole class sees the same decision
  // (ticket price, set, costumes, ads, crew); the team's cash moves by the SHARE of its members who get it right.
  // After each show a surprise (rain, a great review...) lands on every team and an optional "big idea" bet pays or costs
  // the bettors' own share, capped so no one student can sink a team. The questions come from season.js (loaded the first time it is needed).
  // =====================================================================================================
  var SEASON_PAY = { play: 300, musical: 600, dance: 200 }, SEASON_START = 2000, SEASON_TASKS = {};
  function sTask(it) { var key = it.kid + ':' + it.seed + ':' + it.slot; if (!SEASON_TASKS[key]) SEASON_TASKS[key] = window.A1SEASON.makeTask(it.kid, it.seed, it.slot); return SEASON_TASKS[key]; }
  function sOrder(it) { return window.A1SEASON.R(it.seed + 77).sh([0, 1, 2, 3]); }
  function sMoney(v) { v = Math.round(v); return (v < 0 ? '−' : '') + '$' + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function seasonDeck(n) {
    var A = window.A1SEASON, out = [], shows = Math.ceil(n / 5), titles = [];
    for (var s = 0; s < shows; s++) { var slot = s % 4, S = A.SLOTS[slot]; titles.push(pick(S.titles)); }
    for (var i = 0; i < n; i++) { var show = Math.floor(i / 5), step = i % 5, slot = show % 4, S = A.STEPS[step], t = null, it = null, tries = 0;
      while (!t && tries++ < 40) { it = { kid: pick(S.kinds), seed: 1 + Math.floor(Math.random() * 2000000000), slot: slot, show: show, step: step, title: titles[show], last: step === 4 || i === n - 1 }; t = A.makeTask(it.kid, it.seed, slot); }
      out.push(it); }
    return out;
  }
  GAMES.season = { title: 'Run the Season', icon: '🎭', rounds: 10, secs: 60, roundsOpts: [5, 10, 15, 20], group: 'big', lib: 'A1SEASON', libFile: 'season.js?v=2',
    blurb: 'Each team runs a school theatre. Set the ticket price, plan the set, costumes, ads, and crew, then see what opening night brings.',
    how: ['Every team runs its own theatre and starts with $2,000. Each round is a decision for the show: ticket price, set, costumes, advertising, or crew.', 'Solve it on your device. Your team earns box office money for each right answer, and pays a fine for each mistake. Everyone counts: it is the share of your team who got it right.',
      'After every show, a surprise lands on each team: a sick lead, rain, or a great review. It is luck, so it can help or hurt.', '💡 On the last decision of a show you can put money into a big idea: right wins it, wrong loses it. Only the bettors’ own answers count, and a team can never lose more than $300 that way.', 'The team with the most cash at the end of the season wins.'],
    init: function (G) { G.score = G.score.map(function () { return SEASON_START; }); },
    skill: function (it) { var S = window.A1SEASON.STEPS[it.step]; return [S.id, S.icon + ' ' + S.name, S.skill]; },
    deck: seasonDeck,
    ask: function (it) { var t = sTask(it), o = sOrder(it); return { text: t.q, ch: o.map(function (k) { return t.ch[k].t; }), last: it.last ? 1 : 0, hd: window.A1SEASON.SLOTS[it.slot].icon + ' ' + it.title, st: window.A1SEASON.STEPS[it.step].name }; },
    right: function (it, v) { if (!v || v.a == null) return 0; var t = sTask(it); return t.ch[sOrder(it)[v.a]].ok ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? 'ABCD'[v.a] : ''; },
    score: function (it, G, st) {
      var A = window.A1SEASON, ty = A.SLOTS[it.slot].type, P = SEASON_PAY[ty], F = Math.round(P / 2), notes = [];
      var pts = st.map(function (s) { return Math.round(s.mult * P) - Math.round((1 - s.mult) * F); });
      if (it.last) {
        var net = G.score.map(function () { return 0; });
        Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id], t = G.teamOf[id]; if (t == null || !v || !v.b) return; net[t] += (GAMES.season.right(it, v) ? 1 : -1) * Math.min(200, +v.b || 0) / 2; });
        net.forEach(function (x, t) { x = Math.max(-300, Math.min(300, Math.round(x))); if (x) { pts[t] += x; notes.push('💡 ' + TEAMS[t][2] + ' big idea ' + (x > 0 ? '+' : '') + sMoney(x)); } });
        A_EVENT_NOTES(G, pts, notes);
      }
      return { pts: pts, note: notes.join(' · ') };
    },
    reveal: function (it) { var t = sTask(it), A = window.A1SEASON; return { ans: 'Answer ' + 'ABCD'[sOrder(it).indexOf(0)] + ': ' + strip(t.ch[0].t), rule: strip(t.why || t.ch[0].why || ''), src: 'Run the Season · ' + A.STEPS[it.step].skill }; },
    board: function (it, el, G) { var q = this.ask(it), t = sTask(it);
      mcBoard(q, el, '<div class="small mute">' + esc(q.hd) + ' · ' + esc(q.st) + ' · decision ' + (it.step + 1) + ' of 5' + (it.last ? ' · 💡 big idea round' : '') + '</div><div class="cgsvg" style="max-width:520px;margin:6px auto">' + (function () { try { return t.scene(); } catch (e) { return ''; } })() + '</div>'); },
    showBoard: function (it, el, G) { mcShow(el, sOrder(it).indexOf(0)); },
    pad: function (q, el, send, mine) { q.pre = '<div class="small mute">' + esc(q.hd) + ' · ' + esc(q.st) + '</div>';
      mcPad(q, el, send, mine, q.last ? [{ key: 'b', title: '💡 Big idea (optional): right wins it, wrong loses it', def: 0, opts: [[0, 'Skip'], [100, '$100'], [200, '$200']] }] : null); } };
  // =====================================================================================================
  // 🎮 LEVEL UP STUDIO, class version (2026-12-15; rules in dev/level-up-studio-plan.html, "Class version (teams)"): every team is a
  // studio building one game. Each round is one job (Map Maker, The Jump, XP Curve, Loot Drops, The Shop, Review Day, Speedrun).
  // A team's job score is the SHARE of its members who get it right. One surprise "crunch time" round is worth double.
  // After the last round, every game launches together: stars per job feed launch() in studio.js, and the event cards flip on the projector.
  // Same decision as the other class games: everyone in the room sees the same task each round (not a different task per student).
  // =====================================================================================================
  var STUDIO_ADJ = ['Super', 'Pixel', 'Turbo', 'Mega', 'Cosmic', 'Neon', 'Tiny', 'Brave', 'Hyper', 'Lucky'], STUDIO_NOUN = ['Bit', 'Jump', 'Quest', 'Dash', 'Leap', 'Bounce', 'Run', 'Adventure', 'Escape', 'Climb'], STUDIO_TASKS = {};
  function stTask(it) { var key = it.kid + ':' + it.seed; if (!STUDIO_TASKS[key]) { var S = window.A1STUDIO, r = S.R(it.seed), t = null, k = 0; while (!t && k++ < 400) t = S.KINDS[it.kid].gen(r); STUDIO_TASKS[key] = t; } return STUDIO_TASKS[key]; }
  function stOrder(it) { return window.A1STUDIO.R(it.seed + 77).sh([0, 1, 2, 3]); }
  function stJob(id) { return window.A1STUDIO.JOBS.filter(function (j) { return j.id === id; })[0]; }
  function stStars(avg) { return avg >= 0.8 ? 3 : avg >= 0.5 ? 2 : avg >= 0.2 ? 1 : 0; }
  GAMES.studio = { title: 'Level Up Studio', icon: '🎮', rounds: 7, secs: 60, roundsOpts: [7, 14], group: 'big', lib: 'A1STUDIO', libFile: 'studio.js?v=3',
    blurb: 'Each team is a game studio. Every round is a job: coordinates, jumps, XP, loot odds, the shop, stats, speed. Then all the games launch together.',
    how: ['Every team is a game studio building one platformer. Each round is one job on the game.', 'Solve the task on your device. Your team’s job score is the share of its members who get it right, so everybody answer.',
      'One round is a surprise “crunch time” round that counts double.', 'After the last job, all the games launch at once. Your stars on each job decide the game’s rating, and the launch events can go well or badly.', 'The studio with the most points wins.'],
    skill: function (it) { var J = stJob(it.job); return [J.id, J.icon + ' ' + J.name, J.skill + ' (Algebra 1 ' + J.lesson + ')']; },
    init: function (G) { G.gn = G.score.map(function () { return pick(STUDIO_ADJ) + ' ' + pick(STUDIO_NOUN); }); G.sj = G.score.map(function () { return {}; }); },
    deck: function (n) { var S = window.A1STUDIO, out = [], dbl = n > 2 ? 1 + Math.floor(Math.random() * (n - 2)) : 0;
      for (var i = 0; i < n; i++) { var J = S.JOBS[i % S.JOBS.length], kinds = Object.keys(S.KINDS).filter(function (k) { return S.KINDS[k].job === J.id; }), it = null, t = null, tries = 0;
        while (!t && tries++ < 40) { it = { kid: pick(kinds), seed: 1 + Math.floor(Math.random() * 2000000000), job: J.id, dbl: i === dbl ? 1 : 0, last: i === n - 1 ? 1 : 0 }; t = stTask(it); }
        out.push(it); }
      return out; },
    ask: function (it) { var t = stTask(it), o = stOrder(it), J = stJob(it.job); return { text: t.q, ch: o.map(function (k) { return t.ch[k].t; }), hd: J.icon + ' ' + J.name + ' · ' + J.skill, dbl: it.dbl }; },
    right: function (it, v) { if (!v || v.a == null) return 0; return stTask(it).ch[stOrder(it)[v.a]].ok ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? 'ABCD'[v.a] : ''; },
    score: function (it, G, st) {
      var mul = it.dbl ? 2 : 1, pts = st.map(function (s) { return Math.round(100 * s.mult * mul); }), notes = it.dbl ? ['⚡ Crunch time! This round counted double.'] : [];
      G.sj = G.sj || G.score.map(function () { return {}; });
      st.forEach(function (s, t) { var a = G.sj[t][it.job] || [0, 0]; G.sj[t][it.job] = [a[0] + s.mult, a[1] + 1]; });
      if (it.last) {
        var S = window.A1STUDIO, seed = 1 + Math.floor(Math.random() * 2000000000); G.launch = [];
        G.score.forEach(function (x, t) { var stars = {}; S.JOBS.forEach(function (j) { var a = G.sj[t][j.id]; stars[j.id] = a && a[1] ? stStars(a[0] / a[1]) : 0; });
          var L = S.launch(stars, seed + t), bonus = Math.round((L.rating - 1) * 100); pts[t] += bonus; G.launch.push({ r: L.rating, sc: L.score, ev: L.events.map(function (e) { return { i: e.e.icon, t: e.e.t, m: e.msg, d: e.d }; }) });
          notes.push(TEAMS[t][2] + ' ' + esc(G.gn[t]) + ': ' + L.rating + '★ · ' + L.score + '/100 (+' + bonus + ')'); });
      }
      return { pts: pts, note: notes.join(' · ') };
    },
    reveal: function (it) { var t = stTask(it), J = stJob(it.job); return { ans: 'Answer ' + 'ABCD'[stOrder(it).indexOf(0)] + ': ' + strip(t.ch[0].t), rule: strip(t.ch[0].why || ''), src: 'Level Up Studio · ' + J.name + ' · ' + J.skill }; },
    board: function (it, el, G) { var q = this.ask(it), t = stTask(it), sc = ''; try { sc = t.scene(null); } catch (e) {}
      mcBoard(q, el, '<div class="small mute">' + esc(q.hd) + (it.dbl ? ' · ⚡ crunch time: double points' : '') + '</div><div class="cgsvg" style="max-width:520px;margin:6px auto">' + sc + '</div>'); },
    showBoard: function (it, el, G) { mcShow(el, stOrder(it).indexOf(0));
      if (it.last && G.launch) el.insertAdjacentHTML('beforeend', '<div class="cgbig" style="margin-top:10px"><b>🚀 Launch Day</b></div>' + G.launch.map(function (L, t) { return '<div class="fb ok" style="margin:6px 0"><b>' + teamChip(t) + ' · ' + esc(G.gn[t]) + '</b> · ' + L.r + '★ · ' + L.sc + ' / 100<br>' + L.ev.map(function (e) { return e.i + ' ' + esc(e.t) + ': ' + esc(strip(e.m)); }).join('<br>') + '</div>'; }).join('')); },
    pad: function (q, el, send, mine) { q.pre = '<div class="small mute">' + esc(q.hd) + (q.dbl ? ' · ⚡ double points' : '') + '</div>'; mcPad(q, el, send, mine); } };

  // =====================================================================================================
  // 🚗 CAR LOT (class version, 2026-12-16; rules in dev/car-lot-plan.html): every team runs its own used-car lot. Same pattern as Run the Season:
  // the whole class sees the same decision (appraisal, sticker price, financing, fuel, the sign); a team's cash moves by the SHARE of its
  // members who get it right. After each car a surprise lands on every team, and the last decision of a car has an optional "mystery deal" bet.
  // The questions come from carlot.js (loaded the first time it is needed).
  // =====================================================================================================
  var CAR_PAY = { compact: 250, truck: 400, luxury: 650 }, CAR_START = 2000, CAR_TASKS = {};
  function cTask(it) { var key = it.kid + ':' + it.seed + ':' + it.slot + ':' + it.make; if (!CAR_TASKS[key]) CAR_TASKS[key] = window.A1CARLOT.makeTask(it.kid, it.seed, it.slot, it.make); return CAR_TASKS[key]; }
  function cOrder(it) { return window.A1CARLOT.R(it.seed + 77).sh([0, 1, 2, 3]); }
  function carDeck(n) {
    var A = window.A1CARLOT, out = [], cars = Math.ceil(n / 5), makes = [];
    for (var s = 0; s < cars; s++) makes.push(pick(A.SLOTS[s % 4].titles));
    for (var i = 0; i < n; i++) { var car = Math.floor(i / 5), step = i % 5, slot = car % 4, S = A.STEPS[step], t = null, it = null, tries = 0;
      while (!t && tries++ < 40) { it = { kid: pick(S.kinds), seed: 1 + Math.floor(Math.random() * 2000000000), slot: slot, car: car, step: step, make: makes[car], last: step === 4 || i === n - 1 }; t = A.makeTask(it.kid, it.seed, slot, it.make); }
      out.push(it); }
    return out;
  }
  GAMES.carlot = { title: 'Car Lot', icon: '🚗', rounds: 10, secs: 60, roundsOpts: [5, 10, 15, 20], group: 'big', lib: 'A1CARLOT', libFile: 'carlot.js?v=2',
    blurb: 'Each team runs a used-car lot. Appraise the car, set the sticker price, work out the financing and the gas, and design the sign.',
    how: ['Every team runs its own used-car lot and starts with $2,000. Each round is a decision about one car: its value, the sticker price, the financing, the gas costs, or the sign.', 'Solve it on your device. Your team earns sale money for each right answer, and pays a fine for each mistake. Everyone counts: it is the share of your team who got it right.',
      'After every car, a surprise lands on each team: a haggling buyer, hail, or a great review. It is luck, so it can help or hurt.', '💡 On the last decision of a car you can put money into a mystery deal: right wins it, wrong loses it. Only the bettors’ own answers count, and a team can never lose more than $300 that way.', 'The team with the most cash at the end wins. Logos belong to their companies.'],
    init: function (G) { G.score = G.score.map(function () { return CAR_START; }); },
    skill: function (it) { var S = window.A1CARLOT.STEPS[it.step]; return [S.id, S.icon + ' ' + S.name, S.skill]; },
    deck: carDeck,
    ask: function (it) { var t = cTask(it), o = cOrder(it); return { text: t.q, ch: o.map(function (k) { return t.ch[k].t; }), last: it.last ? 1 : 0, hd: window.A1CARLOT.SLOTS[it.slot].icon + ' ' + it.make, st: window.A1CARLOT.STEPS[it.step].name }; },
    right: function (it, v) { if (!v || v.a == null) return 0; return cTask(it).ch[cOrder(it)[v.a]].ok ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? 'ABCD'[v.a] : ''; },
    score: function (it, G, st) {
      var A = window.A1CARLOT, ty = A.SLOTS[it.slot].type, P = CAR_PAY[ty], F = Math.round(P / 2), notes = [];
      var pts = st.map(function (s) { return Math.round(s.mult * P) - Math.round((1 - s.mult) * F); });
      if (it.last) {
        var net = G.score.map(function () { return 0; });
        Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id], t = G.teamOf[id]; if (t == null || !v || !v.b) return; net[t] += (GAMES.carlot.right(it, v) ? 1 : -1) * Math.min(200, +v.b || 0) / 2; });
        net.forEach(function (x, t) { x = Math.max(-300, Math.min(300, Math.round(x))); if (x) { pts[t] += x; notes.push('💡 ' + TEAMS[t][2] + ' mystery deal ' + (x > 0 ? '+' : '') + sMoney(x)); } });
        A_EVENT_NOTES(G, pts, notes, A.EVENTS);
      }
      return { pts: pts, note: notes.join(' · ') };
    },
    reveal: function (it) { var t = cTask(it), A = window.A1CARLOT; return { ans: 'Answer ' + 'ABCD'[cOrder(it).indexOf(0)] + ': ' + strip(t.ch[0].t), rule: strip(t.why || t.ch[0].why || ''), src: 'Car Lot · ' + A.STEPS[it.step].skill }; },
    board: function (it, el, G) { var q = this.ask(it), t = cTask(it);
      mcBoard(q, el, '<div class="small mute">' + esc(q.hd) + ' · ' + esc(q.st) + ' · decision ' + (it.step + 1) + ' of 5' + (it.last ? ' · 💡 mystery deal round' : '') + '</div><div class="cgsvg" style="max-width:520px;margin:6px auto">' + (function () { try { return t.scene(); } catch (e) { return ''; } })() + '</div>'); },
    showBoard: function (it, el, G) { mcShow(el, cOrder(it).indexOf(0)); },
    pad: function (q, el, send, mine) { q.pre = '<div class="small mute">' + esc(q.hd) + ' · ' + esc(q.st) + '</div>';
      mcPad(q, el, send, mine, q.last ? [{ key: 'b', title: '💡 Mystery deal (optional): right wins it, wrong loses it', def: 0, opts: [[0, 'Skip'], [100, '$100'], [200, '$200']] }] : null); } };

  function A_EVENT_NOTES(G, pts, notes, ev) {      // one surprise per team after each show, bounded by season.js's list (−$150..+$300), scaled to the class money
    var E = ev || window.A1SEASON.EVENTS;
    pts.forEach(function (p, t) { var e = pick(E), d = Math.round(e.d * 0.75 / 10) * 10; pts[t] += d; notes.push(e.icon + ' ' + TEAMS[t][2] + ' ' + e.t.toLowerCase() + ' ' + (d > 0 ? '+' : '') + sMoney(d)); });
  }
  function libReady(g, cb) {      // a game that needs another script (season.js) loads it first
    if (!g.lib || window[g.lib]) return cb();
    var sc = document.createElement('script'); sc.src = g.libFile; sc.onload = cb; sc.onerror = cb; document.body.appendChild(sc);
  }

  function gOn(id) { try { return !window.ASLF || !window.ASLF.show || window.ASLF.show('games.' + id) !== false; } catch (e) { return true; } }      // Teacher Portal: a closed game leaves the menus
  var GROUPS = [['warm', '⚡ Quick warm-ups (5 to 10 minutes)', ['code', 'tug', 'match']], ['big', '🎲 Strategy games', ['cross', 'doctor', 'launch', 'season', 'carlot', 'studio']], ['skill', '🧗 Skill game', ['climb']]];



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
    function key(role) { return 'aslcool-algebra1-snd' + (role === 'p' ? '-p' : ''); }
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
      return '<img class="cgtro" src="img/games/trophy.png" alt="" onerror="this.remove()"><div class="cgpod">' + slots.map(function (t, k) { if (t == null) return '<div></div>'; return '<div class="col" style="--c:' + TEAMS[t][1] + ';--h:' + Math.max(60, Math.round(H[k] * (0.55 + 0.45 * G.score[t] / max))) + 'px;--d:' + [0.6, 1.2, 0][k] + 's"><div class="who"><span class="m">' + medal[k] + '</span><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><span class="n">' + G.score[t] + (unit || '') + '</span></div><div class="blk">' + [2, 1, 3][k] + '</div></div>'; }).join('') + '</div>' +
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
  // 🧭 Skills recap for the older class games (2026-12-16; the recap itself is skillsHtml): each game says which skill a round tests.
  // Exponent Climb has none: every student answers a different rung of their own ladder, so a round has no single skill.
  GAMES.code.skill = function (it) { var t = it.topic || 'Mixed equations'; return ['c:' + t, t, 'Crack the Code' + (it.u ? ' · Unit ' + it.u : '')]; };
  GAMES.tug.skill = function (it) { var L = { pts: 'Slope from two points', graph: 'Slope from a graph', table: 'Slope from a table', si: 'Slope-intercept form', std: 'Standard form', ps: 'Point-slope form' }; return ['t:' + it.mode, L[it.mode] || 'Slope', 'Unit 4 · Slope and linear functions']; };
  GAMES.match.skill = function (it) { var L = { si: 'Slope-intercept graphs', ps: 'Point-slope graphs', sf: 'Standard-form graphs', vx: 'Parabolas in vertex form' }; return ['m:' + it.fam, L[it.fam] || 'Graphs', 'Matching an equation to its graph']; };
  GAMES.cross.skill = function (it) { var L = { si: 'Both lines in y = mx + b', sub: 'Substitution', elim: 'Elimination', graph: 'Reading the crossing on a graph' }; var sp = it.sp ? 'Special cases: no solution or infinitely many' : (L[it.form] || 'Systems of equations'); return ['x:' + (it.sp ? 'sp' : it.form), sp, 'Unit 5 · Systems of equations']; };
  GAMES.doctor.skill = function (it) { var q = String((CASES[it.k] || [''])[0]), k = /system|elimination/i.test(q) ? 'Systems of equations' : /\|/.test(q) ? 'Absolute value equations' : /[<>≤≥]/.test(q) ? 'Inequalities' : /slope|intercept/i.test(q) ? 'Lines and slope' : /Simplify|exponent|scientific/i.test(q) ? 'Exponents and scientific notation' : /Expand|Multiply|Factor/.test(q) ? 'Polynomials and factoring' : /vertex|x²|\)\(x/.test(q) ? 'Quadratics' : 'Linear equations'; return ['d:' + k, k, 'Error Doctor']; };
  GAMES.launch.skill = function (it) { var L = { top: 'Maximum height', tt: 'Time to the top', land: 'When it lands' }; return ['l:' + it.kind, L[it.kind] || 'Projectile motion', 'Quadratics: h = −16t² + vt + s']; };

  function recapOn() { try { return !window.ASLF || !window.ASLF.show || window.ASLF.show('recap') !== false; } catch (e) { return true; } }
  function skillsHtml(G, S) {      // 2026-12-16 skills recap (rules in dev/class-recap-plan.html): rounds grouped by skill, weakest first. Class totals only.
    var g = GAMES[G.gid], by = {}, order = [];
    S.forEach(function (r) { var k = null; try { k = g.skill(G.deck[r.i]); } catch (e) {} if (!k) return; if (!by[k[0]]) { by[k[0]] = { name: k[1], what: k[2], n: 0, sum: 0, rs: [] }; order.push(k[0]); } var b = by[k[0]]; b.n += r.n; b.sum += r.sum; b.rs.push(r); });
    if (!order.length) return '';
    var rows = order.map(function (k) { var b = by[k]; b.p = b.n >= 5 ? Math.round(100 * b.sum / b.n) : null; b.hard = b.rs.slice().sort(function (x, y) { return x.sum / x.n - y.sum / y.n; })[0]; return b; })
      .sort(function (x, y) { return (x.p == null ? 101 : x.p) - (y.p == null ? 101 : y.p); });
    return '<div class="cgskills" id="cgskills"><div class="row"><h3 style="margin:16px 0 0" class="grow">🧭 Skills recap: what to reteach</h3><button class="btn" id="cgprint">🖨 Print or save</button></div>' +
      '<p class="small mute" style="margin:4px 0">Every round grouped by its skill, weakest first. Class totals only: no names. A skill needs at least 5 answers to get a percent.</p>' +
      rows.map(function (b) { var w = b.p == null ? null : b.p < 60 ? ['Reteach', 'lo'] : b.p < 80 ? ['Close', 'mid'] : ['Solid', 'hi'], wr = topWrong(b.hard);
        return '<div class="cgsk ' + (w ? w[1] : '') + '"><div class="row"><b class="grow">' + esc(b.name) + '</b><span class="cgskw">' + (w ? w[0] + ' · ' + b.p + '%' : 'not enough answers yet') + '</span></div>' +
          '<div class="cgskb"><i style="width:' + (b.p == null ? 0 : b.p) + '%"></i></div><div class="small mute">' + esc(b.what) + ' · ' + Math.round(b.sum) + ' of ' + b.n + ' answers right in ' + b.rs.length + ' round' + (b.rs.length > 1 ? 's' : '') + '</div>' +
          (w && w[1] !== 'hi' ? '<div style="margin-top:4px"><b>Reteach:</b> ' + esc(b.hard.res.rule || b.hard.res.ans) + (wr ? ' Most common wrong answer: <b>' + esc(wr.a) + '</b> (' + wr.p + '%).' : '') + '</div>' : '') +
          '<button class="btn cgskx" data-st="' + b.hard.i + '">👀 Show me an example</button></div>'; }).join('') + '</div>';
  }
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
    if (GAMES[G.gid].skill && recapOn()) out += skillsHtml(G, S);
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
    main.innerHTML = '<div class="crumbs"><a class="back" href="#/">← Home</a></div><div class="card"><h2>👥 Class games</h2><p>For the whole class, on the projector. Students join on their Chromebooks or phones at <b>asl.cool/algebra1</b> › <b>🙋 Join a class game</b>, with the code this screen shows. No sign-in and no names: everyone is put on a color team.</p>' +
      (old ? '<div class="fb ok" style="margin-bottom:12px"><b>A game is still open:</b> ' + GAMES[old.gid].icon + ' ' + esc(GAMES[old.gid].title) + ' · code ' + esc(old.code) + ' · ' + (old.phase === 'lobby' ? 'waiting to start' : old.phase === 'end' ? 'finished' : 'round ' + (old.i + 1) + ' of ' + old.deck.length) + '<div class="row" style="margin-top:8px"><button class="btn primary" id="cgcont">▶ Go back to it</button><button class="btn" id="cgdrop">✖ Close it</button></div></div>' : '') +
      GROUPS.map(function (gr) { var ids = gr[2].filter(gOn); if (!ids.length) return ''; return '<h3 style="margin:14px 0 8px">' + gr[1] + '</h3><div class="cgcards">' + ids.map(function (id) { var g = GAMES[id]; return '<button class="cgcard" data-g="' + id + '">' + cover(id) + '<b>' + g.icon + ' ' + esc(g.title) + '</b>' + esc(g.blurb) + (g.teams ? '<div class="small" style="margin-top:6px">👥 Always ' + g.teams + ' teams</div>' : '') + '</button>'; }).join('') + '</div>'; }).join('') +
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
        if (j.ok) { libReady(GAMES[gid], function () { var G = { gid: gid, code: code, k: k, made: now(), nt: nt, secs: secs, teamOf: {}, score: [], phase: 'lobby', i: -1, deck: GAMES[gid].deck(nr), ans: {}, conf: conf !== false };
          for (var t = 0; t < nt; t++) G.score.push(0); if (GAMES[gid].init) GAMES[gid].init(G); save(G); run(main, G); }); }
        else if (j.status === 409 && ++tries < 6) attempt();
        else { err.textContent = '⚠ Could not open a game room (' + (j.error || j.status) + '). Check the internet and try again.'; btn.disabled = false; }
      }).catch(function () { err.textContent = '⚠ Could not reach asl.cool. Check the internet and try again.'; btn.disabled = false; });
    })();
  }

  function run(main, G) {
    var g0 = GAMES[G.gid]; if (g0.lib && !window[g0.lib]) return libReady(g0, function () { run(main, G); });
    css(); stopHost(); wide(main, true);
    var g = GAMES[G.gid];
    H = { G: G, on: {} };
    main.innerHTML = '<div class="cgbar"><span style="font-size:28px">' + g.icon + '</span><b style="font-size:22px">' + esc(g.title) + '</b><span class="small">Join at <b>asl.cool/algebra1</b> › 🙋 Join a class game · code</span><span class="cgcode">' + esc(G.code) + '</span>' +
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
        stage.innerHTML = '<div style="text-align:center"><div class="cgq">Join the game!</div><p class="cgbig">On a Chromebook or phone, go to</p><div style="font-size:48px;font-weight:900">asl.cool/algebra1</div><p class="cgbig">and tap <b>🙋 Join a class game</b>. The code is</p><div class="cgcode" style="font-size:90px">' + esc(G.code) + '</div>' +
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
        if (G.view === 'stats') { stage.innerHTML = statsHtml(G); var pb = stage.querySelector('#cgprint'); if (pb) pb.onclick = function () { window.print(); }; [].forEach.call(stage.querySelectorAll('[data-st]'), function (b) { b.onclick = function () { statsShow(G, +b.getAttribute('data-st')); }; }); }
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
  var SOLOK = 'aslcool-algebra1-solo', SOLO_SKIP = { season: 1, studio: 1, carlot: 1 };
  var SOLO_NOTE = { tug: 'You pull for Red every round. Stretch rounds pull double.', launch: 'One ball each round. Exact markers score more; the big net is safer.', cross: 'Type the crossing point, then choose Safe or All in before you check.', climb: 'Bank often to keep your points safe, or keep climbing for bigger ones.', doctor: 'Find the first line that goes wrong, or say it has no mistake.' };
  function soloBest() { try { return JSON.parse(localStorage.getItem(SOLOK) || '{}'); } catch (e) { return {}; } }
  function soloIds() { var out = []; GROUPS.forEach(function (gr) { gr[2].forEach(function (id) { if (!SOLO_SKIP[id] && gOn(id)) out.push(id); }); }); return out; }
  function solo(main, gid) {
    css(); stopHost(); stopPlayer(); wide(main, true);
    gid = gid || (/^#\/?solo\/(\w+)/.exec(location.hash) || [])[1];
    var best = soloBest();
    if (!gid || !GAMES[gid] || SOLO_SKIP[gid]) {
      main.innerHTML = '<div class="crumbs"><a class="back" href="#/">← Home</a></div><div class="card"><h2>🎮 Play solo</h2><p>The class games, just for you. No timer and no code: take your time, read every explanation, and try to beat your best score.</p>' +
        GROUPS.map(function (gr) { var ids = gr[2].filter(function (id) { return !SOLO_SKIP[id] && gOn(id); }); if (!ids.length) return ''; return '<h3 style="margin:14px 0 8px">' + gr[1].replace(/\s*\(.*\)/, '') + '</h3><div class="cgcards">' + ids.map(function (id) { var g = GAMES[id], b = best[id]; return '<a class="cgcard" href="#/solo/' + id + '">' + cover(id) + '<b>' + g.icon + ' ' + esc(g.title) + '</b>' + esc(g.blurb) + (b ? '<div class="small" style="margin-top:6px">⭐ Your best: ' + b.s + ' (' + b.p + '% right)</div>' : '') + '</a>'; }).join('') + '</div>'; }).join('') + '</div>';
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
  window.ALG1GAMES = { host: host, join: join, solo: solo, soloIds: soloIds, games: GAMES, groups: GROUPS, _stats: statsHtml, _mult: teamMult };
})();
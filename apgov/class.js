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
  function rich(s) { return esc(s).replace(/&lt;(\/?)(i|b|em|strong)&gt;/g, '<$1$2>'); }      // keeps italics/bold in course questions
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
      '.cgvault{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px}.cgvault>div{background:var(--card2);border-radius:14px;padding:10px;border-top:6px solid var(--c);text-align:center}.cgvault .door{font-size:40px}.cgvault .bar{height:12px;background:#fff2;border-radius:6px;overflow:hidden;margin-top:6px}.cgvault .bar i{display:block;height:100%;background:var(--c)}' +
      '.cgnum{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:center}.cgnum img{width:100%;max-height:46vh;object-fit:contain;border-radius:14px;background:#000}' +
      '.cgrope{position:relative;height:90px;margin:16px 0;background:linear-gradient(90deg,#ef5b5b22,transparent 40%,transparent 60%,#4ab0f522);border-radius:14px}.cgrope .ln{position:absolute;left:4%;right:4%;top:43px;height:6px;background:#c9a46a;border-radius:3px}.cgrope .mid{position:absolute;left:50%;top:10px;bottom:10px;border-left:3px dashed #fff6}.cgrope .knot{position:absolute;top:26px;font-size:34px;transition:left 1s ease;transform:translateX(-50%)}' +
      '.cgmeter{height:22px;background:#fff1;border-radius:11px;overflow:hidden;margin:8px 0}.cgmeter i{display:block;height:100%;transition:width 1s ease}' +
      '.cgbench{display:flex;justify-content:center;gap:8px;margin:12px 0;flex-wrap:wrap}.cgbench span{width:46px;height:46px;border-radius:50% 50% 10px 10px;background:#fff2;display:flex;align-items:center;justify-content:center;font-size:22px;border:2px solid #fff3}' +
      '.cgroles{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.cgroles div{flex:1;min-width:150px;border-radius:12px;padding:10px;background:var(--card2);border-left:8px solid var(--c);font-weight:800}.cgroles .duty{outline:3px solid var(--yellow)}.cgtally{font-size:14px;font-weight:700;color:var(--mute);margin-top:6px}.cgwho{display:inline-block;font-size:.8em;font-weight:800;color:var(--yellow);margin-left:6px}' +
      '.cgbill{display:grid;grid-template-columns:110px repeat(7,1fr);gap:4px;align-items:center;margin-top:12px;font-size:13px}.cgbill .h{text-align:center;opacity:.8;font-weight:700}.cgbill .c{height:40px;background:#fff1;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:24px}.cgbill .t{font-weight:900}' +
      '.cgstates{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0}.cgstates div{background:var(--card2);border:2px solid var(--line);border-radius:14px;padding:12px;text-align:center}.cgstates b{display:block;font-size:22px}.cgstates .ev{font-size:34px;font-weight:900;color:var(--yellow)}.cgstates .storm{border-color:#4ab0f5}' +
      '.cgwon{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.cgwon span{font-size:12px;font-weight:800;padding:2px 6px;border-radius:6px;color:#111}' +
      '.cgessay{display:grid;gap:8px;margin-top:10px}.cgessay div{background:var(--card2);border-left:8px solid var(--c);border-radius:10px;padding:10px 12px}.cgessay p{margin:4px 0;font-size:15px}' +
      '.cgcrisis{display:inline-block;font-weight:900;padding:4px 12px;border-radius:999px;background:#ff8a5b33;color:#ffb48a}' +
      '.cgdbl{display:inline-block;font-weight:900;padding:4px 12px;border-radius:999px;background:#a685f233;color:#cdb9ff}' +
      '.cglines{display:grid;gap:3px;background:#0b0f1a;padding:6px;border-radius:12px;width:max-content}.cgvoter{position:relative;display:flex;align-items:center;justify-content:center;background:#1c2335;border:0;border-radius:8px;cursor:pointer;padding:0;color:#111;font:inherit;box-sizing:border-box}.cgvoter i{position:absolute;right:3px;bottom:1px;font-style:normal;font-weight:900;font-size:12px}' +
      '.cgdist{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.cgdist span{color:#111;font-weight:800;border-radius:8px;padding:4px 8px;font-size:14px}' +
      '.cgpline{position:relative;margin:20px 10px 10px;overflow:hidden}.cgpline .axis{position:absolute;left:0;right:0;top:40px;height:4px;background:#fff4;border-radius:2px}.cgpline .tick{position:absolute;top:48px;transform:translateX(-50%);font-size:12px;opacity:.7}.cgpline .truth{position:absolute;top:0;transform:translateX(-50%);text-align:center;font-size:26px;line-height:1}.cgpline .truth b{display:block;font-size:16px}.cgpline .truth small{display:block;font-size:11px;opacity:.8}.cgpline .truth:after{content:"";position:absolute;left:50%;top:30px;height:900px;border-left:2px dashed #f5c537aa}' +
      '.cgpline .pm{position:absolute;transform:translateX(-12px);transition:left 1.6s cubic-bezier(.2,.9,.3,1.2);white-space:nowrap;font-size:15px}.cgpline .pm i{display:inline-block;width:22px;height:22px;border-radius:50%;background:var(--c);vertical-align:middle;margin-right:6px;box-shadow:0 0 0 3px #0008}.cgpline .pm small{opacity:.75}.cgpline .pm.l{transform:translateX(calc(-100% + 12px));display:flex;flex-direction:row-reverse;gap:6px;align-items:center}.cgpline .pm.l i{margin:0}' +
      '.cgbud{display:flex;height:46px;border-radius:10px;overflow:hidden;background:#fff1;margin-top:4px}.cgbud div{display:flex;align-items:center;justify-content:center;overflow:hidden;border-right:2px solid #0b0f1a;animation:cggrow .9s ease;transform-origin:left}.cgbud span{font-size:12px;font-weight:800;color:#111;white-space:nowrap;padding:0 4px}.cgbud .mute{color:var(--ink)}@keyframes cggrow{from{transform:scaleX(0)}to{transform:none}}' +
      '.cgtri{width:100%;max-height:48vh}.cgtri .tlab{background:#1c2335;border:2px solid #a685f2;border-radius:12px;padding:8px;font-weight:800;font-size:16px;text-align:center;color:#fff;min-height:40px}' +
      '.cgslide{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0;position:relative}.cgstop{display:flex;flex-direction:column;justify-content:flex-end;min-height:190px}.cgstop .pile{text-align:center;font-size:22px;color:#f5c537;word-break:break-all;line-height:1}.cgstop .pile b{display:block;font-size:30px}.cgstop .lab{background:var(--card2);border:3px solid var(--line);border-radius:14px;padding:12px;text-align:center;font-weight:800;font-size:18px;margin-top:22px;transition:all .5s}.cgstop.ok .lab{border-color:#3ecf7a;background:#3ecf7a33;transform:scale(1.06)}.cgstop.dim{opacity:.35}' +
      '.cgslidepad{display:grid;gap:8px}.cgslidepad button{font:inherit;font-size:19px;font-weight:800;padding:14px;border-radius:14px;border:3px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer;min-height:48px}.cgslidepad button.on{border-color:var(--purple);background:#a685f233}' +
      '.cgrmap{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:12px}.cgrmap>div{background:var(--card2);border:2px solid var(--line);border-radius:10px;padding:6px;font-size:13px;min-height:74px}.cgrmap .am{font-size:11px;opacity:.7}.cgrmap>.offer{border-color:var(--yellow);box-shadow:0 0 0 2px #f5c53766}.cgrmap>.owned{background:color-mix(in srgb,var(--c) 30%,var(--card2));border-color:var(--c)}.cgrmap .who{font-weight:900}.cgrmap .fact{font-size:11px;margin-top:2px}' +
      '.cgcardup{display:block;width:max-content;max-width:100%;box-sizing:border-box;background:linear-gradient(135deg,#f5c537,#ff9a3c);color:#111;border-radius:16px;padding:12px 20px;margin-bottom:8px;box-shadow:0 8px 24px #0008;animation:cgflip .7s ease}.cgcardup .k{font-weight:800;font-size:14px}.cgcardup .n{font-weight:900;font-size:28px}.cgcardup .g{font-weight:800}@keyframes cgflip{from{transform:rotateY(90deg)}to{transform:none}}' +
      '.cgsolob{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(300px,1fr);gap:14px;align-items:start;margin-top:10px}.cgsolob .stage{min-height:0;padding:16px;overflow:auto}#sop svg{display:none}#sob:not(.cgshow) .cgch{display:none}.cgsolob.hasq #cgpad .cgpq{display:none}.cgsolo .cgban{margin-bottom:0}a.cgcard{display:block;text-decoration:none;color:var(--ink)}' +
      '.cgq{animation:cgin .5s ease both}.cgch div{animation:cgin .45s ease both;transition:opacity .6s,transform .6s}.cgch div:nth-child(2){animation-delay:.08s}.cgch div:nth-child(3){animation-delay:.16s}.cgch div:nth-child(4){animation-delay:.24s}.cgch .dim{transform:scale(.97)}.cgshow .cgq,.cgshow .cgch div{animation:none}.cgshow .cgch .ok,.cgch .ok{animation:cgpulse .9s ease 2}' +
      '@keyframes cgin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes cgpulse{50%{transform:scale(1.04);box-shadow:0 0 0 6px #3ecf7a55}}@keyframes cgpop{from{opacity:0;transform:scale(.3)}70%{transform:scale(1.15)}to{opacity:1;transform:none}}@keyframes cgshake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}@keyframes cgfade{from{opacity:0}}' +
      '.cgstamp{animation:cgslam .6s cubic-bezier(.2,1.5,.4,1) both}@keyframes cgslam{from{opacity:0;transform:scale(2.6) rotate(-14deg)}to{opacity:1;transform:rotate(-4deg)}}' +
      '.cgdrum{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0b0f1ae8;border-radius:18px;z-index:5;font-size:34px;animation:cgfade .2s}.cgdrum .d{font-size:90px;animation:cgdrumk .12s linear infinite alternate}@keyframes cgdrumk{from{transform:rotate(-8deg)}to{transform:rotate(8deg) translateY(-6px)}}' +
      '.cgring{position:relative;width:64px;height:64px;display:inline-flex;align-items:center;justify-content:center}.cgring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}.cgring circle{fill:none;stroke-width:5}.cgring .bg{stroke:#ffffff22}.cgring .fg{stroke:#3ecf7a;stroke-linecap:round;transition:stroke-dasharray .25s linear,stroke .3s}.cgring.low .fg{stroke:#ff6b6b}.cgring.low{animation:cgbeat 1s ease infinite}.cgring .cgtime{font-size:24px;min-width:0}@keyframes cgbeat{50%{transform:scale(1.12)}}.cgring.off{visibility:hidden}' +
      '.cgteam{position:relative}.cgplus{position:absolute;right:14px;top:-10px;font-size:18px;font-weight:900;color:#3ecf7a;animation:cgplus 1.8s ease forwards;pointer-events:none}.cgplus.neg{color:#ff6b6b}@keyframes cgplus{from{opacity:0;transform:translateY(8px)}20%{opacity:1}to{opacity:0;transform:translateY(-30px)}}.cgteam.gain{animation:cgglow 1.2s ease}@keyframes cgglow{30%{box-shadow:0 0 0 4px var(--c)}}' +
      '.cgpod{display:grid;grid-template-columns:repeat(3,minmax(0,200px));justify-content:center;align-items:end;gap:12px;margin:20px auto 10px;min-height:330px}.cgpod .col{display:flex;flex-direction:column;align-items:center}.cgpod .who{text-align:center;display:flex;flex-direction:column;align-items:center;animation:cgpop .6s both;animation-delay:calc(var(--d) + .5s)}.cgpod .m{font-size:46px}.cgpod .who b{font-size:20px}.cgpod .n{font-size:30px;font-weight:900}.cgpod .blk{width:100%;height:var(--h);background:linear-gradient(var(--c),color-mix(in srgb,var(--c) 40%,#0b0f1a));border-radius:12px 12px 0 0;display:flex;align-items:flex-start;justify-content:center;font-size:44px;font-weight:900;color:#111;padding-top:8px;transform-origin:bottom;animation:cgrise .8s cubic-bezier(.2,1.2,.4,1) both;animation-delay:var(--d)}@keyframes cgrise{from{transform:scaleY(0)}}.cgconf{position:fixed;inset:0;pointer-events:none;z-index:9999}' +
      '.cgshow .cgbench span{animation:cgpop .4s both}.cgshow .cgbench span:nth-child(1){animation-delay:0.07s}.cgshow .cgbench span:nth-child(2){animation-delay:0.14s}.cgshow .cgbench span:nth-child(3){animation-delay:0.21s}.cgshow .cgbench span:nth-child(4){animation-delay:0.28s}.cgshow .cgbench span:nth-child(5){animation-delay:0.35s}.cgshow .cgbench span:nth-child(6){animation-delay:0.42s}.cgshow .cgbench span:nth-child(7){animation-delay:0.49s}.cgshow .cgbench span:nth-child(8){animation-delay:0.56s}.cgshow .cgbench span:nth-child(9){animation-delay:0.63s}.cgshow .cgwon span.new{animation:cgpop .6s both;box-shadow:0 0 0 3px #fff}.cgbill .c.mv{animation:cgpop .6s both}' +
      '.cgvault .door{display:inline-block;animation:cgwob 2.4s ease-in-out infinite}@keyframes cgwob{0%,30%,100%{transform:rotate(0)}10%{transform:rotate(-12deg)}20%{transform:rotate(10deg)}}.cgvault .bar i,.cgmeter i{animation:cgfill 1.2s ease both}@keyframes cgfill{from{width:var(--from,0)}}.cgnum img{animation:cgzoom .7s ease both}@keyframes cgzoom{from{opacity:0;transform:scale(.6) rotate(-6deg)}}.cgmeter.drop{animation:cgshake .45s 2}' +
      '.cgrope .knot{animation:cgknot 1.5s cubic-bezier(.3,1.4,.5,1) both}@keyframes cgknot{from{left:var(--from)}}.cgrope .pl{position:absolute;top:30px;font-size:32px}.cgrope .pl.l{left:1%;animation:cgleanl .7s ease-in-out infinite alternate}.cgrope .pl.r{right:1%;animation:cgleanr .7s ease-in-out infinite alternate}@keyframes cgleanl{from{transform:rotate(-14deg)}to{transform:rotate(4deg)}}@keyframes cgleanr{from{transform:scaleX(-1) rotate(-14deg)}to{transform:scaleX(-1) rotate(4deg)}}' +
      '.cgdraw{stroke-dasharray:1;stroke-dashoffset:1;animation:cgdraw 1.6s ease forwards}@keyframes cgdraw{to{stroke-dashoffset:0}}.cgbarg{transform-box:fill-box;transform-origin:bottom;animation:cgbarg .9s cubic-bezier(.2,1.2,.4,1) both}@keyframes cgbarg{from{transform:scaleY(0)}}.cgshow .cgdraw,.cgshow .cgbarg{animation:none;stroke-dashoffset:0}' +
      '.cgshow .cglines .cgvoter{animation:cgpop .4s both}.cgtri.show foreignObject{transform-box:fill-box;transform-origin:center;animation:cgpop .5s both}.cgtri.show foreignObject:nth-of-type(2){animation-delay:.25s}.cgtri.show foreignObject:nth-of-type(3){animation-delay:.5s}.cgtri.show polygon{stroke-dasharray:1;stroke-dashoffset:1;animation:cgdraw 1s ease forwards}' +
      '.cgrmap>.new{animation:cgflipin .8s ease both}@keyframes cgflipin{from{transform:rotateY(90deg) scale(1.2)}}.cgstop.ok .lab{animation:cgpulse .9s ease 2}.cgcardup .g.sold{animation:cgslam .6s both}.cgpline .truth{animation:cgdrop .7s cubic-bezier(.3,1.5,.5,1) both;animation-delay:1.5s}@keyframes cgdrop{from{opacity:0;margin-top:-30px}}.cgessay>div{animation:cgin .5s both}.cgessay p{animation:cgin .4s both}.cgessay p:nth-of-type(1){animation-delay:0.45s}.cgessay p:nth-of-type(2){animation-delay:0.60s}.cgessay p:nth-of-type(3){animation-delay:0.75s}.cgessay p:nth-of-type(4){animation-delay:0.90s}.cgessay p:nth-of-type(5){animation-delay:1.05s}' +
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
    document.head.appendChild(st);
  }
  function teamChip(t) { return '<span style="color:' + TEAMS[t][1] + ';font-weight:900">' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</span>'; }
  function top(s, key) { var m = (s.vk || {})[key] || {}, ks = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }); if (!ks.length || (ks[1] != null && m[ks[0]] === m[ks[1]])) return null; return ks[0]; }
  function flat(pts, G) { return pts; }

  // ---------- shared pieces for multiple-choice rounds ----------
  function mcBoard(q, el, extra) {
    el.innerHTML = (extra || '') + '<div class="cgq">' + rich(q.text) + '</div><div class="cgch">' + q.ch.map(function (c, k) { return '<div data-k="' + k + '"><b>' + 'ABCDEF'[k] + '.</b> ' + rich(c) + '</div>'; }).join('') + '</div><p class="cgbig">📱 Answer on your device.</p>';
  }
  function mcShow(el, rightPos) { [].forEach.call(el.querySelectorAll('.cgch div'), function (d) { d.className = +d.getAttribute('data-k') === rightPos ? 'ok' : 'dim'; }); }
  function mcPad(q, el, send, mine, rest) {      // rest: extra rows below the choices (a risk pick, a state...): [{key, title, opts:[[val,label]]}]
    var v = {}; if (mine && typeof mine === 'object') Object.keys(mine).forEach(function (k) { v[k] = mine[k]; });
    (rest || []).forEach(function (r) { if (v[r.key] == null && r.def != null) v[r.key] = r.def; });
    function draw() {
      el.innerHTML = (q.pre || '') + '<p class="cgpq"><b>' + rich(q.text) + '</b></p><div class="cgpad">' + q.ch.map(function (c, k) { return '<button data-a="' + k + '"' + (v.a === k ? ' class="on"' : '') + '><b>' + 'ABCDEF'[k] + '.</b> ' + rich(c) + '</button>'; }).join('') + '</div>' +
        (rest || []).map(function (r) { return '<div class="cgrow"><h4>' + r.title + '</h4><div class="cgseg">' + r.opts.map(function (o) { return '<button data-r="' + r.key + '" data-v="' + o[0] + '"' + (String(v[r.key]) === String(o[0]) ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>'; }).join('');
      [].forEach.call(el.querySelectorAll('[data-a]'), function (x) { x.onclick = function () { v.a = +x.getAttribute('data-a'); draw(); send(v); }; });
      [].forEach.call(el.querySelectorAll('[data-r]'), function (x) { x.onclick = function () { var r = x.getAttribute('data-r'), val = x.getAttribute('data-v'); v[r] = /^\d+$/.test(val) ? +val : val; draw(); if (v.a != null) send(v); }; });
    }
    draw();
  }
  function courseQ(units, n) {      // course questions from these units: { u, k, o } (o = the order the 4 choices are shown in)
    var F = window.ASLF, hid = function (t) { return !!(F && F.hq && F.hq.length && F.qid && F.hq.indexOf(F.qid(t)) >= 0); };      // Teacher Portal: a question a teacher hid stays out of class games too, even on the teacher's own screen (2026-12-11)
    var all = []; units.forEach(function (u) { (GV.U[u].q || []).forEach(function (x, k) { if (x.c && x.c.length === 4 && !hid(x.q)) all.push({ u: u, k: k }); }); });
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
        '<div class="cgvault">' + G.score.map(function (s, t) { var p = Math.min(100, Math.round(100 * s / max)), fp = G.snap ? Math.min(100, Math.round(100 * (G.snap.score[t] || 0) / max)) : p; return '<div style="--c:' + TEAMS[t][1] + '"><div class="door">' + (p >= 100 ? '🔓' : '🔐') + '</div>' + teamChip(t) + '<div class="bar"><i style="--from:' + fp + '%;width:' + p + '%"></i></div><div class="small">' + p + '% open</div></div>'; }).join('') + '</div>'; },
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
    board: function (it, el, G) { var q = this.ask(it), d = G.score[0] - G.score[1], span = Math.max(300, G.deck.length * 60), pos = 50 - Math.max(-45, Math.min(45, 45 * d / span)), ws = was(G), fpos = ws ? 50 - Math.max(-45, Math.min(45, 45 * (ws.score[0] - ws.score[1]) / span)) : pos;
      el.innerHTML = '<div class="small mute">' + (q.quote ? '💬 A real quote' : '💡 An idea, in plain words') + '</div><div class="cgq" style="font-size:30px">' + esc(q.text) + '</div>' +
        '<div class="cgrope"><div class="ln"></div><div class="mid"></div><div class="pl l" aria-hidden="true">💪</div><div class="pl r" aria-hidden="true">💪</div><div class="knot" style="--from:' + fpos + '%;left:' + pos + '%">🎀</div><div style="position:absolute;left:8px;top:6px">' + teamChip(0) + '</div><div style="position:absolute;right:8px;top:6px">' + teamChip(1) + '</div></div>' +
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
      mcBoard(q, el, '<span class="cgcrisis">' + C().flawCrisis[it.sev - 1] + ' · worth ' + (50 * it.sev) + '</span><div class="small" style="margin-top:8px">🏛️ How stable is the country?</div><div class="cgmeter' + (was(G) && (was(G).stab == null ? 50 : was(G).stab) > s ? ' drop' : '') + '"><i style="--from:' + (was(G) ? (was(G).stab == null ? 50 : was(G).stab) : s) + '%;width:' + s + '%;background:' + (s < 30 ? '#ff5b5b' : s < 60 ? '#f5c537' : '#3ecf7a') + '"></i></div>'); },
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
  /* 2026-12-11 rebuilt (Colleen): every team answers "What should WE do?" from its own seat, so the right answer depends on the team's branch.
     Choices (same for everyone, shuffled): 0 step in with the real check (right for the checking branch), 1 not our power, we hope it happens (right for the
     third branch), 2 that's us, we wait to see if we get checked (right for the branch that acted), 3 and 4 the same with a wrong check, 5 that's us, nobody can check us.
     The pad adds the team's branch to the answer (v.r) so right() can judge it from that seat. */
  function brOpts(b) { return ['✋ We step in: ' + b.ok, '🙏 Not our power. We hope this happens: ' + b.ok, '🪞 We’re the problem: it’s us. We wait to see if another branch checks us.', '✋ We step in: ' + b.no[0], '🙏 Not our power. We hope this happens: ' + b.no[0], '🪞 We’re the problem: it’s us, and nobody can check us.']; }
  function brThird(b) { return ROLES.filter(function (r) { return r !== b.by && r !== b.c; })[0]; }
  function brRight(b, role) { return role === b.c ? 0 : role === b.by ? 2 : 1; }
  GAMES.branch = { title: 'Three Branches', icon: '🏛️', rounds: 9, secs: 40, teams: 3, group: 'big',
    blurb: 'The class becomes Congress, the President, and the courts. One branch acts. Each team decides: do WE step in, hope another branch does, or are we the problem?',
    how: ['Three teams: 🏛️ Congress, 🦅 President, and ⚖️ Courts. The roles rotate every round, so every team plays every branch.', 'The board shows something one branch does. Each team answers “What should WE do?” from its own seat.', 'If your branch has the power to check it, step in with the right check. If it isn’t your power, say so and hope the right check happens. If your branch did it: “We’re the problem: it’s us.”', 'Scoring: the team with the check earns 200 for the right check and loses 100 if it misses (the action goes through unchecked). Everyone else earns 100. Stepping in when the power isn’t yours costs 50: that’s overstepping.', 'Each student’s answer counts for part of the team, so one wrong answer can’t sink a team. One laptop per group works too: the game puts one device on each team.'],
    deck: function (n) { var B = C().branch; return shuffle(range(B.length)).slice(0, n).map(function (i) { return { i: i, o: shuffle([0, 1, 2, 3, 4, 5]) }; }); },
    ask: function (it) { var b = C().branch[it.i], all = brOpts(b); return { text: b.a + ' What should your branch do?', by: b.by, ch: it.o.map(function (k) { return all[k]; }) }; },
    right: function (it, v) { if (!v || v.a == null || !v.r) return 0; return it.o[v.a] === brRight(C().branch[it.i], v.r) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? strip(this.ask(it).ch[v.a]) : ''; },
    score: function (it, G, st) { var b = C().branch[it.i], N = C().branchName, note = [];
      var pts = st.map(function (s, t) { var role = roleOf(t, G.i), den = s.den || Math.max(s.n, 1), A = (s.vk && s.vk.a) || {}, over = 0;
        Object.keys(A).forEach(function (k) { var o = it.o[+k]; if ((o === 0 || o === 3) && role !== b.c) over += A[k]; });
        var wrong = Math.max(0, (s.n - s.sum) / den), p;
        if (role === b.c) { p = 200 * s.mult - 100 * wrong; if (s.n) note.push(teamChip(t) + ' had the check as ' + N[role] + (wrong > 0 ? ' (a miss lets the action go through: −100 × ' + Math.round(wrong * 100) + '%)' : ' (×2)')); }
        else { p = 100 * s.mult - 50 * over / den; if (over) note.push(teamChip(t) + ' overstepped: that power isn’t ' + N[role] + '’s (−50 × ' + Math.round(over / den * 100) + '%)'); }
        return Math.round(p); });
      return { pts: pts, note: note.join(' · ') }; },
    reveal: function (it) { var b = C().branch[it.i], N = C().branchName;
      return { ans: N[b.c] + ' steps in: ' + b.ok, rule: N[b.by] + ' acted, so its answer is “We’re the problem: it’s us.” ' + N[brThird(b)] + ' has no power here, so its answer is “Not our power. We hope this happens.” ' + b.y }; },
    board: function (it, el, G) { var q = this.ask(it);
      mcBoard(q, el, '<div class="cgroles">' + G.score.map(function (s, t) { var r = roleOf(t, G.i); return '<div style="--c:' + TEAMS[t][1] + '">' + teamChip(t) + '<br>' + C().branchName[r] + '</div>'; }).join('') + '</div><span class="cgcrisis">' + C().branchName[q.by] + ' acts</span>'); },
    showBoard: function (it, el, G) { var b = C().branch[it.i], N = C().branchName, who = {}; who[0] = b.c; who[1] = brThird(b); who[2] = b.by;
      [].forEach.call(el.querySelectorAll('.cgch div'), function (d) { var o = it.o[+d.getAttribute('data-k')]; if (who[o]) { d.className = 'ok'; d.insertAdjacentHTML('beforeend', ' <span class="cgwho">← right for ' + N[who[o]] + '</span>'); } else d.className = 'dim'; });
      el.insertAdjacentHTML('afterbegin', '<div class="cgstamp no">🛑 Checked!</div>');
      [].forEach.call(el.querySelectorAll('.cgroles div'), function (d, t) { if (roleOf(t, G.i) === b.c) d.classList.add('duty'); });
      if (!G.solo) {      // how each team answered: counts only, no names
        var cnt = G.score.map(function () { return [0, 0, 0]; });
        Object.keys(G.ans || {}).forEach(function (id) { var v = G.ans[id], t = G.teamOf[id]; if (t == null || !v || v.a == null || it.o[v.a] == null) return; cnt[t][[0, 1, 2, 0, 1, 2][it.o[v.a]]]++; });
        [].forEach.call(el.querySelectorAll('.cgroles div'), function (d, t) { if (cnt[t]) d.insertAdjacentHTML('beforeend', '<div class="cgtally">✋ ' + cnt[t][0] + ' stepped in · 🙏 ' + cnt[t][1] + ' hoped · 🪞 ' + cnt[t][2] + ' “it’s us”</div>'); });
      } },
    pad: function (q, el, send, mine, t, G) { var role = t != null && q.roles ? q.roles[t] : null;
      q.pre = role ? '<div class="cgrow" style="margin:0 0 10px"><b>' + (G && G.solo ? 'You are ' : 'Your team is ') + C().branchName[role] + ' this round.</b></div>' : '';
      mcPad(q, el, function (v) { v.r = role; send(v); }, mine); } };

  // =====================================================================================================
  // 📜 BILL'S JOURNEY: answer to move your team's bill toward becoming a law; chance cards; steady or fast-track
  // =====================================================================================================
  GAMES.bill = { title: 'Bill’s Journey', icon: '📜', rounds: 10, secs: 35, group: 'big',
    blurb: 'Each team pushes its own bill toward becoming a law. Chance cards: filibusters, vetoes, logrolling. Play it steady or fast-track it.',
    how: ['Every team has a bill. Right answers move it: Committee → House → Senate → settle differences (a conference committee or back-and-forth changes) → President → LAW.', 'Each round your team votes: 🐢 Steady (move 1 step if at least half the team is right) or 🚀 Fast-track (move 2 if 75% are right, or stay put).', 'A chance card flips every round: a filibuster needs 60% (cloture), a veto needs two-thirds (an override), a committee chair can block you…', 'Every step is worth 10 points; every law is worth 30 more. Then your team starts a new bill.'],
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
        return '<div class="t" style="color:' + TEAMS[t][1] + '">' + TEAMS[t][2] + ' ' + TEAMS[t][0] + (G.laws[t] ? ' <span title="laws passed">📜×' + G.laws[t] + '</span>' : '') + '</div>' + S.map(function (s, k) { return '<div class="c' + (k === G.pos[t] && was(G) && was(G).pos && was(G).pos[t] !== G.pos[t] ? ' mv' : '') + '" style="' + (k === G.pos[t] ? 'background:' + TEAMS[t][1] + '44' : '') + '">' + (k === G.pos[t] ? '📄' : '') + '</div>'; }).join(''); }).join('') + '</div>'; },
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
      return '<div class="cgteam" style="--c:' + TEAMS[t][1] + ';display:block"><div class="row">' + teamChip(t) + '<span class="grow"></span><span class="small">🗳️ popular: ' + G.pop[t] + '</span><b style="font-size:22px">' + G.ev[t] + ' EV</b></div><div class="cgwon">' + mine.map(function (x) { return '<span class="' + (was(G) && was(G).won && was(G).won[x[0]] !== t ? 'new' : '') + '" style="background:' + TEAMS[t][1] + '">' + x[0] + ' ' + x[2] + '</span>'; }).join('') + '</div></div>'; }).join('') + '</div>'; },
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
      if (ch.k === 'bar') { var gw = bw * 0.7 / ch.s.length; s[1].forEach(function (v, k) { var h = (y0 - y1) * v / max, x = x0 + bw * k + bw * 0.15 + gw * si; out.push('<rect class="cgbarg" style="animation-delay:' + (k * 0.08 + si * 0.15) + 's" x="' + x + '" y="' + (y0 - h) + '" width="' + gw + '" height="' + h + '" rx="4" fill="' + PAL[si] + '"/><text x="' + (x + gw / 2) + '" y="' + (y0 - h - 5) + '" fill="#fff" font-size="12" text-anchor="middle">' + v + (ch.u || '') + '</text>'); }); }
      else { var pts = s[1].map(function (v, k) { return [x0 + bw * (k + 0.5), y0 - (y0 - y1) * v / max]; });
        out.push('<polyline class="cgdraw" pathLength="1" style="animation-delay:' + (si * 0.3) + 's" points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="none" stroke="' + PAL[si] + '" stroke-width="4" stroke-linejoin="round"/>');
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
    label: function (it, v) { return v && v.a != null ? strip(this.ask(it).ch[v.a]) : ''; },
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
    label: function (it, v) { return v && v.a != null ? strip(this.ask(it).ch[v.a]) : ''; },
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

  // =====================================================================================================
  // SET 2 (2026-12-11): Draw the Lines, Poll Lab, Budget Battle, Iron Triangle, Rights Map, Federalism Slider, Amendment Auction
  // =====================================================================================================
  function C2() { return GV.CG2; }
  function topOr(s, key, fb) { var t = top(s, key); if (t != null) return t; var m = (s.vk || {})[key] || {}, ks = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }); return ks.length ? ks[0] : fb; }
  function rowsPad(q, el, send, mine, rows, head) {      // tap-to-pick rows; sends the whole answer each time
    var v = mine && typeof mine === 'object' ? JSON.parse(JSON.stringify(mine)) : {};
    rows.forEach(function (r) { if (v[r.key] == null && r.def != null) v[r.key] = r.def; });
    function draw() {
      el.innerHTML = (head || '') + rows.map(function (r) { return '<div class="cgrow"><h4>' + r.title + '</h4><div class="' + (r.seg ? 'cgseg' : 'cgpad') + '">' + r.opts.map(function (o) { return '<button data-k="' + r.key + '" data-v="' + o[0] + '"' + (String(v[r.key]) === String(o[0]) ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>'; }).join('');
      [].forEach.call(el.querySelectorAll('[data-k]'), function (x) { x.onclick = function () { var k = x.getAttribute('data-k'), val = x.getAttribute('data-v'); v[k] = /^\d+$/.test(val) ? +val : val; draw(); send(v); }; });
    }
    draw();
  }

  // ---------- 🗺️ DRAW THE LINES ----------
  var LW = 5, LH = 4, DCOL = ['#ffd166', '#06d6a0', '#ef8fd1', '#8ecae6'];
  function lnb(i) { var x = i % LW, y = (i / LW) | 0, o = []; if (x > 0) o.push(i - 1); if (x < LW - 1) o.push(i + 1); if (y > 0) o.push(i - LW); if (y < LH - 1) o.push(i + LW); return o; }
  function linesCheck(m, lay) {      // m: 20 characters '0'-'4'
    m = String(m || ''); var out = { sizes: [0, 0, 0, 0], conn: [false, false, false, false], purple: [0, 0, 0, 0], valid: false, pw: 0 };
    if (m.length !== LW * LH) return out;
    for (var i = 0; i < m.length; i++) { var d = +m[i] - 1; if (d >= 0 && d < 4) { out.sizes[d]++; if (lay[i] === 'P') out.purple[d]++; } }
    for (var d2 = 0; d2 < 4; d2++) { var cells = []; for (var j = 0; j < m.length; j++) if (+m[j] - 1 === d2) cells.push(j); if (!cells.length) continue;
      var seen = {}, st = [cells[0]]; seen[cells[0]] = 1; while (st.length) { var c = st.pop(); lnb(c).forEach(function (n) { if (!seen[n] && +m[n] - 1 === d2) { seen[n] = 1; st.push(n); } }); }
      out.conn[d2] = Object.keys(seen).length === cells.length; }
    out.valid = out.sizes.every(function (s) { return s === 5; }) && out.conn.every(Boolean);
    out.pw = out.purple.filter(function (p) { return p >= 3; }).length; return out;
  }
  function linesSolve(lay, goal) {      // one legal map that meets the goal (searches all 501 legal maps)
    var a = []; for (var i = 0; i < 20; i++) a.push(-1); var found = null;
    function regions(start) { var out = {}, set = [start];
      (function grow() { if (set.length === 5) { out[set.slice().sort(function (x, y) { return x - y; }).join(',')] = 1; return; }
        var cand = {}; set.forEach(function (c) { lnb(c).forEach(function (n) { if (a[n] < 0 && set.indexOf(n) < 0 && n > start) cand[n] = 1; }); });
        Object.keys(cand).forEach(function (n) { set.push(+n); grow(); set.pop(); }); })();
      return Object.keys(out).map(function (s) { return s.split(',').map(Number); }); }
    (function rec(k) { if (found) return; var start = a.indexOf(-1); if (start < 0) { var m = a.map(function (x) { return x + 1; }).join(''); if (linesCheck(m, lay).pw === goal) found = m; return; }
      regions(start).forEach(function (r) { if (found) return; r.forEach(function (c) { a[c] = k; }); rec(k + 1); r.forEach(function (c) { a[c] = -1; }); }); })(0);
    return found;
  }
  function linesGrid(lay, m, big, ids) {      // the state: voters, and districts if m is given
    var sz = 'min(' + (big ? 74 : 56) + 'px,' + (big ? 15 : 16) + 'vw)', chk = m ? linesCheck(m, lay) : null;
    var html = '<div class="cglines" style="grid-template-columns:repeat(' + LW + ',' + sz + ')">';
    for (var i = 0; i < LW * LH; i++) { var d = m ? +m[i] - 1 : -1, x = i % LW, y = (i / LW) | 0;
      var bd = function (n, side) { return (n < 0 || !m || +m[n] !== +m[i]) && m && d >= 0 ? side + ':4px solid #111;' : ''; };
      var st = 'width:' + sz + ';height:' + sz + ';' + (m ? 'animation-delay:' + (i * 0.035).toFixed(2) + 's;' : '') + (d >= 0 ? 'background:' + DCOL[d] + ';' : '') + (m ? bd(x > 0 ? i - 1 : -1, 'border-left') + bd(x < LW - 1 ? i + 1 : -1, 'border-right') + bd(y > 0 ? i - LW : -1, 'border-top') + bd(y < LH - 1 ? i + LW : -1, 'border-bottom') : '');
      html += (ids ? '<button data-c="' + i + '" aria-label="Voter ' + (i + 1) + ', ' + (lay[i] === 'P' ? 'Purple' : 'Orange') + (d >= 0 ? ', district ' + (d + 1) : '') + '"' : '<div') + ' class="cgvoter" style="' + st + '"><span style="font-size:' + (big ? 34 : 26) + 'px">' + (lay[i] === 'P' ? '🟣' : '🟠') + '</span>' + (d >= 0 ? '<i>' + (d + 1) + '</i>' : '') + (ids ? '</button>' : '</div>'); }
    html += '</div>';
    if (chk) html += '<div class="cgdist">' + [0, 1, 2, 3].map(function (d) { var ok = chk.sizes[d] === 5 && chk.conn[d]; return '<span style="background:' + DCOL[d] + '">' + (d + 1) + ': ' + chk.sizes[d] + '/5 ' + (chk.sizes[d] ? (chk.conn[d] ? '' : '⛓️‍💥') : '') + (ok ? (chk.purple[d] >= 3 ? ' 🟣 wins' : ' 🟠 wins') : '') + '</span>'; }).join('') + '</div>';
    return html;
  }
  GAMES.lines = { title: 'Draw the Lines', icon: '🗺️', rounds: 6, secs: 90, roundsOpts: [4, 6], group: 'sim',
    more: '<p class="small">🗺️ <b>Try it on a real-style map:</b> <a href="https://www.nytimes.com/interactive/2025/us/politics/congressional-gerrymandering-redistricting-game.html" target="_blank" rel="noopener">the New York Times redistricting game</a> lets you draw congressional districts and see who wins. (Outside site from The New York Times. You may need your school’s Times account; it opens in a new tab.)</p>',
    blurb: 'Everyone draws congressional districts on their device. Make a fair map, then gerrymander one. Learn packing and cracking by doing it.',
    how: ['The board shows a small state: 20 voters, 🟣 Purple and 🟠 Orange (made-up parties).', 'On your device, split it into 4 districts of exactly 5 voters each. Pick a district number, then tap voters. Every district must be connected.', 'A district goes to the party with 3 or more of its 5 voters. Each round has a goal: a fair map, or a map rigged for one party.', 'A legal map earns partial credit; a legal map that meets the goal earns full credit.'],
    deck: function (n) { return range(Math.min(n, C2().lines.length)).map(function (i) { return { i: i }; }); },
    ask: function (it) { var L = C2().lines[it.i]; return { text: L.t + ': ' + L.d, t: L.t, d: L.d, m: L.m, goal: L.goal }; },
    right: function (it, v) { var L = C2().lines[it.i], c = linesCheck(v && v.m, L.m); return !c.valid ? 0 : c.pw === L.goal ? 1 : 0.4; },
    label: function (it, v) { var c = linesCheck(v && v.m, C2().lines[it.i].m); return !v || !v.m ? '' : c.valid ? 'a legal map: Purple wins ' + c.pw : 'not a legal map yet'; },
    score: function (it, G, st) { return std(it, G, st); },
    reveal: function (it) { var L = C2().lines[it.i]; return { ans: 'A legal map where Purple wins ' + L.goal + ' of 4 districts', rule: L.y }; },
    live: function (G, el) { var b = el.querySelector('.cglive'); if (!b) return; var L = C2().lines[G.deck[G.i].i], n = 0, ok = 0, goal = 0;
      Object.keys(G.ans).forEach(function (id) { var v = G.ans[id], c = linesCheck(v && v.m, L.m); n++; if (c.valid) { ok++; if (c.pw === L.goal) goal++; } });
      b.innerHTML = '✏️ <b>' + n + '</b> maps in · <b>' + ok + '</b> legal · <b>' + goal + '</b> meet the goal'; },
    board: function (it, el, G) { var L = C2().lines[it.i], P = L.m.split('').filter(function (c) { return c === 'P'; }).length;
      el.innerHTML = '<span class="cgdbl">🗺️ ' + esc(L.t) + '</span><div class="cgq">' + esc(L.d) + '</div><div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap">' + linesGrid(L.m, null, true) +
        '<div class="cgbig"><div>🟣 Purple: <b>' + P + '</b> voters (' + Math.round(P * 5) + '%)</div><div>🟠 Orange: <b>' + (20 - P) + '</b> voters (' + Math.round((20 - P) * 5) + '%)</div><p class="small" style="max-width:420px">' + esc(C2().linesRules) + '</p><div class="cglive cgbig"></div></div></div><p class="cgbig">📱 Draw your map on your device.</p>';
      this.live(G, el); },
    showBoard: function (it, el, G) { var L = C2().lines[it.i], ex = null;
      (G.ansList || []).forEach(function (v) { if (!ex && v && linesCheck(v.m, L.m).valid && linesCheck(v.m, L.m).pw === L.goal) ex = v.m; });
      var who = ex ? 'A map from the class that meets the goal' : 'One map that meets the goal'; ex = ex || linesSolve(L.m, L.goal);
      el.innerHTML = '<span class="cgdbl">🗺️ ' + esc(L.t) + '</span><div class="cgq">' + esc(L.d) + '</div><div class="row" style="gap:24px;align-items:flex-start"><div><div class="small">' + who + '</div>' + (ex ? linesGrid(L.m, ex, true) : '') + '</div><div class="cgbig" style="flex:1;min-width:260px"><div class="cgstamp ok">🟣 ' + L.goal + ' · 🟠 ' + (4 - L.goal) + '</div><div class="cglive"></div></div></div>'; },
    pad: function (q, el, send, mine) { var m = (mine && mine.m) || '00000000000000000000', pen = 1;
      function draw() { var c = linesCheck(m, q.m);
        el.innerHTML = '<p><b>' + esc(q.t) + ':</b> ' + esc(q.d) + '</p><div class="cgrow" style="margin:0 0 8px"><h4>✏️ Paint with district:</h4><div class="cgseg">' + [1, 2, 3, 4].map(function (d) { return '<button data-pen="' + d + '" style="background:' + DCOL[d - 1] + ';color:#111' + (pen === d ? ';outline:4px solid #fff' : '') + '">' + d + '</button>'; }).join('') + '<button data-pen="0"' + (pen === 0 ? ' class="on"' : '') + '>🧽 Erase</button></div></div>' +
          '<div style="display:flex;justify-content:center">' + linesGrid(q.m, m, false, true) + '</div>' +
          '<div class="cgres" style="font-size:19px">' + (c.valid ? (c.pw === q.goal ? '✅ Legal, and it meets the goal!' : '🟡 Legal map: Purple wins ' + c.pw + '. The goal is ' + q.goal + '.') : '✏️ Keep going: 4 districts × 5 voters, all connected.') + '</div>' +
          '<button class="btn" id="lnclear" style="width:100%">↺ Start over</button>';
        [].forEach.call(el.querySelectorAll('[data-pen]'), function (b) { b.onclick = function () { pen = +b.getAttribute('data-pen'); draw(); }; });
        [].forEach.call(el.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-c'); m = m.slice(0, i) + (m[i] === String(pen) ? '0' : String(pen)) + m.slice(i + 1); draw(); send({ m: m }); }; });
        el.querySelector('#lnclear').onclick = function () { m = '00000000000000000000'; draw(); send({ m: m }); };
      }
      draw(); } };

  // ---------- 📊 POLL LAB ----------
  var MOE = { 50: 14, 400: 5, 1500: 2.5 };
  function pollLab(k, list) { var x = list.filter(function (o) { return String(o[0]) === String(k); })[0]; return x ? x[1] : ''; }
  GAMES.poll = { title: 'Poll Lab', icon: '📊', rounds: 5, secs: 45, group: 'sim',
    blurb: 'Teams design a poll: who to ask, how many, and how to word it. Then the game runs every team’s poll. Whose result lands closest to the truth?',
    how: ['A question needs a poll. On your device, pick how to choose people, how many to ask, and the wording.', 'Your team’s poll uses the choices most of your team made. The game then “runs” it, with real randomness.', 'Bad samples (online, hallway, rally) and loaded wording push the result off. Small samples bounce around more (bigger margin of error).', 'You score for good poll design, and the team whose result lands closest to the true answer gets a 50-point bonus.'],
    deck: function (n) { return shuffle(range(C2().poll.length)).slice(0, n).map(function (i) { return { i: i }; }); },
    ask: function (it) { var p = C2().poll[it.i]; return { text: 'Design a poll: ' + p.t, t: p.t, w: p.w, rally: p.rally[0] }; },
    right: function (it, v) { if (!v) return 0; return (v.me === 'r' ? 0.4 : 0) + (+v.sz === 1500 ? 0.3 : +v.sz === 400 ? 0.2 : 0) + (v.wd === 'n' ? 0.3 : 0); },
    label: function (it, v) { return v && v.me ? pollLab(v.me, C2().pollMethods).replace(/\s*\(.*\)/, '') : ''; },
    score: function (it, G, st) { var p = C2().poll[it.i], res = [], best = 1e9, note = [];
      st.forEach(function (s, t) { if (!s.n) { res.push(null); return; }
        var me = topOr(s, 'me', 'o'), sz = +topOr(s, 'sz', 400), wd = topOr(s, 'wd', 'n');
        var bias = me === 'r' ? 0 : me === 'h' ? p.hall : me === 'y' ? p.rally[1] : (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 6);
        bias += wd === 'u' ? 10 : wd === 'd' ? -10 : 0;
        var val = Math.max(2, Math.min(98, Math.round(p.truth + bias + (Math.random() * 2 - 1) * MOE[sz])));
        res.push({ t: t, val: val, me: me, sz: sz, wd: wd }); best = Math.min(best, Math.abs(val - p.truth)); });
      G.pres = res;
      var pts = st.map(function (s, t) { var r = res[t], p2 = Math.round(100 * s.mult); if (r && Math.abs(r.val - p.truth) === best) { p2 += 50; note.push(teamChip(t) + ' was closest (+50)'); } return p2; });
      return { pts: pts, note: note.join(' · ') }; },
    reveal: function (it) { var p = C2().poll[it.i]; return { ans: 'The true answer: ' + p.truth + '% agree. The best poll: a random sample, 1,500 people, neutral wording.', rule: 'Only a random sample represents everyone. Online, hallway, and rally samples are self-selected or skewed. Bigger samples have a smaller margin of error, and loaded wording pushes answers one way.' }; },
    board: function (it, el) { var p = C2().poll[it.i];
      el.innerHTML = '<span class="cgdbl">📊 Poll Lab</span><div class="cgq">' + esc(p.t) + '</div><div class="fb"><b>Three ways to word it:</b><ol style="margin:6px 0 0">' + p.w.map(function (w) { return '<li class="cgbig" style="font-size:19px">' + esc(w) + '</li>'; }).join('') + '</ol></div><p class="cgbig">📱 Pick how to choose people, how many, and the wording. The rally option means people at ' + esc(p.rally[0]) + '.</p>'; },
    showBoard: function (it, el, G) { var p = C2().poll[it.i], R = (G.pres || []).filter(Boolean);
      var line = '<div class="cgpline"><div class="axis"></div>' + [0, 25, 50, 75, 100].map(function (x) { return '<span class="tick" style="left:' + x + '%">' + x + '%</span>'; }).join('') +
        '<div class="truth" style="left:' + p.truth + '%">⭐<b>' + p.truth + '%</b><small>the truth</small></div>' +
        R.map(function (r, k) { return '<div class="pm' + (r.val > 55 ? ' l' : '') + '" data-to="' + r.val + '" style="left:50%;top:' + (70 + k * 34) + 'px;--c:' + TEAMS[r.t][1] + '"><i></i>' + TEAMS[r.t][2] + ' <b>' + r.val + '%</b> <small>' + esc(pollLab(r.me, C2().pollMethods).split(' (')[0]) + ' · ' + r.sz + ' · ' + esc(pollLab(r.wd, C2().pollWords).replace(/^\S+\s/, '')) + '</small></div>'; }).join('') + '</div>';
      el.innerHTML = '<span class="cgdbl">📊 Poll Lab</span><div class="cgq">' + esc(p.t) + '</div><h3 style="margin:6px 0">🗳️ Each team’s poll result</h3>' + line.replace('class="cgpline"', 'class="cgpline" style="height:' + (90 + R.length * 34) + 'px"');
      setTimeout(function () { [].forEach.call(el.querySelectorAll('.pm'), function (x) { x.style.left = x.getAttribute('data-to') + '%'; }); }, 60); },
    pad: function (q, el, send, mine) { rowsPad(q, el, send, mine, [
        { key: 'me', title: '1️⃣ How will you choose people?', opts: C2().pollMethods.map(function (o) { return [o[0], o[0] === 'y' ? '📣 People at ' + q.rally : o[1]]; }) },
        { key: 'sz', title: '2️⃣ How many people?', opts: C2().pollSizes },
        { key: 'wd', title: '3️⃣ Which wording?', opts: q.w.map(function (w, k) { return [['n', 'u', 'd'][k], '“' + w + '”']; }) }], '<p><b>📊 ' + esc(q.t) + '</b></p>'); } };

  // ---------- 💵 BUDGET BATTLE ----------
  GAMES.budget = { title: 'Budget Battle', icon: '💵', rounds: 8, secs: 30, group: 'sim',
    blurb: 'A program appears. Is it mandatory or discretionary, and how big a slice of the federal budget is it? Watch the budget fill in.',
    how: ['A federal program appears on the board.', 'On your device: is it 📌 mandatory (set by law), 🗳️ discretionary (Congress decides each year), or 💳 interest on the debt? And how big is it: tiny, medium, or huge?', 'Half the points for each part. 💎 Diamond rounds count double.', 'The budget bar fills in as the game goes. Watch for the surprises!'],
    init: function (G) { G.bud = []; },
    deck: function (n) { return shuffle(range(C2().budget.length)).slice(0, n).map(function (i, k) { return { i: i, dbl: k > 0 && Math.random() < 0.25 ? 1 : 0 }; }); },
    ask: function (it) { var b = C2().budget[it.i]; return { text: b[0], dbl: it.dbl }; },
    right: function (it, v) { var b = C2().budget[it.i]; return v ? (v.k === b[1] ? 0.5 : 0) + (v.s === b[3] ? 0.5 : 0) : 0; },
    label: function (it, v) { return v ? [pollLab(v.k, C2().budgetKinds).split(':')[0], pollLab(v.s, C2().budgetSizes).split(':')[0]].filter(Boolean).join(' · ') : ''; },
    score: function (it, G, st) { G.bud = (G.bud || []).filter(function (x) { return x !== it.i; }).concat([it.i]); return std(it, G, st, it.dbl ? 2 : 1); },
    reveal: function (it) { var b = C2().budget[it.i]; return { ans: b[0] + ': ' + pollLab(b[1], C2().budgetKinds).split(':')[0].replace(/^\S+\s/, '') + ', about ' + b[2] + '% of federal spending', rule: b[4], src: 'Shares are rounded, approximate recent figures.' }; },
    bar: function (G) { var B = C2().budget, KC = { m: '#4ab0f5', d: '#f5c537', i: '#ef5b5b' }, items = (G.bud || []).map(function (i) { return B[i]; }), tot = items.reduce(function (a, b) { return a + b[2]; }, 0);
      return '<div class="small" style="margin-top:12px">💵 The federal budget so far (100% = all federal spending) · <span style="color:#4ab0f5">■ mandatory</span> <span style="color:#f5c537">■ discretionary</span> <span style="color:#ef5b5b">■ interest</span></div><div class="cgbud">' +
        items.map(function (b) { return '<div style="width:' + b[2] + '%;background:' + KC[b[1]] + '" title="' + esc(b[0]) + ' ' + b[2] + '%"><span>' + (b[2] >= 5 ? esc(b[0].split(' (')[0]) + ' ' + b[2] + '%' : '') + '</span></div>'; }).join('') + '<div style="flex:1;background:transparent"><span class="mute">' + (tot < 99 ? 'everything else ' + Math.round(100 - tot) + '%' : '') + '</span></div></div>'; },
    board: function (it, el, G) { var q = this.ask(it);
      el.innerHTML = (q.dbl ? '<span class="cgdbl">💎 Diamond round: double points</span>' : '') + '<div class="cgq" style="font-size:40px;text-align:center;margin:30px 0">💵 ' + esc(q.text) + '</div><p class="cgbig" style="text-align:center">📱 Mandatory, discretionary, or interest? Tiny, medium, or huge?</p>' + this.bar(G); },
    showBoard: function (it, el, G) { var b = C2().budget[it.i]; var bb = el.querySelector('.cgbud'); if (bb) bb.parentNode.removeChild(bb.previousSibling), bb.outerHTML = this.bar(G);
      el.querySelector('.cgq').insertAdjacentHTML('afterend', '<div style="text-align:center"><div class="cgstamp ok">' + b[2] + '%</div></div>'); },
    pad: function (q, el, send, mine) { rowsPad(q, el, send, mine, [{ key: 'k', title: '1️⃣ What kind of spending?', opts: C2().budgetKinds }, { key: 's', title: '2️⃣ How big a slice?', opts: C2().budgetSizes, seg: true }], (q.dbl ? '<span class="cgdbl">💎 Double points</span>' : '') + '<p style="font-size:22px"><b>💵 ' + esc(q.text) + '</b></p>'); } };

  // ---------- 🔺 IRON TRIANGLE ----------
  var TRI = [['g', '👥 Interest group'], ['c', '🏛️ Congressional committee'], ['a', '🏢 Federal agency']];
  function triSvg(T, show) { var lab = function (k) { return show ? esc(T[k]) : '❓'; };
    return '<svg viewBox="0 0 700 380" class="cgtri' + (show ? ' show' : '') + '"><polygon pathLength="1" points="350,40 70,330 630,330" fill="#ffffff08" stroke="#a685f2" stroke-width="4"/>' +
      (show ? '<text x="185" y="175" fill="#cdb9ff" font-size="15" text-anchor="middle" transform="rotate(-46 185 175)">election support →</text><text x="515" y="175" fill="#cdb9ff" font-size="15" text-anchor="middle" transform="rotate(46 515 175)">money + friendly oversight →</text><text x="350" y="318" fill="#cdb9ff" font-size="15" text-anchor="middle">← rules that help the group</text>' : '') +
      '<foreignObject x="225" y="0" width="250" height="80"><div class="tlab">👥 ' + lab('g') + '</div></foreignObject><foreignObject x="0" y="300" width="250" height="80"><div class="tlab">🏛️ ' + lab('c') + '</div></foreignObject><foreignObject x="450" y="300" width="250" height="80"><div class="tlab">🏢 ' + lab('a') + '</div></foreignObject>' +
      '<text x="350" y="230" fill="#fff" font-size="22" font-weight="800" text-anchor="middle">' + esc(T.i) + '</text></svg>'; }
  GAMES.triangle = { title: 'Iron Triangle', icon: '🔺', rounds: 6, secs: 45, group: 'warm',
    blurb: 'A policy issue appears. Build its iron triangle: the interest group, the committee, and the agency. Then bet on your team.',
    how: ['The board shows a policy issue, like farm subsidies.', 'On your device, pick the three corners of its iron triangle: 👥 the interest group, 🏛️ the congressional committee, and 🏢 the federal agency.', 'Your team also bets 10, 25, or 50. If at least half your team builds the triangle right, you win the bet; if not, you lose it.', 'Points for every corner you get right.'],
    deck: function (n) { var T = C2().triangle; return shuffle(range(T.length)).slice(0, n).map(function (i) { var o = {}; TRI.forEach(function (x) { o[x[0]] = shuffle([i].concat(shuffle(range(T.length).filter(function (j) { return j !== i; })).slice(0, 3))); }); return { i: i, o: o }; }); },
    ask: function (it) { var T = C2().triangle; return { text: T[it.i].i, opts: TRI.map(function (x) { return it.o[x[0]].map(function (j) { return T[j][x[0]]; }); }) }; },
    right: function (it, v) { if (!v) return 0; var n = 0; TRI.forEach(function (x) { if (v[x[0]] === it.o[x[0]].indexOf(it.i)) n++; }); return n / 3; },
    label: function (it, v) { if (!v) return ''; var T = C2().triangle, out = []; TRI.forEach(function (x) { if (v[x[0]] != null && v[x[0]] !== it.o[x[0]].indexOf(it.i)) out.push(T[it.o[x[0]][v[x[0]]]][x[0]]); }); return out.length ? 'wrong corner: ' + out[0] : 'all three right'; },
    score: function (it, G, st) { var note = [];
      var pts = st.map(function (s, t) { var p = Math.round(100 * s.mult); if (!s.n) return p; var bet = +topOr(s, 'b', 25), win = s.mult >= 0.5; note.push(teamChip(t) + ' bet ' + bet + (win ? ': won!' : ': lost')); return p + (win ? bet : -bet); });
      return { pts: pts, note: note.join(' · ') }; },
    reveal: function (it) { var T = C2().triangle[it.i]; return { ans: T.g + ' · ' + T.c + ' · ' + T.a, rule: C2().triangleWhy }; },
    board: function (it, el) { var T = C2().triangle[it.i]; el.innerHTML = '<span class="cgdbl">🔺 Build the iron triangle</span><div class="cgsvg">' + triSvg(T, false) + '</div><p class="cgbig">📱 Pick the interest group, the committee, and the agency. Then bet.</p>'; },
    showBoard: function (it, el) { var T = C2().triangle[it.i]; var s = el.querySelector('.cgsvg'); if (s) s.innerHTML = triSvg(T, true); },
    pad: function (q, el, send, mine) { rowsPad(q, el, send, mine, TRI.map(function (x, k) { return { key: x[0], title: x[1], opts: q.opts[k].map(function (o, j) { return [j, esc(o)]; }) }; }).concat([{ key: 'b', title: '💰 Your team’s bet', def: 25, seg: true, opts: [[10, '10'], [25, '25'], [50, '50']] }]), '<p><b>🔺 ' + esc(q.text) + '</b></p>'); } };

  // ---------- ⚖️ FEDERALISM SLIDER ----------
  GAMES.fed = { title: 'Federalism Slider', icon: '🎚️', rounds: 10, secs: 25, group: 'warm',
    blurb: 'Who holds the power: national, state, both, or neither? Plus grants, mandates, and the clauses behind them. The class’s votes slide live.',
    how: ['A power or a situation appears on the board.', 'Slide it where it belongs: 🇺🇸 national, 🤝 both, 🏠 state, or 🚫 neither. Some rounds ask about grants and mandates, or which part of the Constitution is involved.', 'Watch the board: the class’s answers pile up live as you vote.', 'Teams score for every right answer.'],
    deck: function (n) { return shuffle(range(C2().fed.length)).slice(0, n).map(function (i) { return { i: i }; }); },
    ask: function (it) { var f = C2().fed[it.i]; return { text: f[0], kind: f[1], q: C2().fedQ[f[1]], ch: C2().fedOpts[f[1]] }; },
    right: function (it, v) { return v && v.a === C2().fed[it.i][2] ? 1 : 0; },
    label: function (it, v) { return v && v.a ? pollLab(v.a, C2().fedOpts[C2().fed[it.i][1]]) : ''; },
    score: function (it, G, st) { return std(it, G, st); },
    reveal: function (it) { var f = C2().fed[it.i]; return { ans: pollLab(f[2], C2().fedOpts[f[1]]), rule: f[3] }; },
    live: function (G, el) { var it = G.deck[G.i], f = C2().fed[it.i], cnt = {}; Object.keys(G.ans).forEach(function (id) { var v = G.ans[id]; if (v && v.a) cnt[v.a] = (cnt[v.a] || 0) + 1; });
      [].forEach.call(el.querySelectorAll('.cgstop'), function (s) { var k = s.getAttribute('data-k'), n = cnt[k] || 0; s.querySelector('.pile').innerHTML = n ? '<b>' + n + '</b>' + '<span>' + new Array(Math.min(n, 20) + 1).join('•') + '</span>' : ''; }); },
    board: function (it, el, G) { var q = this.ask(it);
      el.innerHTML = '<span class="cgdbl">🎚️ ' + esc(q.q) + '</span><div class="cgq" style="font-size:32px">' + esc(q.text) + '</div><div class="cgslide ' + q.kind + '">' + q.ch.map(function (o) { return '<div class="cgstop" data-k="' + o[0] + '"><div class="pile"></div><div class="lab">' + esc(o[1]) + '</div></div>'; }).join('') + '</div><p class="cgbig">📱 Slide it where it belongs on your device.</p>';
      this.live(G, el); },
    showBoard: function (it, el, G) { var f = C2().fed[it.i]; [].forEach.call(el.querySelectorAll('.cgstop'), function (s) { s.classList.add(s.getAttribute('data-k') === f[2] ? 'ok' : 'dim'); }); this.live(G, el); },
    pad: function (q, el, send, mine) { var a = mine && mine.a;
      function draw() { el.innerHTML = '<p class="small"><b>' + esc(q.q) + '</b></p><p style="font-size:21px"><b>' + esc(q.text) + '</b></p><div class="cgslidepad">' + q.ch.map(function (o) { return '<button data-a="' + o[0] + '"' + (a === o[0] ? ' class="on"' : '') + '>' + esc(o[1]) + '</button>'; }).join('') + '</div>';
        [].forEach.call(el.querySelectorAll('[data-a]'), function (x) { x.onclick = function () { a = x.getAttribute('data-a'); draw(); send({ a: a }); }; }); }
      draw(); } };

  // ---------- 🧱 RIGHTS MAP ----------
  GAMES.rights = { title: 'Rights Map', icon: '🧱', rounds: 10, secs: 35, group: 'big',
    blurb: 'Claim squares on the Bill of Rights board by answering civil liberties questions. Steal another team’s square, if you dare. Learn which rights apply to the states.',
    how: ['The board is the Bill of Rights: 14 protections. Each round offers 3 of them.', 'Answer the civil liberties question, and vote on which offered square your team wants.', 'At least half your team right claims an empty square. Stealing another team’s square takes 75% right. If two teams go for the same square, the higher score takes it.', 'Each claimed square shows whether that right applies to the states (selective incorporation). Squares are worth 50 each.'],
    init: function (G) { G.own = {}; },
    deck: function (n) { var q = courseQ([3], n); return q.map(function (x) { x.sq = shuffle(range(C2().rights.length)).slice(0, 3).sort(function (a, b) { return a - b; }); return x; }); },
    ask: function (it) { var q = cq(it); return { text: q.text, ch: q.ch, sq: it.sq }; },
    pubx: function (q, G) { q.own = G.own || {}; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? strip(cq(it).ch[v.a]) : ''; },
    score: function (it, G, st) { var R = C2().rights, want = {}, note = []; G.own = G.own || {};
      st.forEach(function (s, t) { if (!s.n) return; var k = +topOr(s, 'sq', 0), sq = it.sq[k] != null ? it.sq[k] : it.sq[0], cur = G.own[sq];
        if (cur === t) { note.push(teamChip(t) + ' already owns ' + R[sq][0]); return; }
        var need = cur != null ? 0.75 : 0.5; if (s.mult >= need - 1e-9) (want[sq] = want[sq] || []).push([t, s.mult]); else note.push(teamChip(t) + ' missed ' + R[sq][0] + (cur != null ? ' (a steal needs 75%)' : '')); });
      var pts = st.map(function (s) { return Math.round(100 * s.mult); });
      Object.keys(want).forEach(function (sq) { var a = want[sq].sort(function (x, y) { return y[1] - x[1]; }); if (a[1] && a[1][1] === a[0][1]) { note.push('🤝 ' + R[sq][0] + ': a tie, nobody claims it'); return; }
        var t = a[0][0], prev = G.own[sq]; G.own[sq] = t; pts[t] += 50; if (prev != null) pts[prev] -= 50; note.push(teamChip(t) + (prev != null ? ' STOLE ' : ' claimed ') + R[sq][0] + (prev != null ? ' from ' + teamChip(prev) : '')); });
      G.lastSq = Object.keys(want).map(Number);
      return { pts: pts, note: note.join(' · ') }; },
    reveal: function (it) { var q = cq(it); return { ans: strip(q.ch[q.right]), rule: q.why, src: q.topic ? 'Topic ' + q.topic : '' }; },
    map: function (G, offer, show) { var R = C2().rights, own = G.own || {};
      return '<div class="cgrmap">' + R.map(function (r, k) { var t = own[k], on = offer && offer.indexOf(k) >= 0;
        return '<div class="' + (on ? 'offer ' : '') + (t != null ? 'owned' : '') + (show && t != null && (G.lastSq || []).indexOf(k) >= 0 ? ' new' : '') + '" style="' + (t != null ? '--c:' + TEAMS[t][1] : '') + '"><div class="am">' + ord(r[1]) + '</div><b>' + esc(r[0]) + '</b>' + (t != null ? '<div class="who">' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</div><div class="fact">' + (r[2] ? '✅ Applies to the states' : '🚫 NOT applied to the states') + '</div>' + (show && (G.lastSq || []).indexOf(k) >= 0 ? '<div class="fact small">' + esc(r[3]) + '</div>' : '') : '') + '</div>'; }).join('') + '</div>'; },
    board: function (it, el, G) { var q = this.ask(it); mcBoard(q, el, '<span class="cgdbl">🧱 Up for grabs: ' + it.sq.map(function (k) { return esc(C2().rights[k][0]); }).join(' · ') + '</span>'); el.insertAdjacentHTML('beforeend', this.map(G, it.sq)); },
    showBoard: function (it, el, G) { mcShow(el, it.o.indexOf(0)); var m = el.querySelector('.cgrmap'); if (m) m.outerHTML = this.map(G, it.sq, true); if (G.i + 1 >= G.deck.length) el.insertAdjacentHTML('beforeend', '<div class="fb" style="margin-top:8px">' + esc(C2().rightsWhy) + '</div>'); },
    pad: function (q, el, send, mine) { var R = C2().rights, own = q.own || {};
      mcPad(q, el, send, mine, [{ key: 'sq', title: '🧱 Which square should your team claim?', def: 0, opts: q.sq.map(function (k, j) { var t = own[k]; return [j, esc(R[k][0]) + (t != null ? ' (' + TEAMS[t][2] + ' owns it: steal needs 75%)' : '')]; }) }]); } };

  // ---------- 💎 AMENDMENT AUCTION ----------
  var AUCSETS = ['q1', 'q2', 'qd', 'qa', 'qr'];
  GAMES.auction = { title: 'Amendment Auction', icon: '💎', rounds: 8, secs: 40, group: 'big',
    blurb: 'A card goes up for auction: a case, a document, an amendment, or an article. Bid on it, then prove you know it. Big bids, big risks.',
    how: ['Each round, one card goes up for auction: a required case, a founding document, an amendment, or an article of the Constitution.', 'Everyone answers the question about the card AND votes on a bid: 0, 25, 50, or 100. Your team’s bid is the one most of your team picked.', 'The team with the highest bid wins the card. If at least half that team is right, it earns DOUBLE its bid. If not, it loses the bid. Tied top bids cancel out.', 'Every team also earns points for right answers, so even a 0 bid can pay.'],
    deck: function (n) { var all = [], seen = {}; AUCSETS.forEach(function (k) { (GV.ra[k] || []).forEach(function (x, j) { if (x.c && x.c.length === 4) all.push({ s: k, k: j, ref: x.ref }); }); });
      return shuffle(all).filter(function (x) { if (seen[x.ref]) return false; seen[x.ref] = 1; return true; }).slice(0, n).map(function (x) { return { s: x.s, k: x.k, o: shuffle([0, 1, 2, 3]) }; }); },
    item: function (it) { return GV.ra[it.s][it.k]; },
    ask: function (it) { var x = this.item(it); return { text: x.q, ch: it.o.map(function (k) { return x.c[k]; }), card: strip((GV.refName ? GV.refName(x.ref) : x.ref) || x.ref), kind: { q1: '⚖️ Case', q2: '⚖️ Case', qd: '📜 Document', qa: '📃 Amendment', qr: '🏛️ Article' }[it.s] }; },
    right: function (it, v) { return v && v.a === it.o.indexOf(0) ? 1 : 0; },
    label: function (it, v) { return v && v.a != null ? strip(this.ask(it).ch[v.a]) : ''; },
    score: function (it, G, st) { var bids = st.map(function (s) { return s.n ? +topOr(s, 'b', 0) : 0; }), max = Math.max.apply(null, bids), win = -1, note = [];
      if (max > 0) { var tops = bids.map(function (b, t) { return b === max ? t : -1; }).filter(function (t) { return t >= 0; }); if (tops.length === 1) win = tops[0]; else note.push('🤝 Tied top bids of ' + max + ': no sale'); }
      var pts = st.map(function (s, t) { var p = Math.round(50 * s.mult); if (t === win) { var ok = s.mult >= 0.5; p += ok ? 2 * max : -max; note.unshift('🔨 SOLD to ' + teamChip(t) + ' for ' + max + ': ' + (ok ? 'they knew it, +' + 2 * max + '!' : 'not enough right, −' + max)); } return p; });
      G.sold = win >= 0 ? [win, max] : null;
      return { pts: pts, note: note.join(' · ') || 'No bids this round.' }; },
    reveal: function (it) { var x = this.item(it); return { ans: strip(x.c[0]), rule: strip(x.w && x.w[0]) }; },
    board: function (it, el) { var q = this.ask(it);
      mcBoard(q, el, '<div class="cgcardup"><div class="k">' + q.kind + '</div><div class="n">' + esc(q.card) + '</div><div class="g">🔨 Going once… going twice…</div></div>'); el.querySelector('p.cgbig').textContent = '📱 Answer AND bid: 0, 25, 50, or 100.'; },
    showBoard: function (it, el, G) { mcShow(el, it.o.indexOf(0)); var g = el.querySelector('.cgcardup .g'); if (g) g.className = 'g sold', g.innerHTML = G.sold ? '🔨 SOLD to ' + teamChip(G.sold[0]) + ' for ' + G.sold[1] + '!' : '🔨 No sale this round'; },
    pad: function (q, el, send, mine) { q.pre = '<div class="cgcardup small"><div class="k">' + q.kind + '</div><div class="n" style="font-size:22px">' + esc(q.card) + '</div></div>'; mcPad(q, el, send, mine, [{ key: 'b', title: '🔨 Your bid', def: 0, opts: [[0, '0'], [25, '25'], [50, '50'], [100, '100']] }]); } };

  // 🎯 Confidence: after every third round, students may say how sure they are before the answer shows. Optional, no points, anonymous.
  function cfRound(G) { return !!G.conf && (G.i + 1) % 3 === 0; }
  var CONF = [[1, '💪 I’m sure'], [2, '🤔 I think I’m right'], [3, '🎲 I’m guessing']];
  function teamMult(s, elig) { s.elig = elig; s.need = Math.ceil(elig / 2); s.den = Math.max(s.n, s.need); s.mult = s.den ? s.sum / s.den : 0; s.enough = s.n > 0 && s.n >= s.need; return s; }
  var GROUPS = [['warm', '⚡ Quick warm-ups (5 to 10 minutes)', ['vault', 'tug', 'flaw', 'fed', 'triangle']], ['big', '🎲 Strategy games', ['court', 'branch', 'bill', 'race', 'rights', 'auction']], ['sim', '🧪 Hands-on simulations', ['lines', 'poll', 'budget']], ['skill', '📝 Exam skills', ['chart', 'relay']]];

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
    function key(role) { return 'aslcool-apgov-snd' + (role === 'p' ? '-p' : ''); }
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
    if (b.querySelector('.cgch') && it.o && !it.o.g) { var rp = G.gid === 'flaw' ? it.o.indexOf(it.i) : it.o.indexOf(0); mcShow(b, rp); }
    [].forEach.call(b.querySelectorAll('.cgrmap,.cgbud,.cglive'), function (x) { x.remove(); });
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
      box.innerHTML = '<div class="card cgset" style="margin-top:14px;background:var(--card2)"><h3>' + g.icon + ' ' + esc(g.title) + '</h3><ol>' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' + (g.more || '') +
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
        stage.innerHTML = '<div style="text-align:center"><div class="cgq">🏆 Final scores</div>' + FX.podium(G, G.gid === 'race' ? ' EV' : '') + '</div>' +
          (G.gid === 'race' ? GAMES.race.map(G) : G.gid === 'bill' ? GAMES.bill.track(G) : '');
        if (!G.cheered && G.view !== 'stats') { G.cheered = 1; save(G); FX.snd('fanfare'); setTimeout(function () { FX.confetti(); }, 1300); }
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
    main.innerHTML = '<div class="cgp"><div class="cgban" id="cgban" style="background:var(--card2);color:var(--ink)">⏳ Joining…</div><div class="card" id="cgbody"><p>Connecting…</p></div><p class="small" style="text-align:center">Game ' + esc(code) + ' · <span id="cgnet">…</span> · ' + FX.btn('p') + '</p></div>'; FX.wire(main);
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
        g.pad(s.q, body.querySelector('#cgpad'), function (v) { FX.snd('pop', 'p'); P.conn.send({ a: 'ans', r: s.r, v: v }); var x = body.querySelector('#cgsent'); if (x) x.textContent = 'Sending…'; }, mine, t);
        if (s.cf) { var lb = document.createElement('div'); lb.className = 'row'; lb.style.marginTop = '12px'; lb.innerHTML = '<button class="btn primary" id="cglock">🔒 Lock in my answer</button><span class="small grow">Then you can say how sure you are (optional).</span>'; body.appendChild(lb);
          body.querySelector('#cglock').onclick = function () { if (P.mine === undefined) { var x = body.querySelector('#cgsent'); if (x) x.textContent = 'Pick an answer first.'; return; }
            var v = P.mine && P.mine._lk ? P.mine._v : P.mine; P.mine = { _v: v, _cf: 0, _lk: 1 }; P.conn.send({ a: 'ans', r: s.r, v: P.mine }); lockedView(s); }; } } }
      else if (s.ph === 'show' && s.res) { var ok = s.res.ok ? s.res.ok[P.me] : undefined;
        body.innerHTML = '<div class="cgres ' + (ok >= 1 ? 'yay' : ok === undefined ? '' : 'nah') + '">' + (ok === undefined ? '⏰ You didn’t answer this one.' : ok >= 1 ? '✅ You got it!' : ok > 0 ? '🟡 ' + Math.round(ok * 100) + '% right' : '❌ Not this time') + '</div><div class="fb ' + (ok >= 1 ? 'ok' : 'no') + '"><b>' + esc(s.res.ans) + '</b>' + (s.res.rule ? '<div>' + esc(s.res.rule) + '</div>' : '') + ref(s.res.src) + '</div>' +
          (s.g === 'vault' && s.q ? (function () { var m = /(\d+)/.exec(s.res.ans); return m ? '<img src="img/num/' + m[1] + '.jpg" alt="" style="width:100%;max-width:320px;display:block;margin:10px auto;border-radius:12px" onerror="this.remove()">' : ''; })() : '') +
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
  var SOLOK = 'aslcool-apgov-solo', SOLO_SKIP = { relay: 1 };      // relay splits one essay across a team: it needs classmates
  var SOLO_NOTE = { tug: 'You pull for the Federalists every round.', branch: 'You play a different branch each round. Answer from your seat: step in, hope another branch does, or admit it was you. Rounds where you have the check count double.', court: 'Your vote is the whole Court.', race: 'You run the campaign alone: can you reach 270?', poll: 'Your poll runs against the truth: get within a few points.', rights: 'Claim as many squares as you can.', auction: 'Bid on every card: a right answer pays double your bid, a wrong one loses it.', triangle: 'Bet on yourself: all three corners right wins the bet.' };
  function soloBest() { try { return JSON.parse(localStorage.getItem(SOLOK) || '{}'); } catch (e) { return {}; } }
  function soloIds() { var out = []; GROUPS.forEach(function (gr) { gr[2].forEach(function (id) { if (!SOLO_SKIP[id]) out.push(id); }); }); return out; }
  function solo(main, gid) {
    css(); stopHost(); stopPlayer(); wide(main, true);
    gid = gid || (/^#solo\/(\w+)/.exec(location.hash) || [])[1];
    var best = soloBest();
    if (!gid || !GAMES[gid] || SOLO_SKIP[gid]) {
      main.innerHTML = '<div class="crumbs"><a class="back" href="#">← Home</a></div><div class="card"><h2>🎮 Play solo</h2><p>The class games, just for you. No timer and no code: take your time, read every explanation, and try to beat your best score.</p>' +
        GROUPS.map(function (gr) { var ids = gr[2].filter(function (id) { return !SOLO_SKIP[id]; }); if (!ids.length) return ''; return '<h3 style="margin:14px 0 8px">' + gr[1].replace(/\s*\(.*\)/, '') + '</h3><div class="cgcards">' + ids.map(function (id) { var g = GAMES[id], b = best[id]; return '<a class="cgcard" href="#solo/' + id + '"><b>' + g.icon + ' ' + esc(g.title) + '</b>' + esc(g.blurb) + (b ? '<div class="small" style="margin-top:6px">⭐ Your best: ' + b.s + ' (' + b.p + '% right)</div>' : '') + '</a>'; }).join('') + '</div>'; }).join('') + '</div>';
      return;
    }
    var g = GAMES[gid], ro = g.roundsOpts || [5, g.rounds, 10].filter(function (v, k, a) { return a.indexOf(v) === k; }).sort(function (x, y) { return x - y; });
    var intro = function () {
      main.innerHTML = '<div class="crumbs"><a class="back" href="#solo">← Solo games</a></div><div class="card cgp" style="max-width:820px;margin:0 auto"><h2>' + g.icon + ' ' + esc(g.title) + ' <span class="small">solo</span></h2><p>' + esc(g.blurb) + '</p>' +
        (SOLO_NOTE[gid] ? '<div class="fb">🎮 <b>Solo:</b> ' + esc(SOLO_NOTE[gid]) + '</div>' : '') + '<h3>How to play</h3><ol>' + g.how.map(function (x) { return '<li>' + esc(x.replace(/ on your device/gi, '').replace(/your team’s|your team's/gi, 'your').replace(/your team/gi, 'you')) + '</li>'; }).join('') + '</ol>' + (g.more || '') +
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
      main.innerHTML = '<div class="crumbs"><a class="back" href="#solo">← Solo games</a></div><div class="cgsolo"><div class="cgban" style="background:var(--purple);color:#111"><span>' + g.icon + '</span><span class="grow">' + esc(g.title) + ' · round ' + (G.i + 1) + ' of ' + G.deck.length + '</span><span>⭐ <b id="sosc">' + G.score[0] + '</b></span>' + FX.btn() + '</div>' + inner + '</div>'; FX.wire(main);
    }
    function tidy(b) {
      [].forEach.call(b.querySelectorAll('p.cgbig'), function (x) { if (/📱/.test(x.textContent)) x.remove(); });
      [].forEach.call(b.querySelectorAll('.cglive'), function (x) { x.remove(); });
    }
    function ask() {
      G.phase = 'ask'; G.ans = {}; cur = undefined;
      var it = G.deck[G.i], q = g.ask(it);
      if (gid === 'branch') q.roles = G.score.map(function (s, t) { return roleOf(t, G.i); });
      if (g.pubx) g.pubx(q, G);
      frame('<div class="cgsolob"><div class="card stage" id="sob"></div><div class="card" id="sop"><div id="cgpad"></div><button class="btn primary" id="sochk" style="width:100%;font-size:20px;margin-top:12px" disabled>✔ Check my answer</button></div></div>');
      var b = main.querySelector('#sob'); g.board(it, b, G); tidy(b);
      var chk = main.querySelector('#sochk');
      g.pad(q, main.querySelector('#cgpad'), function (v) { cur = v; chk.disabled = false; }, undefined, 0, G);
      if (b.querySelector('.cgq') && b.querySelector('.cgch')) main.querySelector('.cgsolob').classList.add('hasq');      // solo: question on the board, choices only on the pad (no doubles)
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
      main.innerHTML = '<div class="crumbs"><a class="back" href="#solo">← Solo games</a></div><div class="card cgp" style="max-width:720px;margin:0 auto;text-align:center"><div style="font-size:60px">' + (pct >= 80 ? '🏆' : pct >= 60 ? '🎉' : '💪') + '</div><h2>' + g.icon + ' ' + esc(g.title) + ': done!</h2>' +
        '<div class="cgres">⭐ ' + G.score[0] + ' points</div><p style="font-size:20px">You got <b>' + pct + '%</b> right.' + (isBest ? (old ? ' 🎊 A new best score!' : '') : ' Your best is ' + old.s + '.') + '</p>' +
        '<p>' + (pct >= 80 ? 'Excellent work. Try a harder game next!' : pct >= 60 ? 'Good work. Play again to lock it in.' : 'Every round teaches something. Play again and read each explanation.') + '</p>' +
        '<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn primary" id="soagain">🔁 Play again</button><a class="btn" href="#solo">🎮 Another solo game</a><a class="btn" href="#">🏠 Home</a></div></div>';
      main.querySelector('#soagain').onclick = intro;
      if (pct >= 60) { FX.confetti(); FX.snd('fanfare'); }
    }
    intro();
  }
  window.addEventListener('hashchange', function () { var h = location.hash; if (!/^#class/.test(h)) stopHost(); if (!/^#join/.test(h)) stopPlayer(); if (!/^#(class|join|solo)/.test(h)) { var m = document.getElementById('app'); if (m) m.style.maxWidth = ''; } });
  window.GOVGAMES = { host: host, join: join, solo: solo, soloIds: soloIds, games: GAMES, _stats: statsHtml, _mult: teamMult, _chart: chartSvg, _tug: tugItems, _top: top };
})();

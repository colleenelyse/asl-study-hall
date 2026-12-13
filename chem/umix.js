/* asl.cool/chem mistake replays (2026-12-12, Colleen: "Do the same for the other study sites"; same idea as Algebra 2 and Geometry).
   When a step's own check spots a multiply-instead-of-divide or an upside-down ratio, show the student's setup next to the right one
   with the UNITS doing the talking: in the right setup the given unit crosses out; in theirs it can't. The final number is never shown,
   so "Try again" still works.
   C.umix({ n: 12, u: 'g', top: [18.02, 'g'], bot: [1, 'mol'], want: 'mol', flip: true })
     n, u     the given amount and unit
     top/bot  the factor the STUDENT used (number, unit) on top and bottom
     flip     true: the right setup is the same factor upside down          want: the unit the question asks for */
(function () {
  var C = window.Chem; if (!C) return;
  var css = '.umx{margin:10px 0 4px;border:1px solid rgba(255,123,143,.45);background:rgba(255,123,143,.07);border-radius:14px;padding:10px 12px}' +
    '.umx h4{margin:0 0 6px;font-size:16px}.umx-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:8px 10px;border-radius:10px;margin-top:6px;background:rgba(0,0,0,.18);border-left:5px solid #ff7b8f;opacity:0;animation:umxin .5s ease-out forwards}' +
    '.umx-row.ok{border-left-color:#6fdc8c}.umx-tag{flex-basis:100%;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;opacity:.8}' +
    '.umx-f{display:inline-flex;flex-direction:column;align-items:center;font-weight:700;line-height:1.25}.umx-f i{font-style:normal;border-top:2px solid currentColor;padding-top:1px}' +
    '.umx-u{color:#ffe49a;font-weight:800}.umx-x{position:relative}.umx-x::after{content:"";position:absolute;left:-2px;right:-2px;top:50%;border-top:3px solid #6fdc8c;transform:rotate(-12deg) scaleX(0);transform-origin:left;animation:umxcut .5s ease-out forwards;animation-delay:inherit}' +
    '.umx-res{margin-left:auto;font-weight:800}.umx-row.no .umx-res{color:#ff7b8f}.umx-row.ok .umx-res{color:#6fdc8c}' +
    '@keyframes umxin{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}@keyframes umxcut{to{transform:rotate(-12deg) scaleX(1)}}' +
    '@media (prefers-reduced-motion:reduce){.umx-row{animation:none;opacity:1}.umx-x::after{animation:none;transform:rotate(-12deg)}}';
  function addCss() { if (document.getElementById('umxcss')) return; var s = document.createElement('style'); s.id = 'umxcss'; s.textContent = css; document.head.appendChild(s); }
  function nf(x) { var r = Math.round(x * 1000) / 1000; return String(r); }
  function u(t, cut, delay) { return '<span class="umx-u' + (cut ? ' umx-x' : '') + '"' + (cut ? ' style="animation-delay:' + delay + 's"' : '') + '>' + t + '</span>'; }
  function row(o, top, bot, ok, delay) {
    var cancels = bot[1] === o.u, left = cancels ? top[1] : o.u + ' · ' + top[1] + ' / ' + bot[1];
    var res = cancels ? (top[1] === o.want ? '✓ ' + o.want + ' left: what you want' : 'left: ' + top[1]) : '✗ left with ' + left + ', not ' + o.want;
    return '<div class="umx-row ' + (ok ? 'ok' : 'no') + '" style="animation-delay:' + delay + 's"><span class="umx-tag">' + (ok ? '✓ The right setup' : '✗ Your setup') + '</span>' +
      '<b>' + nf(o.n) + ' ' + u(o.u, cancels, delay + 0.6) + '</b> × <span class="umx-f"><span>' + nf(top[0]) + ' ' + u(top[1]) + '</span><i>' + nf(bot[0]) + ' ' + u(bot[1], cancels, delay + 0.6) + '</i></span>' +
      '<span class="umx-res">' + res + '</span></div>';
  }
  C.umix = function (o) {
    if (!document || !o) return ''; addCss();
    var rt = o.flip ? o.bot : o.rtop, rb = o.flip ? o.top : o.rbot;
    return '<div class="umx" role="region" aria-label="Your setup next to the right setup"><h4>🧪 Watch the Units</h4>' + row(o, o.top, o.bot, false, 0.2) + row(o, rt, rb, true, 1.3) +
      '<div style="font-size:14px;opacity:.85;margin-top:6px">Set up the fraction so the unit you HAVE is on the bottom and crosses out. Now work it out and try again.</div></div>';
  };
})();

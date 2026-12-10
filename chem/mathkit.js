/* asl.cool/chem: Chemistry Math Toolkit (2026-12-10). Six short drills on the same step engine as every activity
   (so they get hints, Show me how, Test Day and My Missed Questions for free):
   scientific notation (+ typing it into a calculator), significant figures, rearranging formulas, dimensional analysis
   (unit-canceling chains), °C ↔ K, and reading graphs. C.MATHFOR maps chemistry activities to the drills their
   number steps use; a wrong number there shows a "🧮 Math help" link (core.js). */
(function () {
  'use strict';
  var C = window.Chem;
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }
  function sci(m, e) { return m + ' × 10' + sup(e); }
  function commas(s) { var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }
  function key(k) { return '<span class="mk-key">' + k + '</span>'; }
  function frac(t, b) { return '<span class="mk-frac"><span>' + t + '</span><span>' + b + '</span></span>'; }
  function round(x, d) { var f = Math.pow(10, d); return Math.round(x * f) / f; }
  /* shared look (injected once, so the drills look right inside Test Day and My Missed Questions too) */
  if (!document.getElementById('mkCss')) {
    var st = document.createElement('style'); st.id = 'mkCss';
    st.textContent = '.mk-key{display:inline-block;min-width:30px;padding:3px 8px;margin:0 2px;border-radius:7px;background:#2a2f57;border:1px solid #5b628f;box-shadow:0 2px 0 #14162b;font-weight:800;font-family:system-ui,sans-serif;text-align:center}' +
      '.mk-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 4px;line-height:1.15}.mk-frac span:first-child{border-bottom:2px solid currentColor;padding:0 4px}.mk-frac span:last-child{padding:0 4px}' +
      '.mk-chain{display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:20px;justify-content:center;margin:8px 0}.mk-chain s{text-decoration-color:#f2668b;text-decoration-thickness:3px}' +
      '.mk-dig{display:inline-flex;gap:3px;flex-wrap:wrap;justify-content:center;margin:6px 0}.mk-dig b{min-width:24px;padding:4px 3px;border-radius:7px;text-align:center;font-size:22px}.mk-dig b.y{background:#14532d;color:#86efac}.mk-dig b.n{background:#2a2f57;color:#7c83ad}.mk-dig b.pt{min-width:8px;padding:4px 0;background:none;color:#eef0fa}' +
      '.mk-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-top:12px}.mk-tile{display:flex;gap:12px;align-items:flex-start;background:var(--card2);border:1px solid var(--line);border-radius:14px;padding:12px 14px;text-decoration:none;color:inherit}.mk-tile:hover{filter:brightness(1.15)}.mk-tile .i{font-size:30px}.mk-tile b{display:block;font-size:17px}.mk-tile small{display:block;color:var(--mute,#a4aaca);margin-top:3px;font-size:13.5px}' +
      '.mathhelp{display:block;margin-top:6px;font-size:14px}';
    document.head.appendChild(st);
  }
  function modes(id, list, keyName, get, set) {
    return '<div class="chips" id="' + id + '">' + list.map(function (m) { return '<button class="chipbtn' + (m[0] === get() ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>';
  }
  function mountModes(stage, id, keyName, set, act) {
    var b = stage.querySelector('#' + id); if (!b) return;
    b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { set(x.dataset.v); try { localStorage.setItem(keyName, x.dataset.v); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); act.rerun(); }; });
  }
  function getMode(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  var BACK = ['#/math', '← Math Toolkit'];

  /* ======================= 1. scientific notation ======================= */
  /* the decimal point hopping: boxes for the digits, numbered arcs for every hop */
  function hopPic(chars, from, to) {
    var w = 26, n = chars.length, W = n * w + 20, H = 92, x0 = 10, h = '';
    chars.split('').forEach(function (c, i) { h += '<rect x="' + (x0 + i * w + 2) + '" y="44" width="' + (w - 4) + '" height="32" rx="6" fill="#2a2f57"/><text x="' + (x0 + i * w + w / 2) + '" y="67" text-anchor="middle" font-size="19" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + c + '</text>'; });
    var dir = to > from ? 1 : -1;
    for (var g = from, k = 1; g !== to; g += dir, k++) {
      var xa = x0 + g * w, xb = x0 + (g + dir) * w, xm = (xa + xb) / 2;
      h += '<path d="M' + xa + ' 42 Q' + xm + ' 14 ' + xb + ' 42" fill="none" stroke="#f5c537" stroke-width="2.5"/><text x="' + xm + '" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">' + k + '</text>';
    }
    h += '<circle cx="' + (x0 + from * w) + '" cy="72" r="4" fill="#7c83ad"/><circle cx="' + (x0 + to * w) + '" cy="72" r="5.5" fill="#f5c537"/>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="The decimal point hops ' + Math.abs(to - from) + ' places">' + h + '</svg>';
  }
  function sciNum() {
    var d = String(ri(1, 9)), more = ri(1, 2); for (var i = 0; i < more; i++) d += String(i === more - 1 ? ri(1, 9) : ri(0, 9));
    var e = Math.random() < 0.5 ? ri(3, 8) : -ri(2, 7), std;
    if (e > 0) std = d + new Array(e + 2 - d.length).join('0');
    else std = '0.' + new Array(-e).join('0') + d;
    var m = d.charAt(0) + '.' + d.slice(1);
    var chars = e > 0 ? std : std.replace('.', ''), from = e > 0 ? std.length : 1, to = e > 0 ? 1 : 1 - e;
    return { d: d, e: e, std: std, m: m, chars: chars, from: from, to: to };
  }
  function sciTo(x) {
    x = x || sciNum(); var big = x.e > 0, n = Math.abs(x.e);
    return {
      intro: '<p class="given-line">Write this in <b>scientific notation</b>:</p><p class="big center"><b>' + commas(x.std) + '</b></p>',
      steps: [
        { type: 'num', label: 'Front number:', q: 'Move the decimal point until exactly <b>one digit (not zero)</b> is in front of it. What is the front number?', ans: parseFloat(x.m), tol: 1e-9,
          fb: function (v) { return v === parseFloat(x.d) ? 'Put the decimal point right after the first digit: ' + x.d.charAt(0) + '.' + x.d.slice(1) + '.' : v >= 10 ? 'The front number must be between 1 and 10.' : ''; },
          hint: 'The front number is always at least 1 and less than 10. Drop the zeros at the ' + (big ? 'end' : 'start') + '.', why: 'The front number is <b>' + x.m + '</b>.' },
        { type: 'num', label: 'Places moved:', q: 'How many places did the decimal point hop to get there?', art: hopPic(x.chars, x.from, x.from), ans: n,
          fb: function (v) { return Math.abs(v - n) === 1 ? 'So close. Count every hop, one digit at a time.' : ''; },
          hint: big ? 'In a whole number the decimal point sits at the very end. Count the hops to the left until it is right after the first digit.' : 'Start at the decimal point after the 0. Count the hops to the right until it is right after the first digit that isn’t 0.',
          why: 'It hops <b>' + n + '</b> places.<div class="art center">' + hopPic(x.chars, x.from, x.to) + '</div>' },
        { type: 'choice', label: 'Sign:', q: 'Is the exponent <b>positive</b> or <b>negative</b>?', cols: 1,
          opts: C.opts(big ? '+ Positive: it is a big number (10 or more)' : '− Negative: it is a small number (less than 1)', [{ h: big ? '− Negative: it is a small number (less than 1)' : '+ Positive: it is a big number (10 or more)', fb: 'Look at the original number. Is it bigger than 10, or smaller than 1?' }]),
          hint: 'Big numbers (10 or more) get a positive exponent. Small numbers (less than 1) get a negative exponent.', why: big ? 'Big number → <b>positive</b> exponent.' : 'Small number → <b>negative</b> exponent.' },
        { type: 'choice', label: 'Answer:', q: 'So the number in scientific notation is…', cols: 2,
          opts: C.opts(sci(x.m, x.e), [{ h: sci(x.m, -x.e), fb: 'Check the sign of the exponent.' }, { h: sci(x.m, x.e + (big ? 1 : -1)), fb: 'Count the hops again.' }, { h: sci(x.d.charAt(0) + x.d.charAt(1) + (x.d.length > 2 ? '.' + x.d.slice(2) : ''), x.e - 1), fb: 'That’s the same size, but it isn’t scientific notation: the front number must be less than 10.' }]),
          hint: 'Front number × 10 to the (number of hops), with the sign from the last step.', why: '<b>' + sci(x.m, x.e) + '</b>' }],
      done: '<div class="art center">' + hopPic(x.chars, x.from, x.to) + '</div><div class="final">' + commas(x.std) + ' = ' + sci(x.m, x.e) + '</div><p class="labnote">' + (big ? 'Big number: hop left, positive exponent.' : 'Small number: hop right, negative exponent.') + '</p>'
    };
  }
  function sciFrom(x) {
    x = x || sciNum(); var big = x.e > 0;
    var wrongDir = big ? '0.' + new Array(x.e).join('0') + x.d : x.d + new Array(-x.e + 2 - x.d.length > 0 ? -x.e + 2 - x.d.length : 1).join('0');
    var off = big ? x.d + new Array(x.e + 3 - x.d.length).join('0') : '0.' + new Array(-x.e + 1).join('0') + x.d;
    return {
      intro: '<p class="given-line">Write this as a regular number:</p><p class="big center"><b>' + sci(x.m, x.e) + '</b></p>',
      steps: [
        { type: 'choice', label: 'Which way?', q: 'Which way does the decimal point hop?', cols: 1,
          opts: C.opts(big ? 'To the right: a positive exponent makes it bigger' : 'To the left: a negative exponent makes it smaller', [{ h: big ? 'To the left: a positive exponent makes it smaller' : 'To the right: a negative exponent makes it bigger', fb: 'Positive exponent = a big number. Negative exponent = a small number (less than 1).' }]),
          hint: 'Positive exponent → a big number → hop right. Negative exponent → a small number → hop left.', why: big ? 'Positive → <b>right</b> (bigger).' : 'Negative → <b>left</b> (smaller).' },
        { type: 'choice', label: 'Answer:', q: 'Hop it ' + Math.abs(x.e) + ' places. Which number is it?', cols: 2,
          opts: C.opts(commas(x.std), [{ h: commas(wrongDir), fb: 'That hops the wrong way.' }, { h: commas(off), fb: 'Count the hops again: exactly ' + Math.abs(x.e) + '.' }]),
          hint: 'Fill in zeros as you hop. Count ' + Math.abs(x.e) + ' hops.', why: '<b>' + commas(x.std) + '</b>' }],
      done: '<div class="art center">' + hopPic(x.chars, x.to, x.from) + '</div><div class="final">' + sci(x.m, x.e) + ' = ' + commas(x.std) + '</div>'
    };
  }
  var DIVS = [[6.0, 2.0], [8.4, 2.1], [9.0, 3.0], [4.8, 1.2], [8.0, 4.0], [6.6, 2.2], [9.6, 3.2], [7.5, 2.5]];
  function sciCalc() {
    if (Math.random() < 0.4) {
      var m = (ri(11, 98) / 10).toFixed(1), e = Math.random() < 0.5 ? ri(3, 24) : -ri(2, 12);
      return { intro: '<p class="given-line">Your calculator screen shows:</p><p class="big center"><b style="font-family:ui-monospace,monospace;background:#c7d2a5;color:#1f2a10;padding:4px 12px;border-radius:6px">' + m + 'E' + e + '</b></p>',
        steps: [{ type: 'choice', label: 'It means:', q: 'What number is that?', cols: 2,
          opts: C.opts(sci(m, e), [{ h: m + ' − ' + Math.abs(e), fb: 'The E is not minus. It means “× 10 to the…”.' }, { h: m + sup(e), fb: 'It isn’t a power of ' + m + '. E means × 10 to the power.' }, { h: sci(m, -e), fb: 'Keep the same sign as the screen.' }]),
          hint: 'E (or ᴇ) on a calculator means “× 10 to the power of”.', why: m + 'E' + e + ' = <b>' + sci(m, e) + '</b>' }],
        done: '<div class="final">' + m + 'E' + e + ' = ' + sci(m, e) + '</div><p class="labnote">Write it with “× 10” on your paper, not with the E.</p>' };
    }
    var pr = C.pick(DIVS), p = ri(4, 9), q = ri(1, 3), ans = pr[0] / pr[1], good = sci(ans.toFixed(1), p - q), bad = sci(ans.toFixed(1), p + q);
    var A = sci(pr[0].toFixed(1), p), B = sci(pr[1].toFixed(1), q);
    return { intro: '<p class="given-line">Divide on a calculator:</p><p class="big center"><b>(' + A + ') ÷ (' + B + ')</b></p><p class="labnote center">The key is ' + key('EE') + ' on most calculators (on a TI-84: ' + key('2nd') + ' then ' + key(',') + '), or ' + key('×10ⁿ') + ' on a TI-30.</p>',
      steps: [
        { type: 'choice', label: 'Keys:', q: 'Which keys give the right answer?', cols: 1,
          opts: C.opts(pr[0].toFixed(1) + ' ' + key('EE') + ' ' + p + ' ' + key('÷') + ' ' + pr[1].toFixed(1) + ' ' + key('EE') + ' ' + q + ' ' + key('='),
            [{ h: pr[0].toFixed(1) + ' ' + key('×') + ' 10 ' + key('EE') + ' ' + p + ' ' + key('÷') + ' ' + pr[1].toFixed(1) + ' ' + key('×') + ' 10 ' + key('EE') + ' ' + q + ' ' + key('='), fb: 'EE already means “× 10”, so don’t type × 10 too. Each number ends up 10 times too big, and the calculator multiplies by the second one instead of dividing.' },
             { h: pr[0].toFixed(1) + ' ' + key('×') + ' 10 ' + key('^') + ' ' + p + ' ' + key('÷') + ' ' + pr[1].toFixed(1) + ' ' + key('×') + ' 10 ' + key('^') + ' ' + q + ' ' + key('='), fb: 'Without parentheses, the calculator divides by ' + pr[1].toFixed(1) + ' and then MULTIPLIES by 10' + sup(q) + '. Use EE, or put each number in parentheses.' }]),
          hint: 'Use the EE (×10ⁿ) key for “× 10 to the”, and don’t type the × 10 yourself.', why: 'EE keeps each number together, so the division works.' },
        { type: 'choice', label: 'Answer:', q: 'What should the answer be?', cols: 2,
          opts: C.opts(good, [{ h: bad, fb: 'That’s what you get without parentheses (it multiplies by 10' + sup(q) + '). When you divide, subtract the exponents: ' + p + ' − ' + q + '.' }, { h: sci((ans * 10).toFixed(0), p - q - 1) === good ? sci(ans.toFixed(1), p * q) : sci(ans.toFixed(1), p * q), fb: 'Exponents subtract when you divide; they don’t multiply.' }]),
          hint: 'Divide the front numbers: ' + pr[0].toFixed(1) + ' ÷ ' + pr[1].toFixed(1) + '. Subtract the exponents: ' + p + ' − ' + q + '.', why: pr[0].toFixed(1) + ' ÷ ' + pr[1].toFixed(1) + ' = ' + ans.toFixed(1) + ', and 10' + sup(p) + ' ÷ 10' + sup(q) + ' = 10' + sup(p - q) + ' → <b>' + good + '</b>' }],
      done: '<div class="final">' + good + '</div><p class="labnote">Check it with a guess: front numbers divide, exponents subtract.</p>' };
  }
  var sciMode = getMode('aslcool-chem-msci', 'mix');
  C.ACT_MSCI = {
    id: 'msci', title: 'Scientific Notation', icon: '🔢', back: BACK, blurb: 'Write big and small numbers with powers of 10, and type them into a calculator the right way.',
    top: modes('msMode', [['mix', 'Mixed'], ['to', 'Write it in sci notation'], ['from', 'Back to a regular number'], ['calc', '🧮 On a calculator']], 'aslcool-chem-msci', function () { return sciMode; }),
    mount: function (stage) { mountModes(stage, 'msMode', 'aslcool-chem-msci', function (v) { sciMode = v; }, C.ACT_MSCI); },
    example: function () { return sciTo(); },
    makeMode: function (m) { return m === 'to' ? sciTo() : m === 'from' ? sciFrom() : m === 'calc' ? sciCalc() : this.make(); },
    make: function () { var m = sciMode === 'mix' ? C.pick(['to', 'to', 'from', 'calc']) : sciMode; return m === 'to' ? sciTo() : m === 'from' ? sciFrom() : sciCalc(); },
    ref: '<details class="card help"><summary>Cheat sheet: scientific notation</summary><ul><li>Front number from 1 to just under 10, times 10 to a power: 45,200 = 4.52 × 10⁴.</li><li>Big number (10 or more) → positive exponent. Small number (less than 1) → negative exponent: 0.000452 = 4.52 × 10⁻⁴.</li><li>The exponent = how many places the decimal point hops.</li><li>Calculator: use ' + key('EE') + ' or ' + key('×10ⁿ') + ' for “× 10 to the”. Don’t also type × 10. A screen that shows 6.02E23 means 6.02 × 10²³.</li><li>Multiply: multiply the front numbers, ADD the exponents. Divide: divide the front numbers, SUBTRACT the exponents.</li></ul></details>'
  };

  /* ======================= 2. significant figures ======================= */
  function sigOf(s) {
    var t = s.replace(/^[-+]/, ''), hasPt = t.indexOf('.') >= 0, d = t.replace('.', '').replace(/^0+/, '');
    if (!hasPt) d = d.replace(/0+$/, '');
    return d.length;
  }
  /* which characters count: for the green/gray tiles */
  function sigTiles(s) {
    var hasPt = s.indexOf('.') >= 0, first = s.search(/[1-9]/), last = hasPt ? s.length - 1 : s.replace(/0+$/, '').length - 1, h = '';
    s.split('').forEach(function (c, i) { h += c === '.' ? '<b class="pt">.</b>' : '<b class="' + (i >= first && i <= last ? 'y' : 'n') + '">' + c + '</b>'; });
    return '<div class="mk-dig">' + h + '</div>';
  }
  function d1() { return String(ri(1, 9)); }
  function dg() { return String(ri(0, 9)); }
  var SIGT = [
    function () { return '0.00' + d1() + dg() + (Math.random() < 0.5 ? '0' : d1()); },
    function () { return d1() + '0' + d1() + (Math.random() < 0.5 ? d1() : ''); },
    function () { return d1() + d1() + '00'; },
    function () { return d1() + d1() + '00.'; },
    function () { return d1() + d1() + '.' + (Math.random() < 0.5 ? '00' : '0'); },
    function () { return d1() + '.0' + d1() + '0'; },
    function () { return '0.0' + d1(); },
    function () { return d1() + dg() + '.' + d1(); },
    function () { return d1() + '0' + '.' + '0' + d1(); }];
  var SIGRULES = 'Count from the first digit that isn’t 0. <b>Leading zeros</b> (0.00…) never count. Zeros <b>between</b> digits always count. Zeros at the <b>end</b> count only if there is a decimal point.';
  function sigCount(s) {
    s = s || C.pick(SIGT)(); var n = sigOf(s), digits = s.replace('.', '').length, noLead = s.replace('.', '').replace(/^0+/, '').length;
    return { intro: '<p class="given-line">How many <b>significant figures</b> are in this measurement?</p><p class="big center"><b>' + s + '</b></p>',
      steps: [{ type: 'num', label: 'Sig figs:', q: 'Count the significant figures in <b>' + s + '</b>.', ans: n,
        fb: function (v) { return v === digits && digits !== n ? 'Not every digit counts. Leading zeros never count, and end zeros count only with a decimal point.' : v === noLead && noLead !== n ? 'Look at the zeros at the end: with no decimal point, they don’t count.' : v < n ? 'Zeros between other digits count, and so do end zeros after a decimal point.' : ''; },
        hint: SIGRULES, why: sigTiles(s) + 'The green digits count: <b>' + n + '</b>.' }],
      done: sigTiles(s) + '<div class="final">' + s + ' has ' + n + ' significant figure' + (n === 1 ? '' : 's') + '</div>' };
  }
  function tp(x, n) { var r = x.toPrecision(n); return /e/.test(r) ? String(Number(r)) : r; }
  function sigRound() {
    var n = ri(2, 3), x;
    if (Math.random() < 0.5) x = ri(1001, 9999) / Math.pow(10, ri(5, 6)); else x = ri(1001, 9999) / Math.pow(10, ri(1, 2));
    var r = tp(x, n), r1 = tp(x, n + 1), xs = String(x);
    var trunc = (Math.floor(x / Math.pow(10, Math.floor(Math.log10(x)) - n + 1)) * Math.pow(10, Math.floor(Math.log10(x)) - n + 1)); trunc = tp(trunc, n);
    var dp = x.toFixed(n);
    return { intro: '<p class="given-line">Round <b>' + xs + '</b> to <b>' + n + ' significant figures</b>.</p>',
      steps: [{ type: 'choice', label: 'Rounded:', q: 'Which is ' + xs + ' rounded to ' + n + ' sig figs?', cols: 2,
        opts: C.opts(r, [{ h: r1, fb: 'That keeps ' + (n + 1) + ' significant figures.' }, { h: trunc, fb: 'Look at the next digit: 5 or more rounds UP.' }, { h: dp, fb: 'That is ' + n + ' places after the decimal point, not ' + n + ' significant figures. Start counting at the first digit that isn’t 0.' }]),
        hint: 'Start at the first digit that isn’t 0 and count ' + n + ' digits. Look at the next digit: 5 or more rounds up.', why: sigTiles(r) + '<b>' + r + '</b>' }],
      done: '<div class="final">' + xs + ' → ' + r + '</div>' };
  }
  function sigCalc() {
    var a = (ri(11, 99) / 10).toFixed(1), b = (ri(101, 999) / 100).toFixed(2);
    if (Math.random() < 0.5) { var t = a; a = b; b = t; }
    var div = Math.random() < 0.4, raw = div ? parseFloat(a) / parseFloat(b) : parseFloat(a) * parseFloat(b), sa = sigOf(a), sb = sigOf(b), n = Math.min(sa, sb);
    var shown = String(Math.round(raw * 10000) / 10000), r = raw.toPrecision(n);
    if (/e/.test(r)) return sigCalc();
    return { intro: '<p class="given-line">A calculator says <b>' + a + ' ' + (div ? '÷' : '×') + ' ' + b + ' = ' + shown + '</b>.</p>',
      steps: [
        { type: 'num', label: 'Sig figs allowed:', q: 'When you ' + (div ? 'divide' : 'multiply') + ', how many significant figures can the answer have?', ans: n,
          fb: function (v) { return v === Math.max(sa, sb) ? 'The answer can only be as precise as the LEAST precise measurement.' : v === sa + sb ? 'Don’t add them: use the smaller count.' : ''; },
          hint: 'Count the sig figs in each number (' + a + ' and ' + b + '). Multiply or divide → the answer gets the SMALLER count.', why: a + ' has ' + sa + ', ' + b + ' has ' + sb + ' → <b>' + n + '</b>.' },
        { type: 'choice', label: 'Answer:', q: 'So write the answer as…', cols: 2,
          opts: C.opts(r, [{ h: shown, fb: 'That’s every digit the calculator showed. Round it to ' + n + ' sig figs.' }, { h: raw.toPrecision(Math.max(sa, sb)), fb: 'That has ' + Math.max(sa, sb) + ' sig figs. Use the smaller count.' }]),
          hint: 'Round ' + shown + ' to ' + n + ' significant figures.', why: '<b>' + r + '</b>' }],
      done: '<div class="final">' + a + ' ' + (div ? '÷' : '×') + ' ' + b + ' = ' + r + '</div><p class="labnote">Multiply or divide: the answer keeps the smaller number of sig figs.</p>' };
  }
  var sigMode = getMode('aslcool-chem-msig', 'mix');
  C.ACT_MSIG = {
    id: 'msig', title: 'Significant Figures', icon: '🎯', back: BACK, blurb: 'Which digits count, rounding, and how many digits to keep after you multiply or divide.',
    top: modes('sgMode', [['mix', 'Mixed'], ['count', 'Count them'], ['round', 'Round'], ['calc', 'After × or ÷']], 'aslcool-chem-msig', function () { return sigMode; }),
    mount: function (stage) { mountModes(stage, 'sgMode', 'aslcool-chem-msig', function (v) { sigMode = v; }, C.ACT_MSIG); },
    example: function () { return sigCount('0.00450'); },
    makeMode: function (m) { return m === 'count' ? sigCount() : m === 'round' ? sigRound() : m === 'calc' ? sigCalc() : this.make(); },
    make: function () { var m = sigMode === 'mix' ? C.pick(['count', 'count', 'round', 'calc']) : sigMode; return m === 'count' ? sigCount() : m === 'round' ? sigRound() : sigCalc(); },
    ref: '<details class="card help"><summary>Cheat sheet: significant figures</summary><ul><li>' + SIGRULES + '</li><li>0.00450 → 3 (4, 5, and the end 0). 1500 → 2. 1500. → 4. 1203 → 4.</li><li>Multiply or divide: keep the smaller number of sig figs.</li><li>Rounding: 5 or more rounds up.</li><li>Ask your teacher how they want sig figs on tests: some classes just round to 2 or 3 decimal places.</li></ul></details>'
  };

  /* ======================= 3. rearranging formulas ======================= */
  /* cover-up triangle for a = b ÷ c formulas: top = b, bottom = a and c */
  function tri(top, l, r, cover) {
    var c = function (v, x, y) { var on = v === cover; return (on ? '<rect x="' + (x - 26) + '" y="' + (y - 22) + '" width="52" height="32" rx="8" fill="#f2668b" opacity=".85"/>' : '') + '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="22" font-weight="800" fill="' + (on ? '#fff' : '#eef0fa') + '" font-family="system-ui,sans-serif">' + v + '</text>'; };
    return '<svg viewBox="0 0 200 150" width="200" style="max-width:100%;height:auto" role="img" aria-label="Cover-up triangle: ' + top + ' on top, ' + l + ' and ' + r + ' on the bottom"><path d="M100 8 L190 142 L10 142 Z" fill="#232850" stroke="#a685f2" stroke-width="3"/><line x1="48" y1="86" x2="152" y2="86" stroke="#a685f2" stroke-width="3"/><line x1="100" y1="86" x2="100" y2="142" stroke="#a685f2" stroke-width="3"/>' +
      c(top, 100, 72) + c(l, 62, 124) + c(r, 138, 124) + '</svg>';
  }
  function nice(v) { return Math.round(v * 1000) / 1000; }
  /* [formula, triangle (top, left, right) or null, solve-for, right form, wrong forms [[form, fb]], make() → { given: [[sym, value, unit]], ans, unit }] */
  var RE = [
    ['D = m ÷ V', ['m', 'D', 'V'], 'V', 'V = m ÷ D', [['V = D ÷ m', 'Upside down: mass goes on top.'], ['V = m × D', 'Cover V on the triangle: m is ABOVE D, so you divide.']], function () { var D = C.pick([0.8, 1.2, 2.7, 7.9, 8.9, 11.3]), V = ri(4, 30); return { given: [['m', nice(D * V), 'g'], ['D', D, 'g/mL']], ans: V, unit: 'mL' }; }],
    ['D = m ÷ V', ['m', 'D', 'V'], 'm', 'm = D × V', [['m = D ÷ V', 'Cover m on the triangle: D and V sit side by side, so you multiply.'], ['m = V ÷ D', 'Cover m: D and V are side by side → multiply.']], function () { var D = C.pick([0.8, 1.2, 2.7, 7.9, 8.9]), V = ri(4, 30); return { given: [['D', D, 'g/mL'], ['V', V, 'mL']], ans: nice(D * V), unit: 'g' }; }],
    ['n = g ÷ M (moles = grams ÷ molar mass)', ['g', 'n', 'M'], 'g', 'g = n × M', [['g = n ÷ M', 'Cover g: n and M sit side by side → multiply.'], ['g = M ÷ n', 'Cover g: n and M sit side by side → multiply.']], function () { var M = C.pick([18.02, 44.01, 58.44, 32.00, 16.04]), n = C.pick([0.5, 1.5, 2, 2.5, 3, 0.25]); return { given: [['n', n, 'mol'], ['M', M, 'g/mol']], ans: nice(n * M), unit: 'g' }; }],
    ['n = g ÷ M (moles = grams ÷ molar mass)', ['g', 'n', 'M'], 'n', 'n = g ÷ M', [['n = M ÷ g', 'Upside down: grams go on top.'], ['n = g × M', 'Cover n: g is ABOVE M → divide.']], function () { var M = C.pick([18.02, 44.01, 58.44, 32.00]), n = C.pick([0.5, 1.5, 2, 2.5, 3]); return { given: [['g', nice(n * M), 'g'], ['M', M, 'g/mol']], ans: n, unit: 'mol' }; }],
    ['M = mol ÷ L (molarity)', ['mol', 'M', 'L'], 'L', 'L = mol ÷ M', [['L = M ÷ mol', 'Upside down: moles go on top.'], ['L = mol × M', 'Cover L: mol is ABOVE M → divide.']], function () { var M = C.pick([0.5, 1.0, 2.0, 0.25]), L = C.pick([0.5, 1.5, 2.0, 0.25, 3.0]); return { given: [['mol', nice(M * L), 'mol'], ['M', M, 'M']], ans: L, unit: 'L' }; }],
    ['M = mol ÷ L (molarity)', ['mol', 'M', 'L'], 'mol', 'mol = M × L', [['mol = M ÷ L', 'Cover mol: M and L sit side by side → multiply.'], ['mol = L ÷ M', 'Cover mol: M and L sit side by side → multiply.']], function () { var M = C.pick([0.5, 1.5, 2.0, 0.25]), L = C.pick([0.5, 1.5, 2.0, 0.25]); return { given: [['M', M, 'M'], ['L', L, 'L']], ans: nice(M * L), unit: 'mol' }; }],
    ['Q = m · c · ΔT', null, 'm', 'm = Q ÷ (c · ΔT)', [['m = Q · c · ΔT', 'To get m alone, DIVIDE both sides by c and ΔT.'], ['m = (c · ΔT) ÷ Q', 'Upside down: Q goes on top.']], function () { var m = ri(2, 30) * 5, c = 1.00, dT = ri(3, 20); return { given: [['Q', m * c * dT, 'cal'], ['c', '1.00', 'cal/g·°C'], ['ΔT', dT, '°C']], ans: m, unit: 'g' }; }],
    ['Q = m · c · ΔT', null, 'ΔT', 'ΔT = Q ÷ (m · c)', [['ΔT = Q · m · c', 'To get ΔT alone, DIVIDE both sides by m and c.'], ['ΔT = Q ÷ m · c', 'Careful: divide by m AND by c, so they go together in the bottom.']], function () { var m = ri(2, 20) * 10, c = C.pick([1.00, 0.50]), dT = ri(2, 25); return { given: [['Q', nice(m * c * dT), 'cal'], ['m', m, 'g'], ['c', c.toFixed(2), 'cal/g·°C']], ans: dT, unit: '°C' }; }],
    ['Q = m · c · ΔT', null, 'c', 'c = Q ÷ (m · ΔT)', [['c = Q · m · ΔT', 'To get c alone, DIVIDE both sides by m and ΔT.'], ['c = (m · ΔT) ÷ Q', 'Upside down: Q goes on top.']], function () { var m = ri(2, 10) * 10, c = C.pick([0.092, 0.108, 0.215, 0.50]), dT = ri(2, 10) * 5; return { given: [['Q', nice(m * c * dT), 'cal'], ['m', m, 'g'], ['ΔT', dT, '°C']], ans: c, unit: 'cal/g·°C' }; }],
    ['P₁V₁ = P₂V₂ (Boyle’s law)', null, 'V₂', 'V₂ = P₁ · V₁ ÷ P₂', [['V₂ = P₂ ÷ (P₁V₁)', 'Upside down: P₁V₁ goes on top.'], ['V₂ = P₁V₁ × P₂', 'To get V₂ alone, DIVIDE both sides by P₂.']], function () { var P1 = C.pick([1.0, 2.0, 1.5, 3.0]), V1 = ri(2, 12), P2 = C.pick([0.5, 1.0, 2.0, 3.0, 4.0].filter(function (x) { return x !== P1; })); return { given: [['P₁', P1, 'atm'], ['V₁', V1, 'L'], ['P₂', P2, 'atm']], ans: nice(P1 * V1 / P2), unit: 'L' }; }],
    ['V₁ ÷ T₁ = V₂ ÷ T₂ (Charles’s law)', null, 'V₂', 'V₂ = V₁ · T₂ ÷ T₁', [['V₂ = V₁ · T₁ ÷ T₂', 'Multiply both sides by T₂: it goes on top. T₁ stays on the bottom.'], ['V₂ = T₂ ÷ (V₁ · T₁)', 'Multiply both sides by T₂, so V₂ = V₁ × T₂ ÷ T₁.']], function () { var T1 = C.pick([200, 250, 300, 400]), T2 = C.pick([300, 400, 500, 600, 150].filter(function (x) { return x !== T1; })), V1 = ri(2, 10); return { given: [['V₁', V1, 'L'], ['T₁', T1, 'K'], ['T₂', T2, 'K']], ans: nice(V1 * T2 / T1), unit: 'L' }; }],
    ['M₁V₁ = M₂V₂ (dilution)', null, 'V₂', 'V₂ = M₁ · V₁ ÷ M₂', [['V₂ = M₂ ÷ (M₁V₁)', 'Upside down: M₁V₁ goes on top.'], ['V₂ = M₁V₁ × M₂', 'To get V₂ alone, DIVIDE both sides by M₂.']], function () { var M1 = C.pick([2.0, 3.0, 6.0, 12.0]), M2 = C.pick([0.5, 1.0, 1.5].filter(function (x) { return x < M1; })), V1 = ri(2, 10) * 10; return { given: [['M₁', M1, 'M'], ['V₁', V1, 'mL'], ['M₂', M2, 'M']], ans: nice(M1 * V1 / M2), unit: 'mL' }; }]];
  function rearr(r) {
    r = r || C.pick(RE); var g = r[5](), t = r[1], right = r[3];
    var plug = right.replace(/^[^=]*= /, '');
    g.given.forEach(function (x) { plug = plug.split(x[0]).join(String(x[1])); });
    return { intro: '<p class="given-line">The formula is <b>' + r[0] + '</b>. Solve for <b>' + r[2] + '</b>.</p><p class="labnote">Given: ' + g.given.map(function (x) { return x[0] + ' = ' + x[1] + ' ' + x[2]; }).join(', ') + '</p>' + (t ? '<div class="art center">' + tri(t[0], t[1], t[2]) + '</div>' : ''),
      steps: [
        { type: 'choice', label: 'Rearranged:', q: 'Get <b>' + r[2] + '</b> by itself. Which is right?', cols: 1, art: t ? tri(t[0], t[1], t[2], r[2]) : '',
          opts: C.opts(right, r[4].map(function (w) { return { h: w[0], fb: w[1] }; })),
          hint: t ? 'Cover ' + r[2] + ' on the triangle with your finger. What’s left shows the math: one above the other → divide; side by side → multiply.' : 'Do the opposite to both sides. If something is multiplied by ' + r[2] + ', divide both sides by it.', why: '<b>' + right + '</b>' },
        { type: 'num', label: r[2] + ':', q: 'Plug in the numbers: ' + r[2] + ' = ' + plug + ' = ?', unit: g.unit, ans: g.ans, tol: Math.max(0.0005, Math.abs(g.ans) * 0.01),
          hint: 'Type it into your calculator just like it’s written. Do the multiplying in the bottom first if there are parentheses.', why: r[2] + ' = <b>' + g.ans + ' ' + g.unit + '</b>' }],
      done: '<div class="final">' + right + ' = ' + g.ans + ' ' + g.unit + '</div>' };
  }
  C.ACT_MREARR = {
    id: 'mrearr', title: 'Rearranging Formulas', icon: '🔀', back: BACK, blurb: 'Get the letter you need by itself: cover-up triangles first, then “do the opposite” for the gas and heat formulas.',
    example: function () { return rearr(RE[0]); },
    make: function () { return rearr(); },
    ref: '<details class="card help"><summary>Cheat sheet: rearranging formulas</summary><ul><li><b>Cover-up triangle</b> (D = m ÷ V, n = g ÷ M, M = mol ÷ L): the top letter goes on top. Cover what you want: one above the other → divide; side by side → multiply.</li><li><b>Do the opposite</b>: to undo × , divide both sides. To undo ÷ , multiply both sides.</li><li>Q = m·c·ΔT → m = Q ÷ (c·ΔT). P₁V₁ = P₂V₂ → V₂ = P₁V₁ ÷ P₂. V₁/T₁ = V₂/T₂ → V₂ = V₁·T₂ ÷ T₁.</li><li>Check: does your answer have the right unit?</li></ul></details>'
  };

  /* ======================= 4. dimensional analysis ======================= */
  /* [start unit, end unit, factors [[top, bottom, multiply-by]], wrong factor [top, bottom], start values, decimals] */
  var DIM = [
    ['mL', 'L', [['1 L', '1000 mL', 0.001]], ['1 L', '100 mL'], [250, 1500, 750, 45, 2400], 3],
    ['L', 'mL', [['1000 mL', '1 L', 1000]], ['100 mL', '1 L'], [2.5, 0.75, 1.2, 0.05], 0],
    ['g', 'kg', [['1 kg', '1000 g', 0.001]], ['1 kg', '100 g'], [500, 2500, 75, 1250], 3],
    ['kg', 'g', [['1000 g', '1 kg', 1000]], ['100 g', '1 kg'], [1.5, 0.25, 3.2, 0.08], 0],
    ['min', 's', [['60 s', '1 min', 60]], ['100 s', '1 min'], [3, 2.5, 12, 0.5], 0],
    ['h', 's', [['60 min', '1 h', 60], ['60 s', '1 min', 60]], ['100 min', '1 h'], [2, 1.5, 0.5, 3], 0],
    ['mmHg', 'atm', [['1 atm', '760 mmHg', 1 / 760]], ['1 atm', '101.3 mmHg'], [380, 1520, 950, 570], 2],
    ['atm', 'kPa', [['101.3 kPa', '1 atm', 101.3]], ['760 kPa', '1 atm'], [2, 0.5, 1.5, 3.0], 1],
    ['kPa', 'mmHg', [['1 atm', '101.3 kPa', 1 / 101.3], ['760 mmHg', '1 atm', 760]], ['1 atm', '760 kPa'], [202.6, 50.65, 151.95], 0],
    ['g H₂O', 'mol H₂O', [['1 mol H₂O', '18.02 g H₂O', 1 / 18.02]], ['18.02 g H₂O', '1 mol H₂O'], [36.04, 9.01, 54.06, 90.1], 2],
    ['mol CO₂', 'g CO₂', [['44.01 g CO₂', '1 mol CO₂', 44.01]], ['1 mol CO₂', '44.01 g CO₂'], [2, 0.5, 1.5, 3], 2]];
  function dimProb(d) {
    d = d || C.pick(DIM); var v = C.pick(d[4]), steps = [], cur = d[0], val = v, chain = '<span>' + v + ' <s>' + d[0] + '</s></span>';
    d[2].forEach(function (f, i) {
      var from = cur, flipped = frac(f[1], f[0]), right = frac(f[0], f[1]);
      steps.push({ type: 'choice', label: 'Factor ' + (i + 1) + ':', q: 'You have <b>' + from + '</b>. Which conversion factor cancels it' + (d[2].length > 1 && i === 0 ? ' (on the way to ' + d[1] + ')' : '') + '?', cols: 3,
        opts: C.opts(right, [{ h: flipped, fb: 'Then ' + from + ' would be on top twice and could not cancel. The unit you HAVE goes on the BOTTOM.' }].concat(i === 0 ? [{ h: frac(d[3][0], d[3][1]), fb: 'Check the number: that isn’t a true equal pair.' }] : [])),
        hint: 'The unit you have goes on the <b>bottom</b>, so it cancels. The unit you want goes on top.', why: '× ' + right + ': ' + from + ' cancels.' });
      cur = f[0].replace(/^[\d.]+ /, ''); val *= f[2];
      var cx = function (t) { return t.replace(/ (.*)$/, ' <s>$1</s>'); }; chain += '<span>×</span>' + frac(i < d[2].length - 1 ? cx(f[0]) : f[0], cx(f[1]));
    });
    var ans = round(val, d[5]);
    steps.push({ type: 'num', label: 'Answer:', q: 'Multiply across: ' + v + ' ' + d[2].map(function (f) { return '× ' + f[0].split(' ')[0] + ' ÷ ' + f[1].split(' ')[0]; }).join(' ') + ' = ?', unit: d[1], ans: ans, tol: Math.max(Math.pow(10, -d[5]) * 0.6, Math.abs(ans) * 0.005),
      fb: function (x) { var inv = v; d[2].forEach(function (f) { inv /= f[2]; }); return Math.abs(x - inv) <= Math.abs(inv) * 0.01 ? 'That divided where it should multiply (or the reverse). Numbers on top multiply; numbers on the bottom divide.' : ''; },
      hint: 'Numbers on top: multiply. Numbers on the bottom: divide.', why: '<b>' + ans + ' ' + d[1] + '</b>' });
    return { intro: '<p class="given-line">Change <b>' + v + ' ' + d[0] + '</b> into <b>' + d[1] + '</b>.</p>', steps: steps,
      done: '<div class="mk-chain">' + chain + '<span>= <b>' + ans + ' ' + d[1] + '</b></span></div><p class="labnote">Every crossed-out unit cancels. What’s left is the unit you wanted.</p>' };
  }
  C.ACT_MDIM = {
    id: 'mdim', title: 'Dimensional Analysis', icon: '⛓️', back: BACK, blurb: 'Unit-canceling chains: mL to L, mmHg to atm, grams to moles. Put the unit you have on the bottom.',
    example: function () { return dimProb(DIM[0]); },
    make: function () { return dimProb(); },
    ref: '<details class="card help"><summary>Cheat sheet: dimensional analysis</summary><ul><li>A conversion factor is a fraction equal to 1: ' + frac('1 L', '1000 mL') + '</li><li>Put the unit you HAVE on the bottom so it cancels. Put the unit you WANT on top.</li><li>Need two steps? Chain them: h → min → s.</li><li>Then multiply the top numbers and divide by the bottom numbers.</li><li>Useful pairs: 1 L = 1000 mL, 1 kg = 1000 g, 1 mL = 1 cm³, 1 atm = 760 mmHg = 101.3 kPa, 1 mol = molar mass in grams.</li></ul></details>'
  };

  /* ======================= 5. °C ↔ K ======================= */
  function thermo(c) {
    var lo = -100, hi = 200, y = function (t) { return 210 - (t - lo) / (hi - lo) * 190; }, h = '';
    h += '<rect x="96" y="14" width="28" height="200" rx="14" fill="#232850" stroke="#5b628f" stroke-width="2"/><rect x="103" y="' + y(c) + '" width="14" height="' + (212 - y(c)) + '" rx="7" fill="#f2668b"/>';
    [-100, -50, 0, 50, 100, 150, 200].forEach(function (t) { h += '<line x1="86" x2="96" y1="' + y(t) + '" y2="' + y(t) + '" stroke="#a4aaca"/><text x="82" y="' + (y(t) + 4) + '" text-anchor="end" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">' + t + '</text><line x1="124" x2="134" y1="' + y(t) + '" y2="' + y(t) + '" stroke="#a4aaca"/><text x="138" y="' + (y(t) + 4) + '" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">' + (t + 273) + '</text>'; });
    h += '<line x1="60" x2="170" y1="' + y(c) + '" y2="' + y(c) + '" stroke="#f5c537" stroke-width="2" stroke-dasharray="4 3"/><text x="40" y="12" font-size="12" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">°C</text><text x="150" y="12" font-size="12" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">K</text>' +
      '<text x="20" y="' + (y(c) + 4) + '" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">' + c + '</text><text x="176" y="' + (y(c) + 4) + '" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">' + (c + 273) + '</text>';
    return '<svg viewBox="0 0 220 226" width="220" style="max-width:100%;height:auto" role="img" aria-label="Thermometer: ' + c + ' degrees Celsius is ' + (c + 273) + ' kelvin">' + h + '</svg>';
  }
  function tempProb() {
    var toK = Math.random() < 0.6, c = ri(-90, 190), k = c + 273;
    var ctx = C.pick(toK ? ['Gas laws need kelvin. A gas is at <b>' + c + ' °C</b>.', 'Change <b>' + c + ' °C</b> to kelvin.'] : ['A gas law answer came out as <b>' + k + ' K</b>. What is that in °C?', 'Change <b>' + k + ' K</b> to °C.']);
    return { intro: '<p class="given-line">' + ctx + '</p>',
      steps: [
        { type: 'choice', label: 'Add or subtract?', q: toK ? '°C → K: do you add or subtract 273?' : 'K → °C: do you add or subtract 273?', cols: 2,
          opts: C.opts(toK ? 'Add 273' : 'Subtract 273', [{ h: toK ? 'Subtract 273' : 'Add 273', fb: 'Kelvin numbers are always 273 BIGGER than Celsius (0 °C = 273 K).' }]),
          hint: 'K = °C + 273. Kelvin is always the bigger number, and it is never negative.', why: toK ? 'K = °C + 273' : '°C = K − 273' },
        { type: 'num', label: toK ? 'Kelvin:' : 'Celsius:', q: toK ? c + ' + 273 = ?' : k + ' − 273 = ?', unit: toK ? 'K' : '°C', ans: toK ? k : c, tol: 0.6,
          fb: function (v) { return toK && v === 273 - c ? 'Careful with the minus sign: ' + c + ' + 273.' : ''; },
          hint: toK ? (c < 0 ? 'Adding 273 to a negative number: 273 − ' + Math.abs(c) + '.' : c + ' + 273.') : k + ' − 273.', why: '<b>' + (toK ? k + ' K' : c + ' °C') + '</b>' }],
      done: '<div class="art center">' + thermo(c) + '</div><div class="final">' + c + ' °C = ' + k + ' K</div><p class="labnote">Same temperature, two scales. 0 K is the coldest possible: nothing goes below it.</p>' };
  }
  C.ACT_MTEMP = {
    id: 'mtemp', title: '°C ↔ Kelvin', icon: '🌡️', back: BACK, blurb: 'Gas laws need kelvin. Add 273 to go to K; subtract 273 to go back.',
    example: function () { return tempProb(); },
    make: function () { return tempProb(); },
    ref: '<details class="card help"><summary>Cheat sheet: °C and K</summary><ul><li>K = °C + 273. °C = K − 273.</li><li>0 °C = 273 K (water freezes). 100 °C = 373 K (water boils). 0 K = −273 °C (absolute zero).</li><li>Kelvin is never negative, and you don’t write a ° with it.</li><li>Always use kelvin in gas law math.</li></ul></details>'
  };

  /* ======================= 6. reading graphs ======================= */
  var GR = [
    { t: 'Mass vs. volume of a metal', x: 'Volume', xu: 'cm³', y: 'Mass', yu: 'g', kind: 'lin', k: [2.5, 7.5, 5, 10], xs: 2, xn: 10 },
    { t: 'Volume vs. temperature of a gas', x: 'Temperature', xu: 'K', y: 'Volume', yu: 'L', kind: 'lin', k: [0.01, 0.02, 0.005], xs: 100, xn: 6 },
    { t: 'Pressure vs. volume of a gas', x: 'Volume', xu: 'L', y: 'Pressure', yu: 'atm', kind: 'inv', k: [12, 24, 6], xs: 1, xn: 12 },
    { t: 'Pressure vs. temperature of a gas', x: 'Temperature', xu: 'K', y: 'Pressure', yu: 'atm', kind: 'lin', k: [0.005, 0.01], xs: 100, xn: 6 }];
  function grPic(g, k, mark) {
    var W = 330, H = 250, L = 52, B = 200, R = 316, T = 18, xmax = g.xs * g.xn;
    var f = function (x) { return g.kind === 'lin' ? k * x : k / x; };
    var ymax0 = g.kind === 'lin' ? f(xmax) : f(g.xs), step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100].filter(function (s) { return ymax0 / s <= 8; })[0], ymax = Math.ceil(ymax0 / step) * step;
    var X = function (x) { return L + x / xmax * (R - L); }, Y = function (y) { return B - y / ymax * (B - T); }, h = '';
    for (var i = 0; i <= g.xn; i++) h += '<line x1="' + X(i * g.xs) + '" x2="' + X(i * g.xs) + '" y1="' + T + '" y2="' + B + '" stroke="#2f3566"/>' + (i % (g.xn > 8 ? 2 : 1) === 0 ? '<text x="' + X(i * g.xs) + '" y="' + (B + 15) + '" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">' + i * g.xs + '</text>' : '');
    for (var j = 0; j * step <= ymax + 1e-9; j++) h += '<line x1="' + L + '" x2="' + R + '" y1="' + Y(j * step) + '" y2="' + Y(j * step) + '" stroke="#2f3566"/><text x="' + (L - 6) + '" y="' + (Y(j * step) + 4) + '" text-anchor="end" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">' + nice(j * step) + '</text>';
    var pts = []; for (var x = g.kind === 'lin' ? 0 : g.xs; x <= xmax + 1e-9; x += g.xs / 4) { var yy = f(x); if (yy <= ymax * 1.02) pts.push(X(x).toFixed(1) + ',' + Y(yy).toFixed(1)); }
    h += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#a685f2" stroke-width="3"/>';
    if (mark) h += '<line x1="' + X(mark[0]) + '" x2="' + X(mark[0]) + '" y1="' + B + '" y2="' + Y(mark[1]) + '" stroke="#f5c537" stroke-width="2" stroke-dasharray="4 3"/><line x1="' + L + '" x2="' + X(mark[0]) + '" y1="' + Y(mark[1]) + '" y2="' + Y(mark[1]) + '" stroke="#f5c537" stroke-width="2" stroke-dasharray="4 3"/><circle cx="' + X(mark[0]) + '" cy="' + Y(mark[1]) + '" r="5" fill="#f5c537"/>';
    h += '<line x1="' + L + '" x2="' + R + '" y1="' + B + '" y2="' + B + '" stroke="#eef0fa" stroke-width="2"/><line x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + B + '" stroke="#eef0fa" stroke-width="2"/>' +
      '<text x="' + ((L + R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#eef0fa" font-family="system-ui,sans-serif">' + g.x + ' (' + g.xu + ')</text>' +
      '<text x="14" y="' + ((T + B) / 2) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#eef0fa" font-family="system-ui,sans-serif" transform="rotate(-90 14 ' + ((T + B) / 2) + ')">' + g.y + ' (' + g.yu + ')</text>';
    return { svg: '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Graph of ' + g.t + '">' + h + '</svg>', step: step, f: f, xmax: xmax };
  }
  function graphProb(g) {
    g = g || C.pick(GR); var k = C.pick(g.k), P = grPic(g, k), lin = g.kind === 'lin';
    var xi = (lin ? ri(2, g.xn - 1) : ri(1, 4)) * g.xs, yv = nice(P.f(xi));
    var xj = (lin ? ri(1, g.xn - 1) : ri(2, 4)) * g.xs; if (xj === xi) xj = lin ? (xi === g.xs ? 2 * g.xs : g.xs) : (xi === 2 * g.xs ? 3 * g.xs : 2 * g.xs);
    var yj = nice(P.f(xj));
    return { intro: '<p class="given-line">The graph shows <b>' + g.t.charAt(0).toLowerCase() + g.t.slice(1) + '</b>.</p><div class="art center">' + P.svg + '</div>',
      steps: [
        { type: 'choice', label: 'Relationship:', q: 'As the ' + g.x.toLowerCase() + ' goes up, the ' + g.y.toLowerCase() + '…', cols: 1,
          opts: C.opts(lin ? 'Goes up too (direct)' : 'Goes down (inverse)', [{ h: lin ? 'Goes down (inverse)' : 'Goes up too (direct)', fb: 'Follow the line from left to right. Does it climb or drop?' }, { h: 'Stays the same', fb: 'A flat line would mean “stays the same.” This one isn’t flat.' }]),
          hint: 'Read left to right. A line that climbs = direct. A curve that drops = inverse.', why: lin ? 'It climbs: <b>direct</b>. A straight line through 0 means double one, double the other.' : 'It drops: <b>inverse</b>. Double one, the other is cut in half.' },
        { type: 'num', label: 'Read it:', q: 'What is the ' + g.y.toLowerCase() + ' when the ' + g.x.toLowerCase() + ' is <b>' + xi + ' ' + g.xu + '</b>?', unit: g.yu, ans: yv, tol: P.step * 0.3,
          fb: function (v) { return Math.abs(v - xi) < 1e-9 ? 'That’s the number you started with. Go UP from ' + xi + ' to the line, then LEFT to read the ' + g.y.toLowerCase() + '.' : ''; },
          hint: 'Find ' + xi + ' on the bottom. Go straight up to the line, then straight left. Each gridline on the side is ' + P.step + ' ' + g.yu + '.', why: 'At ' + xi + ' ' + g.xu + ', the line is at <b>' + yv + ' ' + g.yu + '</b>.<div class="art center">' + grPic(g, k, [xi, yv]).svg + '</div>' },
        { type: 'num', label: 'Work backward:', q: 'At what ' + g.x.toLowerCase() + ' is the ' + g.y.toLowerCase() + ' <b>' + yj + ' ' + g.yu + '</b>?', unit: g.xu, ans: xj, tol: g.xs * 0.3,
          hint: 'Find ' + yj + ' on the side. Go straight across to the line, then straight down.', why: '<b>' + xj + ' ' + g.xu + '</b>.<div class="art center">' + grPic(g, k, [xj, yj]).svg + '</div>' }],
      done: '<div class="final">' + (lin ? 'Direct' : 'Inverse') + ': at ' + xi + ' ' + g.xu + ', ' + yv + ' ' + g.yu + '</div><p class="labnote">Always read the axis labels and units first, then count what one gridline is worth.</p>' };
  }
  C.ACT_MGRAPH = {
    id: 'mgraph', title: 'Reading Graphs', icon: '📈', back: BACK, blurb: 'Direct or inverse? Read a value off the line, then work backward from a value.',
    example: function () { return graphProb(GR[0]); },
    make: function () { return graphProb(); },
    ref: '<details class="card help"><summary>Cheat sheet: reading graphs</summary><ul><li>Read the labels first: what is on the bottom (x) and the side (y), and in what units?</li><li>Count what one gridline is worth.</li><li>To read a value: up from the bottom to the line, then left to the side.</li><li>Climbing straight line through 0 → <b>direct</b> (V and T, mass and volume). Curve that drops → <b>inverse</b> (P and V).</li></ul></details>'
  };

  C.MATHKIT = ['msci', 'msig', 'mrearr', 'mdim', 'mtemp', 'mgraph'];
  /* which drills each chemistry activity's number steps use */
  C.MATHFOR = { gases: ['mtemp', 'mrearr'], density: ['mrearr', 'mgraph'], heat: ['mrearr'], hcurve: ['mrearr'], calor: ['mrearr'], moles: ['msci', 'mdim'], stoich: ['mdim'], ph: ['msci'],
    solcurves: ['mgraph', 'mrearr'], acids: ['mrearr'], avgmass: ['mrearr'], nuclear: ['mrearr'] };
  C.mathPage = function (stage) {
    var A = { msci: C.ACT_MSCI, msig: C.ACT_MSIG, mrearr: C.ACT_MREARR, mdim: C.ACT_MDIM, mtemp: C.ACT_MTEMP, mgraph: C.ACT_MGRAPH };
    stage.innerHTML = '<div class="card"><div class="levelhead"><a class="back" href="#/">↩ All Units</a><h2>🧮 Chemistry Math Toolkit</h2><span class="blurb">The math skills chemistry tests use over and over. Short drills, step by step. If a chemistry problem trips you up on the math, it will send you here.</span></div><div class="mk-tiles">' +
      C.MATHKIT.map(function (id) { var a = A[id], t = C.tallyOf(id); return '<a class="mk-tile" href="#/' + id + '"><span class="i">' + a.icon + '</span><span><b>' + a.title + '</b><small>' + a.blurb + '</small>' + (t[0] ? '<small>' + t[0] + ' solved · ★ ' + t[1] + '</small>' : '') + '</span></a>'; }).join('') + '</div></div>';
  };
})();

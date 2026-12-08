/* Adulting of the Day: activities, built from each lesson's settings (dev/adulting/SCHEMA.md), never one page per lesson.
   Acts.mount(el, act, H): H = { esc, md, spk } from app.js. Every activity gives feedback right away, explains why, and is never timed. */
(function () {
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var money2 = function (n) { return '$' + (+n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  var A = {};

  // Car insurance deductible: pick a plan, slide the repair cost.
  A.deductible = function (el, act, H) {
    var c = act.config || {}, plans = c.plans || [{ ded: 500, month: 150 }], max = c.repairMax || 6000, pi = Math.min(1, plans.length - 1), cost = c.repairStart || 2000;
    el.innerHTML = '<div class="saywrap" data-say><p style="margin:0">' + H.md(act.intro || '') + '</p>' + H.spk() + '</div>' +
      '<div class="warn" style="margin:10px 0" data-say><b>Made-up example prices, not real insurance quotes.</b> This assumes the damage is covered by your plan and within its limits. ' + H.spk(1) + '</div>' +
      '<h3 style="margin-top:14px">1. Pick a deductible</h3><div class="plans" role="group" aria-label="Deductible choices"></div>' +
      '<h3 style="margin-top:16px"><label for="rc-' + act.id + '">2. How much do the repairs cost?</label> <span class="rcv" style="color:var(--acc)"></span></h3>' +
      '<input type="range" id="rc-' + act.id + '" min="0" max="' + max + '" step="50" value="' + cost + '">' +
      '<div class="split" aria-hidden="true"><div class="you"></div><div class="ins"></div></div>' +
      '<div class="nums" aria-live="polite"></div>' +
      '<div class="saywrap" data-say style="margin-top:12px"><p class="sum" style="margin:0;font-weight:600"></p>' + H.spk() + '</div>' +
      '<h3 style="margin-top:18px">Compare all three for this repair</h3><div style="overflow-x:auto"><table class="t cmp"></table></div>';
    var P = el.querySelector('.plans'), R = el.querySelector('input[type=range]');
    function draw() {
      var p = plans[pi], you = Math.min(cost, p.ded), ins = Math.max(0, cost - p.ded), yr = p.month * 12;
      P.innerHTML = plans.map(function (x, i) { return '<button class="plan" aria-pressed="' + (i === pi) + '" data-i="' + i + '">' + money(x.ded) + ' deductible<small>' + money(x.month) + ' a month</small></button>'; }).join('');
      el.querySelector('.rcv').textContent = money(cost);
      var sp = el.querySelector('.split'), yp = cost ? you / cost * 100 : 100;
      sp.children[0].style.flex = '0 0 ' + yp + '%'; sp.children[0].textContent = you ? 'You ' + money(you) : '';
      sp.children[1].style.flex = '1 1 0'; sp.children[1].textContent = ins ? 'Insurance ' + money(ins) : '';
      el.querySelector('.nums').innerHTML =
        '<div class="num"><b style="color:var(--coral)">' + money(you) + '</b><span>You pay for the repair</span></div>' +
        '<div class="num"><b style="color:var(--good)">' + money(ins) + '</b><span>Insurance pays</span></div>' +
        '<div class="num"><b>' + money(yr) + '</b><span>Monthly payments for a year (' + money(p.month) + ' × 12)</span></div>' +
        '<div class="num"><b>' + money(yr + you) + '</b><span>Your whole year, with this repair</span></div>';
      el.querySelector('.sum').textContent = cost === 0 ? 'With no repairs, you only pay your monthly payments: ' + money(yr) + ' for the year.' :
        cost <= p.ded ? 'The repair (' + money(cost) + ') is not more than your ' + money(p.ded) + ' deductible, so you pay all of it and insurance pays nothing.' :
        'You pay your ' + money(p.ded) + ' deductible. Insurance pays the other ' + money(ins) + '.';
      var best = Math.min.apply(null, plans.map(function (x) { return x.month * 12 + Math.min(cost, x.ded); }));
      el.querySelector('.cmp').innerHTML = '<tr><th>Deductible</th><th class="r">You pay for repair</th><th class="r">Year of payments</th><th class="r">Whole year</th></tr>' + plans.map(function (x) {
        var t = x.month * 12 + Math.min(cost, x.ded); return '<tr' + (t === best ? ' style="font-weight:800"' : '') + '><td>' + money(x.ded) + '</td><td class="r">' + money(Math.min(cost, x.ded)) + '</td><td class="r">' + money(x.month * 12) + '</td><td class="r">' + money(t) + (t === best ? ' ✓ lowest' : '') + '</td></tr>';
      }).join('');
    }
    P.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) { pi = +b.dataset.i; draw(); } });
    R.addEventListener('input', function () { cost = +R.value; draw(); });
    draw();
  };

  // What Would You Do? Pick a choice; every choice explains itself. Try as many as you like.
  A.choice = function (el, act, H) {
    var c = act.config || {};
    el.innerHTML = '<div class="saywrap" data-say><p style="margin:0;font-size:1.1rem;font-weight:650">' + H.md(c.scenario || act.intro || '') + '</p>' + H.spk() + '</div>' +
      '<div class="choices">' + (c.choices || []).map(function (ch, i) { return '<div class="saywrap" data-say><button class="choice" data-i="' + i + '">' + H.esc(ch.text) + '</button>' + H.spk(1) + '</div>'; }).join('') + '</div><div class="fbx" aria-live="polite"></div>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.choice'); if (!b) return; var ch = c.choices[+b.dataset.i];
      b.classList.add(ch.good ? 'right' : 'wrong');
      el.querySelector('.fbx').innerHTML = '<div class="fb ' + (ch.good ? 'good' : 'bad') + ' saywrap" data-say><span>' + (ch.good ? '✓ Good choice. ' : '✗ Not the best choice. ') + H.md(ch.why || '') + '</span>' + H.spk(1) + '</div>';
      if (window.Speak && Speak.settings.autoflip) Speak.el(el.querySelector('.fbx .fb'));
    });
  };

  // Printable checklist (the glove-compartment accident checklist)
  A.checklist = function (el, act, H) {
    var c = act.config || {};
    el.innerHTML = '<div class="saywrap" data-say><h3 style="margin:0">' + H.esc(c.title || act.title) + '</h3>' + H.spk() + '</div>' +
      (act.intro ? '<p class="mute">' + H.md(act.intro) + '</p>' : '') +
      '<ul class="ckl">' + (c.items || []).map(function (t, i) { return '<li data-say><input type="checkbox" id="ck-' + act.id + i + '"><label for="ck-' + act.id + i + '" style="flex:1">' + H.md(t) + '</label>' + H.spk(1) + '</li>'; }).join('') + '</ul>' +
      (c.footer ? '<p class="mute" style="font-size:.9rem">' + H.md(c.footer) + '</p>' : '') +
      '<button class="btn pri noprint" type="button">🖨 Print this checklist</button>';
    el.querySelector('.btn').onclick = function () {
      el.closest('.act').classList.add('printme'); document.body.classList.add('print-one');
      setTimeout(function () { window.print(); document.body.classList.remove('print-one'); el.closest('.act').classList.remove('printme'); }, 50);
    };
  };

  // Read a sample pay stub: tap any line to learn what it means, then answer "find the line" questions.
  A.paystub = function (el, act, H) {
    var c = act.config || {}, rows = c.rows || [], qs = c.questions || [], qi = 0;
    el.innerHTML = (act.intro ? '<div class="saywrap" data-say><p style="margin:0">' + H.md(act.intro) + '</p>' + H.spk() + '</div>' : '') +
      '<p class="mute" style="font-size:.9rem">A made-up example pay stub. Tap any line to see what it means.</p>' +
      '<div class="stub"><div class="sh"><b>' + H.esc(c.employer || 'Employer') + '</b><span>' + H.esc(c.name || '') + '</span><span>' + H.esc(c.period || '') + '</span></div>' +
      rows.map(function (r, i) { return '<button class="line ' + (r.kind || '') + '" data-i="' + i + '"><span>' + H.esc(r.label) + '</span><span>' + (r.kind === 'tax' || r.kind === 'deduction' ? '−' : '') + money2(Math.abs(r.amount)) + '</span></button>'; }).join('') + '</div>' +
      '<div class="exp" aria-live="polite" style="margin-top:10px"></div>' +
      (qs.length ? '<div class="box" style="margin-top:14px"><h3>Find it on the stub</h3><div class="qq"></div></div>' : '');
    function showQ(msg) {
      var q = qs[qi], box = el.querySelector('.qq'); if (!box) return;
      box.innerHTML = q ? '<div class="saywrap" data-say><p style="margin:0;font-weight:700">' + (qi + 1) + ' of ' + qs.length + ': ' + H.esc(q.q) + '</p>' + H.spk(1) + '</div><p class="mute" style="font-size:.9rem;margin:4px 0 0">Tap the line on the pay stub.</p>' + (msg || '') :
        (msg || '') + '<p style="font-weight:700">🎉 You found them all.</p><button class="btn sm" type="button" data-again>Try again</button>';
    }
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-again]')) { qi = 0; showQ(''); return; }
      var b = e.target.closest('.line'); if (!b) return; var r = rows[+b.dataset.i];
      el.querySelectorAll('.line').forEach(function (x) { x.classList.toggle('sel', x === b); });
      el.querySelector('.exp').innerHTML = '<div class="box saywrap" data-say><span><b>' + H.esc(r.label) + ':</b> ' + H.md(r.explain || '') + '</span>' + H.spk(1) + '</div>';
      var q = qs[qi]; if (!q) return;
      if (r.label === q.answer) { qi++; showQ('<div class="fb good">✓ Yes! ' + H.md(q.why || '') + '</div>'); }
      else showQ('<div class="fb bad">Not that one. Read what it means above, then try another line.</div>');
    });
    showQ('');
  };

  // Understanding check (optional, never graded)
  A.check = function (el, qs, H) {
    el.innerHTML = qs.map(function (q, n) {
      return '<div class="q-item" data-n="' + n + '"><div class="saywrap" data-say><p style="margin:0;font-weight:750">' + H.esc(q.q) + '</p>' + H.spk(1) + '</div><div class="choices">' +
        q.choices.map(function (ch, i) { return '<div class="saywrap" data-say><button class="choice" data-i="' + i + '">' + H.esc(ch) + '</button>' + H.spk(1) + '</div>'; }).join('') + '</div><div class="fbx" aria-live="polite"></div></div>';
    }).join('');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.choice'); if (!b) return; var item = b.closest('.q-item'), q = qs[+item.dataset.n], ok = +b.dataset.i === q.answer;
      b.classList.add(ok ? 'right' : 'wrong');
      item.querySelector('.fbx').innerHTML = '<div class="fb ' + (ok ? 'good' : 'bad') + ' saywrap" data-say><span>' + (ok ? '✓ Right. ' : '✗ Not quite. Try again! ') + (ok ? H.md(q.why || '') : '') + '</span>' + H.spk(1) + '</div>';
    });
  };

  window.Acts = { mount: function (el, act, H) { (A[act.type] || function (e) { e.innerHTML = '<p class="mute">This activity type isn\'t built yet.</p>'; })(el, act, H); }, check: A.check };
})();

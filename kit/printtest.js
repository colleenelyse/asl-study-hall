/* asl.cool student kit: Print a practice test (2026-12-11). A printable multiple-choice test with new questions every time,
   and the answer key on its own page. First built for Car Care (printPage); this is the shared version every site can use.
   KPRINT.mount(el, o)
     o.title   e.g. 'AP Government practice test'
     o.units   [{ id, name, items: [{ q, c: [choices], a: right index, why, pic: image URL or html (optional), keep: true = don't shuffle choices }] }]
     o.back    ['#final', 'Final review']  where Return goes
     o.counts  question counts to offer (default [10, 20, 30, 40, 50]); o.count = the starting pick (default 20)
     o.unitWord  'Unit' (what to call a part, e.g. 'Section'); o.unitWords = its plural (default unitWord + 's')
     o.strings   (2026-12-11) words in another language: { key: text } for any key of S0 in mount ({n}, {t}, {w}, {ws}, {title} are filled in)
   The teacher (or student) picks the units and the number of questions. Choices are shuffled every time ("All of the above" stays last).
   Nothing is saved or sent anywhere. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h).replace(/<br\s*\/?>/gi, ' '); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var LAST = /^(all|none|both|neither) (of the above|of these|a and b|answers)|^(a|b) and (b|c)\b/i, LET = 'ABCDEFGH';
  function prep(it) {
    var idx = it.c.map(function (_, i) { return i; });
    if (!it.keep) { var pin = idx.filter(function (i) { return LAST.test(plain(it.c[i])); }); idx = shuffle(idx.filter(function (i) { return pin.indexOf(i) < 0; })).concat(pin); }
    return { q: it.q, pic: it.pic, why: it.why || (it.whys ? it.whys[it.a] : '') || '', c: idx.map(function (i) { return it.c[i]; }), a: idx.indexOf(it.a), u: it._u };
  }
  function ok(x) { return x && x.c && x.c.length > 1 && x.a >= 0 && x.a < x.c.length; }
  /* spread the questions over the chosen units (round robin), no repeats */
  function build(units, n) {
    var pools = units.map(function (u) { return shuffle(u.items.filter(ok).map(function (x) { var y = {}; for (var k in x) y[k] = x[k]; y._u = u.name; return y; })); }), out = [], seen = {};
    for (var r = 0; out.length < n; r++) {
      var any = false;
      pools.forEach(function (p) { if (out.length >= n || r >= p.length) return; any = true; var key = plain(p[r].q); if (seen[key]) return; seen[key] = 1; out.push(p[r]); });
      if (!any) break;
    }
    return shuffle(out).map(prep);
  }

  var CSS = '' +
    '.kt{--kt-card:var(--k-surface,var(--card,#1b1e3a));--kt-card2:var(--k-surface2,var(--card2,var(--bg2,#232749)));--kt-ink:var(--k-ink,var(--ink,#eef0fa));--kt-mute:var(--k-mute,var(--mute,#a4aaca));--kt-line:var(--k-line,var(--line,#353a62));' +
    '--kt-acc:var(--k-accent,var(--accent,var(--acc,var(--purple,#a685f2))));--kt-accink:var(--k-accent-ink,var(--accink,#140c2e));color:var(--kt-ink);max-width:1000px;margin:0 auto}' +
    '.kt-card{background:var(--kt-card);border:1px solid var(--kt-line);border-radius:16px;padding:18px;margin:0 0 14px}.kt h2{margin:0 0 6px;font-size:clamp(22px,3vw,28px)}.kt p{font-size:17px;line-height:1.5}' +
    '.kt fieldset{border:0;padding:0;margin:0 0 14px}.kt legend{font-weight:800;font-size:18px;margin:0 0 8px;padding:0}' +
    '.kt-units{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}.kt-units label,.kt-opt{display:flex;gap:10px;align-items:center;min-height:44px;padding:8px 12px;border:2px solid var(--kt-line);border-radius:10px;background:var(--kt-card2);cursor:pointer;font-size:16px;line-height:1.35}' +
    '.kt-units label:has(input:checked){border-color:var(--kt-acc)}.kt-units small{color:var(--kt-mute);margin-left:auto;white-space:nowrap;padding-left:6px}.kt input[type=checkbox],.kt input[type=radio]{width:20px;height:20px;flex:none;accent-color:var(--kt-acc)}' +
    '.kt-counts{display:flex;gap:8px;flex-wrap:wrap}.kt-counts label{display:flex;gap:6px;align-items:center;min-height:44px;padding:6px 14px;border:2px solid var(--kt-line);border-radius:10px;background:var(--kt-card2);cursor:pointer;font-weight:700}.kt-counts label:has(input:checked){border-color:var(--kt-acc)}' +
    '.kt-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}.kt-mute{color:var(--kt-mute);font-size:15px}' +
    '.kt-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:10px;font-weight:700;font-size:17px;line-height:1.2;font-family:inherit;text-decoration:none;cursor:pointer;border:2px solid var(--kt-line);background:transparent;color:var(--kt-ink)}' +
    '.kt-btn:hover{border-color:var(--kt-acc)}.kt-btn.pri{background:var(--kt-acc);border-color:var(--kt-acc);color:var(--kt-accink)}.kt-btn.ter{border-color:transparent;color:var(--kt-mute);padding-left:8px;padding-right:8px}.kt-btn.ter:hover{color:var(--kt-ink);text-decoration:underline}' +
    '.kt-btn:focus-visible,.kt label:focus-within{outline:3px solid var(--kt-acc);outline-offset:2px}.kt-link{background:none;border:0;color:var(--kt-ink);text-decoration:underline;cursor:pointer;font:inherit;padding:4px;min-height:32px}' +
    '.kt-err{color:var(--k-bad-ink,var(--badink,var(--bad,#f2668b)));font-weight:700}' +
    /* the paper: a white page on screen too, so what you see is what prints */
    '.kt-paper{background:#fff;color:#111;border-radius:6px;padding:36px 40px;box-shadow:0 2px 14px rgba(0,0,0,.25);font:15px/1.45 Georgia,"Times New Roman",serif;max-width:820px;margin:0 auto}' +
    '.kt-paper h1{font:700 22px/1.25 system-ui,sans-serif;margin:0 0 6px;color:#111}.kt-paper h2{font:700 20px/1.25 system-ui,sans-serif;margin:0 0 6px;color:#111}' +
    '.kt-lines{display:flex;gap:20px;flex-wrap:wrap;margin:10px 0;font:15px system-ui,sans-serif}.kt-lines>span>i{display:inline-block;border-bottom:1px solid #111;width:200px;height:1em;vertical-align:bottom}.kt-lines>span>i.s{width:110px}.kt-lines>span>i.x{width:50px}' +
    '.kt-inst{font:14px/1.45 system-ui,sans-serif;color:#333;margin:4px 0 14px;border-bottom:2px solid #111;padding-bottom:10px}' +
    '.kt-q{break-inside:avoid;page-break-inside:avoid;margin:0 0 14px}.kt-qt{display:flex;gap:8px}.kt-qn{font-weight:700;flex:none;min-width:26px}' +
    '.kt-q ul{list-style:none;margin:6px 0 0 34px;padding:0}.kt-q li{margin:3px 0;display:flex;gap:8px;align-items:baseline}.kt-q li>i{flex:none;width:13px;height:13px;border:1.5px solid #111;border-radius:50%;display:inline-block;transform:translateY(2px)}' +
    '.kt-pic{margin:6px 0 4px 34px}.kt-pic img,.kt-pic svg{max-width:300px;max-height:160px;width:auto}' +
    '.kt-pic .pgs{width:300px;margin:0}.kt-pic .pgi img,.kt-pic .pgi svg{max-width:none;max-height:none;width:100%}' +   /* labeled photo frames keep their shape (2026-12-14) */
    '.kt-key{break-before:page;page-break-before:always;margin-top:30px;border-top:2px dashed #999;padding-top:20px}.kt-kr{break-inside:avoid;page-break-inside:avoid;margin:0 0 8px;font-size:14px}.kt-kr .w{color:#333;margin-left:26px}' +
    '@media (max-width:640px){.kt-paper{padding:18px 14px}.kt-lines>span>i{width:140px}.kt-row .kt-btn{flex:1 1 auto}}' +
    '@media print{body.kt-on>*:not(#kt-print){display:none!important}body.kt-on{background:#fff!important;margin:0!important;padding:0!important}#kt-print .kt-paper{box-shadow:none;padding:0;max-width:none;border-radius:0}#kt-print .kt-key{border-top:0;margin-top:0;padding-top:0}' +
    '@page{margin:0.6in}}';
  function css() { if (document.getElementById('kt-css')) return; var s = document.createElement('style'); s.id = 'kt-css'; s.textContent = CSS; document.head.appendChild(s); }

  function doPrint(paperHtml) {
    var old = document.getElementById('kt-print'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'kt-print'; d.innerHTML = paperHtml; document.body.appendChild(d); document.body.classList.add('kt-on');
    var done = function () { document.body.classList.remove('kt-on'); d.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); setTimeout(function () { if (document.getElementById('kt-print') && !window.matchMedia('print').matches) done(); }, 1500); }, 50);
  }

  function mount(el, o) {
    css(); o = o || {};
    var S0 = { head: '🖨️ Print a practice test', none: 'There are no questions to print here yet', noneT: ' (or your teacher hasn’t opened them)', ret: 'Return to', intro: 'Pick what to put on it. You get <b>new questions every time</b>, with the answer key on its own page at the end.',
      which: 'Which {ws}?', all: 'Pick all', clear: 'Clear', nq: '{n} questions', howMany: 'How many questions?', keyH: 'Answer key', keyOn: 'Add the answer key on a separate page', whyOn: 'Explain each answer in the key', make: 'Make the test',
      fewer: 'These {ws} have {t} questions, so the test will have {t}.', from: '{n} questions from {t} in all.', pickOne: 'Pick at least one {w}.', every: 'Every {w}', name: 'Name:', date: 'Date:', score: 'Score:',
      inst: '{n} questions. Fill in the circle next to the best answer.', keyLast: ' The answer key is on the last page.', keyLasts: ' The answer key is on the last pages.', keyTitle: 'Answer key: {title}',
      ready: '{n} questions are ready. Check them below, then print. To save a PDF, choose <b>Save as PDF</b> in the print window.', print: '🖨️ Print', fresh: '🔀 New questions', edit: 'Change the choices' };
    var SS = o.strings || {};      // 2026-12-11: other languages (dmv in Spanish)
    function S(k, v) { var t = SS[k] != null ? SS[k] : S0[k]; for (var x in (v || {})) t = t.split('{' + x + '}').join(v[x]); return t; }
    var back = o.back || ['#', 'Home'], word = o.unitWord || 'Unit', units = (o.units || []).filter(function (u) { return u && u.items && u.items.filter(ok).length; });
    var counts = o.counts || [10, 20, 30, 40, 50], title = o.title || 'Practice test';
    var wv = { w: word.toLowerCase(), ws: (o.unitWords || word + 's').toLowerCase() };
    var ret = '<a class="kt-btn ter" href="' + esc(back[0]) + '">← ' + S('ret') + ' ' + esc(back[1]) + '</a>';
    if (!units.length) { el.innerHTML = '<div class="kt"><div class="kt-card"><h2>' + S('head') + '</h2><p>' + S('none') + (window.ASLF ? S('noneT') : '') + '.</p>' + ret + '</div></div>'; return; }
    var st = { on: units.map(function () { return true; }), n: o.count || 20, key: true, why: true };
    function total() { return units.reduce(function (t, u, i) { return t + (st.on[i] ? u.items.filter(ok).length : 0); }, 0); }
    function form() {
      el.innerHTML = '<div class="kt"><div class="kt-card"><h2>' + S('head') + '</h2><p>' + S('intro') + '</p>' +
        '<fieldset><legend>' + esc(S('which', wv)) + '</legend><div class="kt-row" style="margin:0 0 8px"><button type="button" class="kt-link" id="kt-all">' + S('all') + '</button><button type="button" class="kt-link" id="kt-none">' + S('clear') + '</button></div><div class="kt-units">' +
        units.map(function (u, i) { return '<label><input type="checkbox" data-u="' + i + '"' + (st.on[i] ? ' checked' : '') + '><span>' + esc(u.name) + '</span><small>' + S('nq', { n: u.items.filter(ok).length }) + '</small></label>'; }).join('') + '</div></fieldset>' +
        '<fieldset><legend>' + S('howMany') + '</legend><div class="kt-counts">' + counts.map(function (c) { return '<label><input type="radio" name="kt-n" value="' + c + '"' + (c === st.n ? ' checked' : '') + '>' + c + '</label>'; }).join('') + '</div></fieldset>' +
        '<fieldset><legend>' + S('keyH') + '</legend><label class="kt-opt" style="max-width:520px"><input type="checkbox" id="kt-key"' + (st.key ? ' checked' : '') + '><span>' + S('keyOn') + '</span></label>' +
        '<label class="kt-opt" style="max-width:520px;margin-top:8px"><input type="checkbox" id="kt-why"' + (st.why ? ' checked' : '') + '><span>' + S('whyOn') + '</span></label></fieldset>' +
        '<p class="kt-mute" id="kt-sum" aria-live="polite"></p><div class="kt-row"><button type="button" class="kt-btn pri" id="kt-make">' + S('make') + '</button>' + ret + '</div></div></div>';
      function sum() {
        var t = total(), s = el.querySelector('#kt-sum');
        s.className = t ? 'kt-mute' : 'kt-err';
        s.textContent = t ? (t < st.n ? S('fewer', { ws: wv.ws, t: t }) : S('from', { n: st.n, t: t })) : S('pickOne', wv);
        el.querySelector('#kt-make').disabled = !t;
      }
      [].forEach.call(el.querySelectorAll('[data-u]'), function (c) { c.onchange = function () { st.on[+c.getAttribute('data-u')] = c.checked; sum(); }; });
      [].forEach.call(el.querySelectorAll('[name=kt-n]'), function (r) { r.onchange = function () { st.n = +r.value; sum(); }; });
      el.querySelector('#kt-all').onclick = function () { st.on = st.on.map(function () { return true; }); form(); };
      el.querySelector('#kt-none').onclick = function () { st.on = st.on.map(function () { return false; }); form(); };
      el.querySelector('#kt-key').onchange = function () { st.key = this.checked; };
      el.querySelector('#kt-why').onchange = function () { st.why = this.checked; };
      el.querySelector('#kt-make').onclick = show;
      sum();
    }
    function paper(qs) {
      var picked = units.filter(function (u, i) { return st.on[i]; }).map(function (u) { return u.name; });
      var sub = picked.length === units.length ? S('every', wv) : picked.join(' · ');
      var test = '<h1>' + esc(title) + '</h1><div style="font:14px system-ui,sans-serif;color:#333">' + esc(sub) + '</div>' +
        '<div class="kt-lines"><span>' + S('name') + ' <i></i></span><span>' + S('date') + ' <i class="s"></i></span><span>' + S('score') + ' <i class="x"></i> / ' + qs.length + '</span></div>' +
        '<p class="kt-inst">' + S('inst', { n: qs.length }) + (st.key ? S(qs.length > 30 ? 'keyLasts' : 'keyLast') : '') + '</p>' +
        qs.map(function (q, k) {
          return '<div class="kt-q"><div class="kt-qt"><span class="kt-qn">' + (k + 1) + '.</span><div>' + q.q + '</div></div>' +
            (q.pic ? '<div class="kt-pic">' + (/^\s*</.test(q.pic) ? q.pic : '<img src="' + esc(q.pic) + '" alt="">') + '</div>' : '') +
            '<ul>' + q.c.map(function (c, j) { return '<li><i></i><b>' + LET[j] + '.</b> <span>' + c + '</span></li>'; }).join('') + '</ul></div>';
        }).join('');
      var key = st.key ? '<div class="kt-key"><h2>' + S('keyTitle', { title: esc(title) }) + '</h2><p class="kt-inst">' + esc(sub) + '</p>' + qs.map(function (q, k) {
        return '<div class="kt-kr"><b>' + (k + 1) + '. ' + LET[q.a] + '</b> (' + esc(plain(q.c[q.a])) + ')' + (st.why && q.why ? '<div class="w">' + esc(plain(q.why)) + '</div>' : '') + '</div>';
      }).join('') + '</div>' : '';
      return '<div class="kt-paper">' + test + key + '</div>';
    }
    function show() {
      var qs = build(units.filter(function (u, i) { return st.on[i]; }), st.n), html = paper(qs);
      el.innerHTML = '<div class="kt"><div class="kt-card"><h2>🖨️ ' + esc(title) + '</h2><p>' + S('ready', { n: qs.length }) + '</p>' +
        '<div class="kt-row"><button type="button" class="kt-btn pri" id="kt-print-btn">' + S('print') + '</button><button type="button" class="kt-btn" id="kt-new">' + S('fresh') + '</button><button type="button" class="kt-btn" id="kt-edit">' + S('edit') + '</button>' + ret + '</div></div>' + html + '</div>';
      el.querySelector('#kt-print-btn').onclick = function () { doPrint(html); };
      el.querySelector('#kt-new').onclick = show;
      el.querySelector('#kt-edit').onclick = form;
      setTimeout(function () { var b = el.querySelector('#kt-print-btn'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }, 120);
      window.scrollTo(0, 0);
    }
    form();
  }
  window.KPRINT = { mount: mount, build: build };
})();

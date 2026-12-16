/* asl.cool/apush — 2026-12-16: Historical evidence bank (Teacher Portal id 'evidence').
   Registers US.ACTS.evidence; routes: #evidence (all), #evidence/p5 (one period), #evidence/saved (my saved list).
   Data lives in ev1.js, ev2.js, ev3.js (US.EVD). Each entry: what happened, and how to use it as essay evidence. Filters: period, theme, argument, search, saved only.
   Progress: store.acts.evidence.saved (this device only). Plain ES5. */
(function () {
  window.US = window.US || {};
  var ID = 'evidence';
  function C() { return US.core; }
  function E(t) { return C().esc(t); }
  function on() { return !window.ASLF || window.ASLF.show(ID); }
  function open(p) { return C().unitOpen('u' + p); }

  var PER = { 1: '1491–1607', 2: '1607–1754', 3: '1754–1800', 4: '1800–1848', 5: '1844–1877', 6: '1865–1898', 7: '1890–1945', 8: '1945–1980', 9: '1980–present' };
  var TH = { nat: 'American and national identity', wxt: 'Work, exchange, and technology', geo: 'Geography and environment', mig: 'Migration and settlement', pce: 'Politics and power', wor: 'America in the world', arc: 'American and regional culture', soc: 'Social structures' };
  var AR = { gov: 'The government’s role grew', fed: 'Federal vs. state power', rights: 'Rights and democracy expanded', deny: 'Rights were denied or limited', reform: 'Reform and protest', econ: 'Economic change', land: 'Land and Native sovereignty', world: 'Expansion and foreign policy', back: 'Backlash and reaction', slav: 'Slavery and sectional conflict' };

  var F = { p: 0, th: '', ar: '', q: '', saved: false, quiz: false };
  var CSS = '.ev-chip{display:inline-block;margin:3px 4px 3px 0;padding:5px 11px;border-radius:999px;border:2px solid rgba(128,140,160,.5);background:transparent;color:inherit;font:inherit;cursor:pointer}.ev-chip[aria-pressed=true]{border-color:#6aa3e8;background:rgba(106,163,232,.22)}' +
    '.ev-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:8px 0}.ev-bar select,.ev-bar input[type=search]{font:inherit;padding:6px 8px;border-radius:8px;border:2px solid rgba(128,140,160,.5);background:transparent;color:inherit;max-width:100%}' +
    '.ev-card{margin:12px 0;padding:12px 14px;border-radius:12px;border:1px solid rgba(128,140,160,.4)}.ev-card h3{margin:0 0 2px}.ev-yr{font-size:.9em;opacity:.8}.ev-tag{display:inline-block;margin:6px 6px 0 0;padding:2px 9px;border-radius:999px;font-size:.8em;background:rgba(128,140,160,.18)}' +
    '.ev-use{margin:8px 0 0;padding:8px 10px;border-radius:8px;background:rgba(46,158,91,.14)}.ev-care{margin:8px 0 0;padding:8px 10px;border-radius:8px;background:rgba(224,160,40,.16)}.ev-star{float:right;border:2px solid rgba(128,140,160,.5);border-radius:10px;background:transparent;color:inherit;font:inherit;padding:2px 10px;cursor:pointer}.ev-star[aria-pressed=true]{border-color:#e0a028;background:rgba(224,160,40,.2)}';
  function css() { if (document.getElementById('act-ev-css')) return; var s = document.createElement('style'); s.id = 'act-ev-css'; s.textContent = CSS; document.head.appendChild(s); }

  function data() { return (US.EVD || []).filter(function (x) { return open(x.p); }); }
  function acts() { var s = C().store(); s.acts = s.acts || {}; var o = s.acts.evidence = s.acts.evidence || {}; o.saved = o.saved || {}; return o; }
  function isSaved(x) { return !!acts().saved[x.n]; }
  function toggleSave(x) { var o = acts(); if (o.saved[x.n]) delete o.saved[x.n]; else o.saved[x.n] = 1; C().save(); }
  function match(x) {
    if (F.p && x.p !== F.p) return false;
    if (F.th && x.th.indexOf(F.th) < 0) return false;
    if (F.ar && x.ar.indexOf(F.ar) < 0) return false;
    if (F.saved && !isSaved(x)) return false;
    if (F.q) { var h = (x.n + ' ' + x.yr + ' ' + x.what + ' ' + x.use).toLowerCase(); if (h.indexOf(F.q.toLowerCase()) < 0) return false; }
    return true;
  }

  function card(x, i) {
    var tags = x.th.map(function (t) { return '<span class="ev-tag">' + E(TH[t]) + '</span>'; }).join('') + x.ar.map(function (a) { return '<span class="ev-tag">💬 ' + E(AR[a]) + '</span>'; }).join('');
    var sv = isSaved(x);
    var use = F.quiz ? '<button class="btn ev-reveal" data-i="' + i + '">Show how to use it as evidence</button><div class="ev-use" id="ev-use' + i + '" hidden><b>How to use it:</b> ' + E(x.use) + '</div>' : '<div class="ev-use"><b>How to use it:</b> ' + E(x.use) + '</div>';
    return '<article class="ev-card"><button class="ev-star" data-i="' + i + '" aria-pressed="' + sv + '" aria-label="' + (sv ? 'Remove ' : 'Save ') + E(x.n) + (sv ? ' from my saved evidence' : ' to my saved evidence') + '">' + (sv ? '★ Saved' : '☆ Save') + '</button>' +
      '<h3>' + E(x.n) + '</h3><div class="ev-yr">' + E(x.yr) + ' · Period ' + x.p + '</div><p><b>What happened:</b> ' + E(x.what) + '</p>' + use +
      (x.care ? '<div class="ev-care"><b>Be careful:</b> ' + E(x.care) + '</div>' : '') + '<div>' + tags + '</div></article>';
  }

  var LIST = [];
  function drawList() {
    var all = data(); LIST = all.filter(match);
    var box = document.getElementById('ev-list'); if (!box) return;
    box.innerHTML = '<p class="small" role="status" aria-live="polite">' + LIST.length + ' of ' + all.length + ' pieces of evidence' + (F.saved ? ' (saved only)' : '') + '</p>' +
      (LIST.length ? LIST.map(card).join('') : '<p>Nothing matches. Try clearing a filter' + (F.saved ? ' or save some evidence with the ☆ button' : '') + '.</p>');
    [].forEach.call(box.querySelectorAll('.ev-star'), function (b) { b.onclick = function () { toggleSave(LIST[+b.dataset.i]); var pos = window.pageYOffset; drawList(); window.scrollTo(0, pos); }; });
    [].forEach.call(box.querySelectorAll('.ev-reveal'), function (b) { b.onclick = function () { document.getElementById('ev-use' + b.dataset.i).hidden = false; b.hidden = true; }; });
  }

  function page(rest) {
    var c = C(), a0 = rest && rest[0];
    F = { p: 0, th: '', ar: '', q: '', saved: false, quiz: false };
    if (a0 === 'saved') F.saved = true; else if (/^p[1-9]$/.test(a0 || '')) F.p = +a0.charAt(1);
    var intro = 'Good evidence is specific. Name the example, say what happened, and then explain how it proves your claim. Filter by period, theme, or the argument you want to make. Tap ☆ to save what you want to use.';
    var pbtn = '<button class="ev-chip" data-p="0" aria-pressed="' + (F.p === 0) + '">All periods</button>';
    for (var p = 1; p <= 9; p++) if (open(p)) pbtn += '<button class="ev-chip" data-p="' + p + '" aria-pressed="' + (F.p === p) + '">' + p + ' · ' + PER[p] + '</button>';
    function opts(map) { return Object.keys(map).map(function (k) { return '<option value="' + k + '">' + E(map[k]) + '</option>'; }).join(''); }
    c.page(['#acts', 'Explore history'], '<div class="card"><h2>🗂️ Historical evidence bank</h2><p class="lead">' + intro + ' ' + c.sayBtn(intro) + '</p>' +
      '<div role="group" aria-label="Period">' + pbtn + '</div>' +
      '<div class="ev-bar"><label>Theme <select id="ev-th"><option value="">All themes</option>' + opts(TH) + '</select></label>' +
      '<label>Argument <select id="ev-ar"><option value="">Any argument</option>' + opts(AR) + '</select></label>' +
      '<label>Search <input type="search" id="ev-q" placeholder="Try “Dawes” or “tax”"></label></div>' +
      '<div class="ev-bar"><label class="ck"><input type="checkbox" id="ev-sv"' + (F.saved ? ' checked' : '') + '> <span>Saved only</span></label>' +
      '<label class="ck"><input type="checkbox" id="ev-qz"> <span>Practice mode: hide “How to use it” until I tap</span></label>' +
      '<button class="btn" id="ev-pr">🖨️ Print this list</button></div>' +
      '<div id="ev-list"></div></div>');
    [].forEach.call(document.querySelectorAll('.ev-chip'), function (b) {
      b.onclick = function () { F.p = +b.dataset.p; [].forEach.call(document.querySelectorAll('.ev-chip'), function (z) { z.setAttribute('aria-pressed', z === b ? 'true' : 'false'); }); drawList(); };
    });
    document.getElementById('ev-th').onchange = function () { F.th = this.value; drawList(); };
    document.getElementById('ev-ar').onchange = function () { F.ar = this.value; drawList(); };
    document.getElementById('ev-q').oninput = function () { F.q = this.value.trim(); drawList(); };
    document.getElementById('ev-sv').onchange = function () { F.saved = this.checked; drawList(); };
    document.getElementById('ev-qz').onchange = function () { F.quiz = this.checked; drawList(); };
    document.getElementById('ev-pr').onclick = function () { window.print(); };
    drawList();
  }

  US.ACTS = US.ACTS || {};
  US.ACTS[ID] = {
    icon: '🗂️', name: 'Historical evidence bank', sub: 'Find specific examples for your essays, with how to use each one', units: [],
    route: function (rest) {
      css();
      if (!on()) { C().page(['#acts', 'Explore history'], '<div class="card">Your teacher hasn’t opened this yet.</div>'); return; }
      page(rest);
    },
    unitLinks: function (u) {
      if (!on() || !open(u)) return [];
      var n = (US.EVD || []).filter(function (x) { return x.p === u; }).length;
      return n ? [{ href: '#evidence/p' + u, icon: '🗂️', name: 'Historical evidence bank', sub: n + ' essay examples for this period' }] : [];
    }
  };
})();

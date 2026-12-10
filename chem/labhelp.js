/* asl.cool/chem: the same three helpers on every lab (2026-12-10).
   1. 🔮 Predict first: a question before the lab starts (the lab stays dimmed until you guess or skip). After playing,
      "Was I right?" shows the answer and why. Remembered in this browser (aslcool-chem-pred), so it only blocks the first visit.
   2. Hint ladder: every lab "Show me how" button gets a 💡 Hint button before it: 1st tap = Nudge (what to look at),
      2nd tap = Rule (which idea or formula), then "Show me how" is the worked step.
   3. ⚠️ Where the model breaks: one line added to the bottom of every mapping table (or a small card if the lab has none).
   Data: C.LABHELP[labId] = { breaks, predict: {q, right, wrongs:[{h, fb}], why}, hints: [{match, nudge, rule}] } (labhelp-data.js). */
(function () {
  'use strict';
  var C = window.Chem, PKEY = 'aslcool-chem-pred', obs = null;
  var CSS = '<style id="lhCss">.predcard{background:linear-gradient(135deg,#2a1f5c,#1e2f5c);border:2px solid #8a5ee8;border-radius:14px;padding:12px 14px;margin:10px 0 14px}.predcard h3{margin:0 0 6px;font-size:17px}' +
    '.predcard .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.predcard .choices .btn{flex:1 1 220px;text-align:left}.predcard .skip{font-size:13.5px;margin-top:8px;display:inline-block;background:none;border:0;color:#a4aaca;text-decoration:underline;cursor:pointer;padding:0}' +
    '.predcard .mine{margin-top:6px}.predcard .rev{margin-top:8px;padding:8px 10px;border-radius:10px;background:#181c3a}.predcard.small{padding:8px 12px}' +
    '.predlock>*:not(.levelhead):not(.predcard){opacity:.28;pointer-events:none;filter:grayscale(.6);user-select:none}' +
    '.hlbtn{margin-right:6px}.hlbox{margin-top:8px;padding:8px 10px;border-radius:10px;background:#1c2246;border-left:4px solid #f5c537;font-size:15px}.hlbox p{margin:4px 0}.hlbox b{color:#f5c537}' +
    'table.map tr.mbreak td{background:#2b2238;color:#f3e8ff}.mbcard{margin-top:12px;font-size:15px;border-left:4px solid #f2668b}</style>';
  function css() { if (!document.getElementById('lhCss')) document.head.insertAdjacentHTML('beforeend', CSS); }
  function preds() { try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) { return {}; } }
  function savePred(id, v) { var p = preds(); p[id] = v; try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) {} }
  function breakRow(t) { return '<tr class="mbreak"><td colspan="9">⚠️ <b>Where the model breaks:</b> ' + t + '</td></tr>'; }

  function predictCard(card, id, P) {
    var head = card.querySelector('.levelhead'); if (!head || card.querySelector('.predcard')) return;
    var all = [{ h: P.right, ok: true }].concat(P.wrongs), mine = preds()[id];
    var box = document.createElement('div'); box.className = 'predcard'; head.insertAdjacentElement('afterend', box);
    function reveal() {
      var pick = all.filter(function (o) { return o.h === mine; })[0], r = box.querySelector('.rev');
      r.innerHTML = (pick && pick.ok ? '✅ <b>You were right!</b> ' : pick ? '❌ <b>Not quite.</b> ' + (pick.fb || '') + ' ' : '') + '<br><b>Answer:</b> ' + P.right + '<br>' + P.why;
    }
    function after(first) {
      card.classList.remove('predlock');
      box.className = 'predcard small';
      box.innerHTML = '<div class="mine">🔮 ' + (mine ? 'Your prediction: <b>' + mine + '</b>' : 'Predict first: ' + P.q) + '</div><button class="btn small" data-rv>' + (mine ? 'Was I right?' : 'Show the answer') + '</button><div class="rev" hidden></div>';
      box.querySelector('[data-rv]').onclick = function () { var r = box.querySelector('.rev'); r.hidden = !r.hidden; if (!r.hidden) reveal(); };
      if (first) C.toast(mine ? '🔮 Locked in. Now try the lab and see if you’re right!' : 'Okay, go ahead and try the lab.');
    }
    if (mine !== undefined) return after(false);
    card.classList.add('predlock');
    box.innerHTML = '<h3>🔮 Predict first</h3><div>' + P.q + '</div><div class="choices">' + C.shuffle(all.slice()).map(function (o) { return '<button class="btn" data-h="' + C.esc(o.h) + '">' + o.h + '</button>'; }).join('') + '</div>' +
      '<button class="skip" data-skip>Skip, just show me the lab</button><p class="testnote" style="margin:6px 0 0">A guess is fine. There is no score: you’ll check it after you try the lab.</p>';
    box.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { mine = b.getAttribute('data-h'); savePred(id, mine); after(true); }; });
    box.querySelector('[data-skip]').onclick = function () { mine = ''; savePred(id, ''); after(true); };
  }

  function ladder(btn, H) {
    if (btn.previousElementSibling && btn.previousElementSibling.classList.contains('hlbtn')) return;
    /* the nearest box around the button whose text names one kind of question (stops at the lab card) */
    var e = null, ctx = btn.parentElement;
    while (ctx && !e) {
      var txt = (ctx.textContent || '').toLowerCase();
      H.forEach(function (x) { if (!e && x.match && txt.indexOf(x.match.toLowerCase()) >= 0) e = x; });
      if (ctx.classList.contains('card') || ctx.classList.contains('qbox')) break;
      ctx = ctx.parentElement;
    }
    if (!e) e = H.filter(function (x) { return !x.match; })[0]; if (!e) return;
    var hb = document.createElement('button'); hb.className = 'btn small hlbtn'; hb.type = 'button'; hb.textContent = '💡 Hint';
    btn.insertAdjacentElement('beforebegin', hb);
    var lvl = 0;
    hb.onclick = function () {
      var host = btn.closest('.choices') || btn.parentElement, box = host.parentElement.querySelector(':scope > .hlbox');
      if (!box) { box = document.createElement('div'); box.className = 'hlbox'; host.insertAdjacentElement('afterend', box); }
      lvl++;
      if (lvl === 1) { box.innerHTML = '<p><b>💡 Nudge:</b> ' + e.nudge + '</p>'; hb.textContent = '📏 Another hint'; }
      else { box.innerHTML = '<p><b>💡 Nudge:</b> ' + e.nudge + '</p><p><b>📏 Rule:</b> ' + e.rule + '</p><p class="testnote" style="margin:4px 0 0">Still stuck? <b>? Show me how</b> walks through it.</p>'; hb.remove(); btn.classList.remove('glow'); void btn.offsetWidth; btn.classList.add('glow'); }
    };
  }

  function decorate(stage, id, H) {
    var c0 = stage.querySelector('.card'); if (H.predict && c0 && !c0.querySelector('.predcard')) predictCard(c0, id, H.predict);
    if (H.breaks) {
      var tabs = stage.querySelectorAll('table.map');
      tabs.forEach(function (t) { if (!t.querySelector('tr.mbreak') && !/Where the model breaks/.test(t.textContent)) (t.tBodies[0] || t).insertAdjacentHTML('beforeend', breakRow(H.breaks)); });
      var card = stage.querySelector('.card'), mb = stage.querySelector('.mbcard');
      if (tabs.length && mb) mb.remove();
      if (!tabs.length && card && !stage.querySelector('.mbcard') && !/Where the model breaks/.test(stage.textContent)) card.insertAdjacentHTML('afterend', '<div class="card mbcard">⚠️ <b>Where the model breaks:</b> ' + H.breaks + '</div>');
    }
    if (H.hints && H.hints.length) stage.querySelectorAll('.showhow:not([data-how])').forEach(function (b) { ladder(b, H.hints); });
  }

  /* the router calls this for every page-style activity (labs and special pages) */
  C.labOpened = function (id) { try { return !!(JSON.parse(localStorage.getItem('aslcool-chem-labs') || '{}')[id]); } catch (e) { return false; } };
  C.labOpen = function (stage, a) {
    if (obs) { obs.disconnect(); obs = null; }
    var r = a.page(stage), H = C.LABHELP && C.LABHELP[a.id];
    if (a.lab && a.id) { try { var ol = JSON.parse(localStorage.getItem('aslcool-chem-labs') || '{}'); ol[a.id] = 1; localStorage.setItem('aslcool-chem-labs', JSON.stringify(ol)); } catch (e) {} }
    if (a.lab && a.id && C.placeSave) C.placeSave({ id: a.id, h: location.hash, t: a.title, i: a.icon, u: a.unit ? a.unit[0] : null, lab: 1 }); /* Continue Learning */
    if (!H || !a.lab) return r;
    css();
    decorate(stage, a.id, H);
    var busy = false, hash = location.hash;
    obs = new MutationObserver(function () {
      if (location.hash !== hash) { obs.disconnect(); obs = null; return; }
      if (busy) return; busy = true;
      try { decorate(stage, a.id, H); } finally { busy = false; }
    });
    obs.observe(stage, { childList: true, subtree: true });
    return r;
  };
  C.labHelpReset = function () { try { localStorage.removeItem(PKEY); } catch (e) {} };
})();

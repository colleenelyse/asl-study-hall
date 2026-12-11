/* asl.cool/chem: Test Day Mode (2026-12-10). A practice test from the units a student picks: no hints, no "Show me how",
   one try per step, and no right/wrong until the end (C.flow with o.test). No timer. Then a results page: score, each
   unit, every question with ✅/❌, "Show me how" on each miss (the exact same problem, worked step by step), and links to
   practice. Missed questions go to My Missed Questions. Settings and the last 8 scores stay in this browser only
   (localStorage aslcool-chem-testday). Chem Prep skips the ⚡ Accel-only skills; Chem Accel adds them. */
(function () {
  'use strict';
  var C = window.Chem;
  var KEY = 'aslcool-chem-testday', st = {};
  function load() { try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; } if (!st.units) st.units = [1, 2, 3, 4]; if (!st.n) st.n = 10; if (st.accel == null && C.track()) st.accel = C.track() === 'accel'; if (!st.hist) st.hist = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var SKIP = { ptable: 1, elcards: 1, labcards: 1, polycards: 1, balance: 1 };
  /* every skill a unit can test: Semester 1 uses the Final Review's skill list (one mode of one activity each) */
  function pool(u, accel) {
    var out = [], U = (C.UNITS || []).filter(function (x) { return x.n === u; })[0], A = C.A || {};
    if (u <= 4 && C._fr) C._fr.SK.forEach(function (s) { if (s[0] === u && (accel || !s[5]) && C['ACT_' + s[3]]) out.push({ name: s[2], act: C['ACT_' + s[3]], gen: function () { return C._fr.gen(s); } }); });
    if (U && u > 4) U.acts.forEach(function (a) {
      var x = A[a[0]]; if (!x || x.lab || SKIP[a[0]] || typeof x.make !== 'function') return;
      if (a[2] && !accel) return;
      if (u > 4 || a[2]) out.push({ name: x.title, act: x, gen: function () { return x.make(); } });
      if (accel && x.accelMake) out.push({ name: x.title + ' ⚡', act: x, gen: function () { return x.accelMake(); } });
    });
    if (C.ACT_DETECT && C.DETECT_UNITS && C.DETECT_UNITS.indexOf(u) >= 0) out.push({ name: '🔎 Find the mistake (Unit ' + u + ')', act: C.ACT_DETECT, gen: function () { return C.ACT_DETECT.makeMode(u); } });
    var seen = {}; return out.filter(function (o) { var k = o.name; if (seen[k]) return false; seen[k] = 1; return true; });
  }
  function openSel() { return st.units.filter(function (u) { return C.unitOpen(u); }); } /* 2026-12-11: closed units are skipped */
  function build() {
    var units = openSel().sort(function (a, b) { return a - b; }), list = [], used = {};
    for (var i = 0; i < st.n; i++) {
      var u = units[i % units.length], P = pool(u, st.accel);
      if (!P.length) continue;
      var fresh = P.filter(function (o) { return !used[o.name]; }); if (!fresh.length) fresh = P;
      var pick = C.pick(fresh); used[pick.name] = 1; list.push({ u: u, sk: pick });
    }
    return C.shuffle(list);
  }
  var CSS = '<style>.tdu{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}.tdu .chipbtn{min-width:46px}.tdrow{margin:12px 0}.tdrow h3{margin:0 0 6px;font-size:16px}' +
    '.tdgo{font-size:18px;padding:14px 22px}.tdhist{font-size:14px;color:var(--muted,#a4aaca);margin-top:14px}.tdhist span{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:3px 10px;margin:3px 4px 0 0}' +
    '.tdbar{display:flex;gap:4px;margin:6px 0 12px}.tdbar i{flex:1;height:8px;border-radius:8px;background:#3a4170}.tdbar i.on{background:#8a5ee8}.tdbar i.cur{background:#f5c537}' +
    '.tdscore{text-align:center;margin:6px 0 10px}.tdscore .big{font-size:46px;font-weight:900;line-height:1.1}.tdunits{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin:10px 0}' +
    '.tdunit{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:8px 10px;font-size:14.5px}.tdunit .m{height:8px;border-radius:8px;background:#3a4170;margin-top:6px;overflow:hidden}.tdunit .m i{display:block;height:100%;background:#86efac}' +
    '.tdq{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin-bottom:8px}.tdq .top{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.tdq .top b{flex:1 1 200px}.tdq .rv{margin-top:8px}' +
    '.testnote{font-size:13px;color:var(--muted,#a4aaca);margin:8px 0 0}.dstep.tstep{border-left-color:#8a5ee8;background:rgba(138,94,232,.12)}</style>';
  function setup(stage) {
    load();
    var h = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/">↩ All Units</a><h2>📝 Test Day Mode</h2><span class="blurb">A practice test, like the real one: no hints, one try on each step, and you find out how you did at the end. No timer.</span></div>';
    [1, 2].forEach(function (sem) {
      h += '<div class="tdrow"><h3>Semester ' + sem + ' units</h3><div class="tdu">' + (C.UNITS || []).filter(function (u) { return u.sem === sem && C.unitOpen(u.n); }).map(function (u) {
        return '<button class="chipbtn' + (st.units.indexOf(u.n) >= 0 ? ' on' : '') + '" data-u="' + u.n + '" aria-pressed="' + (st.units.indexOf(u.n) >= 0) + '" title="' + C.esc(u.name) + '">' + u.n + ' · ' + C.esc(u.name) + '</button>'; }).join('') + '</div></div>';
    });
    h += '<div class="tdrow"><h3>How many questions?</h3><div class="tdu" id="tdN">' + [5, 10, 15, 20].map(function (n) { return '<button class="chipbtn' + (st.n === n ? ' on' : '') + '" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div></div>' +
      '<div class="tdrow"><h3>My class</h3><div class="tdu" id="tdA"><button class="chipbtn' + (!st.accel ? ' on' : '') + '" data-a="0">Chem Prep</button><button class="chipbtn' + (st.accel ? ' on' : '') + '" data-a="1">⚡ Chem Accel (adds the Accel skills)</button></div></div>' +
      '<div class="actions left"><button class="btn primary tdgo" id="tdGo">Start the test →</button></div><div class="fb" id="tdFb"></div>';
    if (st.hist.length) h += '<div class="tdhist">Your last tests: ' + st.hist.map(function (x) { return '<span>' + new Date(x.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' · Units ' + x.units.join(', ') + ' · <b>' + Math.round(x.right / x.total * 100) + '%</b></span>'; }).join('') + ' <button class="btn small" id="tdClr">Clear</button></div>';
    h += '<p class="testnote">🔒 Your scores are saved only in this browser. Nothing is sent anywhere.</p></div>';
    stage.innerHTML = h;
    stage.querySelectorAll('[data-u]').forEach(function (b) { b.onclick = function () { var u = +b.dataset.u, i = st.units.indexOf(u); if (i >= 0) st.units.splice(i, 1); else st.units.push(u); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', String(i < 0)); save(); }; });
    stage.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { st.n = +b.dataset.n; save(); stage.querySelectorAll('[data-n]').forEach(function (y) { y.classList.toggle('on', y === b); }); }; });
    stage.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { st.accel = b.dataset.a === '1'; save(); stage.querySelectorAll('[data-a]').forEach(function (y) { y.classList.toggle('on', y === b); }); }; });
    var clr = stage.querySelector('#tdClr'); if (clr) clr.onclick = function () { if (window.confirm('Clear your saved test scores? This cannot be undone.')) { st.hist = []; save(); setup(stage); } };
    stage.querySelector('#tdGo').onclick = function () {
      if (!openSel().length) { var f = stage.querySelector('#tdFb'); f.className = 'fb show warn'; f.innerHTML = (C.UNITS || []).some(function (u) { return C.unitOpen(u.n); }) ? 'Pick at least one unit.' : C.NONE_OPEN; return; }
      run(stage, build());
    };
  }
  function run(stage, qs) {
    var qi = 0, res = [];
    stage.innerHTML = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/testday">← Leave the test</a><h2>📝 Test Day</h2><span class="blurb" id="tdWhere"></span></div><div class="tdbar" aria-hidden="true">' + qs.map(function () { return '<i></i>'; }).join('') + '</div><div class="probbox"></div>' +
      '<div class="actions left"><button class="btn small" id="tdEnd">Finish the test now</button></div></div>';
    var box = stage.querySelector('.probbox'), where = stage.querySelector('#tdWhere'), bars = stage.querySelectorAll('.tdbar i');
    stage.querySelector('#tdEnd').onclick = function () { if (window.confirm('Finish now? Questions you have not answered will not count.')) results(stage, res); };
    function next() {
      if (qi >= qs.length) return results(stage, res);
      var q = qs[qi], p = null;
      try { p = q.sk.gen(); } catch (e) { p = null; }
      if (!p || !p.steps || !p.steps.length) { qi++; return next(); }
      bars.forEach(function (b, i) { b.className = i < qi ? 'on' : i === qi ? 'cur' : ''; });
      where.innerHTML = 'Question <b>' + (qi + 1) + ' of ' + qs.length + '</b> · Unit ' + q.u;
      C.flow(box, p, { test: true, nextLabel: qi === qs.length - 1 ? 'See how I did →' : 'Next question →',
        onDone: function (r) { res.push({ u: q.u, name: q.sk.name, act: q.sk.act, p: p, r: r }); },
        onNext: function () { qi++; next(); try { stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} } });
    }
    next();
  }
  function results(stage, res) {
    load();
    var right = 0, total = 0, full = 0, byU = {};
    res.forEach(function (x) { right += x.r.right; total += x.r.total; if (x.r.right === x.r.total) full++; var b = byU[x.u] = byU[x.u] || [0, 0]; b[0] += x.r.right; b[1] += x.r.total; if (x.r.right < x.r.total) C.missAdd(x.p, 'testday'); });
    if (!total) { setup(stage); return; }
    var pct = Math.round(right / total * 100), units = Object.keys(byU).map(Number).sort(function (a, b) { return a - b; });
    st.hist = [{ at: Date.now(), units: units, right: right, total: total }].concat(st.hist).slice(0, 8); save();
    var msg = pct >= 90 ? 'Ready for the real thing! 🎉' : pct >= 75 ? 'Solid. Review the ones you missed below.' : pct >= 50 ? 'Getting there. Use “Show me how” on each miss, then practice those skills.' : 'This is what practice is for. Start with the misses below, one at a time.';
    var h = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/testday">← Test Day</a><h2>📝 How I did</h2><span class="blurb">' + msg + '</span></div>' +
      '<div class="tdscore"><div class="big">' + pct + '%</div>' + right + ' of ' + total + ' steps right · ' + full + ' of ' + res.length + ' questions with every step right</div><div class="tdunits">' +
      units.map(function (u) { var b = byU[u], U = (C.UNITS || []).filter(function (x) { return x.n === u; })[0]; return '<div class="tdunit"><b>Unit ' + u + (U ? ': ' + C.esc(U.name) : '') + '</b> · ' + b[0] + ' of ' + b[1] + '<div class="m"><i style="width:' + Math.round(b[0] / b[1] * 100) + '%"></i></div></div>'; }).join('') + '</div><h3>Every question</h3>';
    res.forEach(function (x, i) {
      var ok = x.r.right === x.r.total, id = x.act && x.act.id;
      h += '<div class="tdq"><div class="top"><span aria-hidden="true">' + (ok ? '✅' : '❌') + '</span><b>' + (i + 1) + '. ' + C.esc(x.name) + ' <span style="font-weight:600;font-size:13px;opacity:.8">· Unit ' + x.u + ' · ' + x.r.right + ' of ' + x.r.total + ' steps</span><span class="sr">' + (ok ? ' (all right)' : ' (missed a step)') + '</span></b>' +
        '<button class="btn small" data-rv="' + i + '">' + (ok ? '👀 See it worked out' : '? Show me how') + '</button>' + (!ok && id ? '<a class="btn small" href="#/' + id + '">✏️ Practice this skill</a>' : '') + '</div><div class="rv" id="tdRv' + i + '"></div></div>';
    });
    h += '<div class="actions"><button class="btn primary" id="tdAgain">📝 New test, same units</button><a class="btn" href="#/testday">Change units</a>' + (full < res.length ? '<a class="btn good" href="#/missed">🔁 My Missed Questions</a>' : '') + '</div>' +
      (full < res.length ? '<p class="testnote">The questions you missed were added to 🔁 My Missed Questions, so you can try the exact same ones again later.</p>' : '') + '</div>';
    stage.innerHTML = h;
    stage.querySelector('#tdAgain').onclick = function () { run(stage, build()); };
    stage.querySelectorAll('[data-rv]').forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.rv, el = stage.querySelector('#tdRv' + i);
        if (el.innerHTML) { el.innerHTML = ''; return; }
        var x = res[i], p = x.p._gen ? C.replay(x.p._gen) : null;
        if (!p) { el.innerHTML = '<p class="testnote">This one can’t be shown again.</p>'; return; }
        var given = x.r.results.map(function (r, k) { return '<li>Step ' + (k + 1) + ': you answered <b>' + r.given + '</b> ' + (r.ok ? '✅' : '❌') + '</li>'; }).join('');
        el.innerHTML = '<ul class="testnote" style="margin:6px 0 8px 18px">' + given + '</ul><div class="probbox"></div>';
        C.flow(el.querySelector('.probbox'), p, { example: true, nextLabel: 'Close', onNext: function () { el.innerHTML = ''; } });
      };
    });
    if (pct >= 90) C.confetti();
  }
  C.pageTestDay = function (stage) { setup(stage); };
})();

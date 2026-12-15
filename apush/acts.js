/* asl.cool/apush — 2026-12-13: interactive activities hub (#acts) and the History passport (#passport).
   Each activity file (maps.js, chains.js, first.js, detective.js, decide.js, charts.js, elect.js) registers US.ACTS[id] = { icon, name, sub, units, route(rest), unitLinks(u) }.
   app.js routes #<id>/... to US.ACTS[id].route(rest). Teacher Portal ids = the activity ids + 'passport' (features.json).
   Passport: one stamp per period (read every lesson + 70% or better on a quiz for that period), a gold seal at 90%, and a sticker for each activity tried.
   Saved in the browser only (store.passport). Plain ES5. */
(function () {
  US.ACTS = US.ACTS || {};
  var ORDER = ['maps', 'elect', 'chains', 'first', 'detective', 'decide', 'charts'];
  function C() { return US.core; }
  function E(t) { return C().esc(t); }
  function on(id) { return !window.ASLF || window.ASLF.show(id); }
  function list() { return ORDER.concat(Object.keys(US.ACTS).filter(function (k) { return ORDER.indexOf(k) < 0; })).filter(function (id) { return US.ACTS[id] && on(id); }); }
  function tried(id) { var a = (C().store().acts || {})[id]; return !!(a && (typeof a !== 'object' || Object.keys(a).length)); }

  function tiles() {
    return list().map(function (id) { var a = US.ACTS[id]; return { href: '#' + id, icon: a.icon, name: E(a.name), sub: E(a.sub) }; });
  }
  function tileHtml(t) { return '<a class="act" href="' + t.href + '"><span class="ai">' + t.icon + '</span><span><div class="an">' + t.name + '</div><div class="ap">' + t.sub + '</div></span></a>'; }
  function hub() {
    var c = C(), t = 'Hands-on ways to learn U.S. history: watch maps change, call elections, link causes to effects, investigate real sources, and face the choices real leaders faced.';
    var ts = tiles();
    c.page(['#', 'Home'], '<div class="card"><h2>✨ Explore history</h2><p class="lead">' + t + ' ' + c.sayBtn(t) + '</p>' +
      (ts.length ? ts.map(tileHtml).join('') : '<p>Your teacher hasn’t opened these yet.</p>') +
      (on('passport') ? '<p class="small" style="margin-top:12px"><a href="#passport">🛂 See my History passport →</a></p>' : '') + '</div>');
  }
  function unitLinks(u) {
    var out = [];
    list().forEach(function (id) { var a = US.ACTS[id]; if (a.unitLinks) { try { out = out.concat(a.unitLinks(u) || []); } catch (e) { console.error(e); } } });
    return out;
  }

  /* ---------- passport ---------- */
  var CSS = '.pp-book{background:linear-gradient(160deg,#1d3557,#16263f);border-radius:18px;padding:18px;color:#f6efe0;box-shadow:0 8px 24px rgba(0,0,0,.18)}' +
    '.pp-book h2{color:#f6efe0;margin:0 0 4px}.pp-book .lead{color:#e9dfc8}' +
    '.pp-pages{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin-top:14px}' +
    '.pp-slot{background:#fbf6ea;color:#2b2b2b;border-radius:12px;padding:10px;min-height:178px;display:flex;flex-direction:column;align-items:center;text-align:center;position:relative;border:1px dashed #c9b991}' +
    '.pp-slot a{color:inherit;text-decoration:none}' +
    '.pp-stamp{width:112px;height:112px;margin:2px auto 6px;display:block}' +
    '.pp-slot.got .pp-stamp{transform:rotate(var(--r,-8deg))}' +
    '.pp-slot.new .pp-stamp{animation:ppThud .7s cubic-bezier(.2,1.6,.4,1) both}' +
    '@keyframes ppThud{0%{transform:scale(2.6) rotate(-30deg);opacity:0}60%{opacity:1}100%{transform:scale(1) rotate(var(--r,-8deg));opacity:1}}' +
    '.pp-slot .pp-name{font-weight:700;font-size:.92rem}.pp-slot .pp-need{font-size:.8rem;color:#5a5345;margin-top:4px}' +
    '.pp-meter{height:8px;border-radius:5px;background:#e6dcc3;width:100%;margin-top:6px;overflow:hidden}.pp-meter i{display:block;height:100%;background:var(--uc,#2f6fb0);transition:width 1s ease}' +
    '.pp-stick{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}' +
    '.pp-st{display:flex;align-items:center;gap:6px;background:#fbf6ea;color:#2b2b2b;border-radius:999px;padding:6px 12px;font-size:.9rem;text-decoration:none}' +
    '.pp-st.off{opacity:.55;background:#e9e2d0}.pp-st.off .pp-ic{filter:grayscale(1)}' +
    '.pp-sum{display:flex;gap:16px;flex-wrap:wrap;margin-top:10px;font-weight:600}' +
    '@media (prefers-reduced-motion: reduce){.pp-slot.new .pp-stamp{animation:none}.pp-meter i{transition:none}}';
  function css() { if (!document.getElementById('act-passport-css')) { var s = document.createElement('style'); s.id = 'act-passport-css'; s.textContent = CSS; document.head.appendChild(s); } }

  function periodStatus(u) {
    var c = C(), s = c.store(), d = c.U(u), n = (d.notes || []).length;
    var read = (d.notes || []).filter(function (x, i) { return s.seen['n' + u + ':' + i]; }).length;
    var b = [s.best['u' + u], s.best['u' + u + 'h']].filter(function (x) { return x != null; });
    var best = b.length ? Math.max.apply(null, b) : null;
    var got = n > 0 && read >= n && best != null && best >= 70;
    var gold = got && best >= 90 && s.best['u' + u + 'h'] != null;
    var pct = n ? Math.round(50 * read / n + 50 * Math.min(1, (best || 0) / 70)) : 0;
    var need = got ? (gold ? 'Gold seal!' : 'Gold seal: 90% or better, including the AP-level challenge') :
      [read < n ? 'Read ' + (n - read) + ' more lesson' + (n - read === 1 ? '' : 's') : '', best == null || best < 70 ? 'Score 70% or better on a quiz' + (best != null ? ' (best so far ' + best + '%)' : '') : ''].filter(Boolean).join(' · ');
    return { got: got, gold: gold, pct: got ? 100 : pct, need: need, read: read, n: n, best: best };
  }
  function stampSvg(u, st) {
    var m = C().UNITS[u], col = st.gold ? '#b8860b' : m.color, op = st.got ? 1 : 0.18;
    var yrs = E(m.yrs || ''), id = 'pps' + u;
    return '<svg class="pp-stamp" viewBox="0 0 120 120" role="img" aria-label="' + (st.got ? (st.gold ? 'Gold seal' : 'Stamp') + ' for Period ' + u : 'Empty stamp spot for Period ' + u) + '" style="opacity:' + op + '">' +
      '<defs><path id="' + id + '" d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0"/></defs>' +
      '<circle cx="60" cy="60" r="56" fill="none" stroke="' + col + '" stroke-width="4"' + (st.got ? '' : ' stroke-dasharray="6 5"') + '/>' +
      '<circle cx="60" cy="60" r="48" fill="none" stroke="' + col + '" stroke-width="1.5"/>' +
      '<text font-size="9.5" font-weight="700" letter-spacing="1.5" fill="' + col + '"><textPath href="#' + id + '" startOffset="2%">PERIOD ' + u + ' · ' + yrs + ' · ' + (st.gold ? 'GOLD SEAL' : 'APUSH') + ' ·</textPath></text>' +
      '<text x="60" y="70" text-anchor="middle" font-size="30">' + m.emoji + '</text>' +
      (st.gold ? '<text x="60" y="92" text-anchor="middle" font-size="12" fill="' + col + '">★★★</text>' : '') + '</svg>';
  }
  function passport() {
    css();
    var c = C(), s = c.store(); s.passport = s.passport || { seen: {} };
    if (!on('passport')) { c.page(['#', 'Home'], '<div class="card">Your teacher hasn’t opened this yet.</div>'); return; }
    var units = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (u) { return c.unitOpen('u' + u); });
    var earned = 0, golds = 0, fresh = false;
    var slots = units.map(function (u, i) {
      var st = periodStatus(u), m = c.UNITS[u], key = st.gold ? 'g' : st.got ? 's' : '';
      var isNew = key && s.passport.seen[u] !== key; if (isNew) { s.passport.seen[u] = key; fresh = true; }
      if (st.got) earned++; if (st.gold) golds++;
      return '<div class="pp-slot' + (st.got ? ' got' : '') + (isNew ? ' new' : '') + '" style="--r:' + ((i * 37) % 17 - 8) + 'deg;--uc:' + m.color + '"><a href="#u/' + u + '">' + stampSvg(u, st) +
        '<div class="pp-name">Period ' + u + ': ' + E(m.short) + '</div></a><div class="pp-meter" aria-hidden="true"><i style="width:0" data-w="' + st.pct + '"></i></div><div class="pp-need">' + E(st.need) + '</div></div>';
    }).join('');
    var acts = list(), at = acts.filter(tried).length;
    var stick = acts.map(function (id) { var a = US.ACTS[id], t = tried(id); return '<a class="pp-st' + (t ? '' : ' off') + '" href="#' + id + '"><span class="pp-ic" aria-hidden="true">' + a.icon + '</span>' + E(a.name) + (t ? ' ✓' : '') + '<span class="sr-only">' + (t ? ' (tried)' : ' (not tried yet)') + '</span></a>'; }).join('');
    var t = 'Earn a stamp for each period: read every lesson and score 70% or better on that period’s quiz. Score 90% or better, including the AP-level challenge, for a gold seal. Try every activity to fill your sticker page.';
    c.page(['#', 'Home'], '<div class="pp-book"><h2>🛂 My History passport</h2><p class="lead">' + t + ' ' + c.sayBtn(t) + '</p>' +
      '<div class="pp-sum"><span>🏅 ' + earned + ' of ' + units.length + ' stamps</span><span>⭐ ' + golds + ' gold seals</span><span>✨ ' + at + ' of ' + acts.length + ' activities tried</span></div>' +
      '<div class="pp-pages">' + slots + '</div>' +
      (acts.length ? '<h3 style="color:#f6efe0;margin:18px 0 0">Sticker page</h3><div class="pp-stick">' + stick + '</div>' : '') +
      '<p class="small" style="color:#e9dfc8;margin-top:14px">Your passport is saved on this device only.</p></div>' +
      '<div class="actions"><a class="btn primary" href="#acts">✨ Explore history</a><a class="btn" href="#progress">📊 My progress</a></div>');
    c.save();
    setTimeout(function () { document.querySelectorAll('.pp-meter i').forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; }); }, 60);
    if (fresh && c.confetti && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) setTimeout(c.confetti, 450);
  }

  US.actsRoute = function (p) {
    if (p[0] === 'acts') return hub();
    if (p[0] === 'passport') return passport();
    var a = US.ACTS[p[0]];
    if (!on(p[0])) { C().page(['#acts', 'Explore history'], '<div class="card">Your teacher hasn’t opened this yet. <a href="#acts">See the other activities</a></div>'); return; }
    var s = C().store(); s.acts = s.acts || {};
    return a.route(p.slice(1));
  };
  US.actsHas = function (id) { return id === 'acts' || id === 'passport' || !!US.ACTS[id]; };
  US.actsTiles = tiles;
  US.actsUnitLinks = unitLinks;
  US.actsOn = function () { return list().length > 0; };
})();

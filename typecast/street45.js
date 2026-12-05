// Tonight on 45th Street (Colleen 2026-12-05): the backstage's history feature.
// Three reusable cards filled from data (typecast/history.json, built by theater-connections/gen/build-history.js from the
// verified research in theater-connections/data/history/): a production card, a theatre card and the "Tonight on 45th Street"
// overview. Nothing here touches the puzzle: the cards open in their own dialog over the page, so a game in progress stays as it is.
// Optional Broadway Discoveries: the first time a player opens a production or theatre card it is marked found (this device only),
// separate from scores, hints, mistakes and streaks.
// New productions or scenes need only new data (and her art), never a new layout.
(function () {
  var dataP = null, D = null;
  function load() {
    if (!dataP) dataP = fetch('history.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { D = j; return j; });
    return dataP;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var MON = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
  var MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmt(iso) { if (!iso) return ''; var m = String(iso).match(/^(\d{4})(?:-(\d\d))?(?:-(\d\d))?/); if (!m) return esc(iso);
    return (m[2] ? MON[+m[2] - 1] + ' ' : '') + (m[3] ? +m[3] + ', ' : '') + m[1]; }
  function range(a, b) { return fmt(a) + (b ? ' – ' + fmt(b) : a ? ' – still running' : ''); }
  function names(a) { a = a || []; return a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function t0(iso) { return iso ? Date.parse(iso) : NaN; }

  // ---------- Broadway Discoveries (optional; this device only) ----------
  var KEY = 'typecast-discoveries';
  function found() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function discover(k) { var f = found(); if (f[k]) return false; f[k] = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(f)); } catch (e) {} return true; }

  // ---------- the dialog (one, reused; Back goes to the card before) ----------
  var dlg = null, stack = [], opener = null;
  function lights(m) { if (window.Backstage && window.Backstage.dim) window.Backstage.dim(m); }
  function ensure() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog'); dlg.id = 's45'; dlg.setAttribute('aria-labelledby', 's45H');
    document.body.appendChild(dlg);
    dlg.addEventListener('close', function () { stack = []; lights(false); if (opener && opener.focus) try { opener.focus(); } catch (e) {} });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) { dlg.close(); return; }      // a click outside the panel
      var b = e.target.closest('[data-s45]'); if (!b) return;
      e.preventDefault(); var a = b.getAttribute('data-s45').split(':');
      if (a[0] === 'back') { stack.pop(); var prev = stack.pop(); if (prev) show(prev[0], prev[1]); return; }
      if (a[0] === 'close') { dlg.close(); return; }
      show(a[0], a.slice(1).join(':'));
    });
    return dlg;
  }
  function frame(kicker, title, body) {
    return '<div class="s45-in"><div class="s45-bar">' + (stack.length > 1 ? '<button type="button" class="s45-back" data-s45="back">‹ Back</button>' : '<span></span>') +
      '<button type="button" class="s45-x" data-s45="close" aria-label="Close">×</button></div>' +
      '<p class="s45-kicker">' + esc(kicker) + '</p><h2 id="s45H">' + title + '</h2>' + body + '</div>';
  }
  function show(kind, id) {
    ensure();
    if (D) stack.push([kind, id]);      // before drawing, so the card knows it has a card to go Back to
    var html;
    if (!D) { html = frame('Tonight on 45th Street', 'Loading…', '<p class="s45-p">One moment.</p>'); }
    else if (kind === 'p') html = production(id);
    else if (kind === 't') html = theatre(id);
    else html = overview();
    if (!html) { if (D) stack.pop(); return; }
    dlg.innerHTML = html;
    dlg.scrollTop = 0; var inr = dlg.querySelector('.s45-in'); if (inr) inr.scrollTop = 0;
    if (!dlg.open) { lights(true); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
    var h = dlg.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} }
  }
  function open(kind, id) {
    opener = document.activeElement; stack = [];
    if (D) { show(kind, id); return; }
    show(kind, id);      // "Loading…" right away, then the card
    load().then(function () { stack = []; show(kind, id); })
      .catch(function () { if (dlg) dlg.innerHTML = frame('Tonight on 45th Street', 'Not available right now', '<p class="s45-p">The history cards could not load. Check the connection and try again.</p>'); });
  }

  // ---------- pieces ----------
  function artFig(p, small) {
    if (!p) return '';
    if (p.art) return '<figure class="s45-art ' + (p.artKind === 'mark' ? 'mark' : 'poster') + (small ? ' sm' : '') + '"><img src="' + esc(p.art) + '" alt="' + (small ? '' : esc((p.artKind === 'mark' ? 'Lettering for ' : 'Poster for ') + p.title)) + '" loading="lazy"></figure>';
    return '<figure class="s45-art none' + (small ? ' sm' : '') + '"><span>' + esc(p.title) + '</span></figure>';
  }
  function prodLink(p, label) { return '<button type="button" class="s45-link" data-s45="p:' + esc(p.id) + '">' + (label || '<i>' + esc(p.title) + '</i>') + '</button>'; }
  function theatreLink(tid, label) { var t = D.theatres[tid]; return t ? '<button type="button" class="s45-link" data-s45="t:' + tid + '">' + esc(label || t.name) + '</button>' : esc(label || ''); }
  function sources(r) {
    if (!r.sources || !r.sources.length) return '';
    return '<details class="s45-src"><summary>Sources' + (r.verification && r.verification.status !== 'verified' ? ' · some details still being checked' : '') + '</summary><ul>' +
      r.sources.map(function (u) { return '<li><a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</a></li>'; }).join('') + '</ul></details>';
  }

  // ---------- production card ----------
  function production(id) {
    var p = D.productions[id]; if (!p) return null;
    discover('p:' + id);
    var dl = '';
    function row(k, v) { if (v) dl += '<dt>' + esc(k) + '</dt><dd>' + v + '</dd>'; }
    row('Theatre', theatreLink(p.theatreId, p.theatre_now));
    row('Here', esc(range(p.here_from, p.here_to)));
    if (p.broadway_opening && p.broadway_opening !== p.here_from) row('Opened on Broadway', esc(fmt(p.broadway_opening)));
    var c = p.credits || {};
    row('Music', esc(names(c.music))); row('Lyrics', esc(names(c.lyrics))); row('Book', esc(names(c.book)));
    (c.other || []).forEach(function (o) { row(o.role, esc(names(o.names))); });
    (p.creative || []).forEach(function (o) { row(o.role, esc(names(o.names))); });
    var body = '<p class="s45-sub">' + esc(p.designation || '') + '</p>' +
      '<div class="s45-prod">' + artFig(p) + '<dl class="s45-dl">' + dl + '</dl></div>';
    if (p.theatre_then && p.theatre_then !== p.theatre_now)
      body += '<p class="s45-note">When <i>' + esc(p.title) + '</i> was playing in this theatre, it was known as the ' + esc(p.theatre_then) + '.</p>';
    if (p.here_note) body += '<p class="s45-note">' + esc(p.here_note) + '</p>';
    if (p.synopsis) body += '<h3>The story</h3><p class="s45-p">' + esc(p.synopsis) + '</p>';
    if (p.facts && p.facts.length) body += '<h3>Did you know?</h3><ul class="s45-facts">' + p.facts.map(function (f) { return '<li>' + esc(f.text) + '</li>'; }).join('') + '</ul>';
    var aw = p.awards || [], won = aw.filter(function (a) { return a.result === 'won'; }), nom = aw.filter(function (a) { return a.result !== 'won'; });
    if (aw.length) {
      body += '<h3>Awards</h3><div class="s45-aw">';
      if (won.length) body += '<p><b>Won</b></p><ul>' + won.map(function (a) { return '<li>' + esc(a.year + ' ' + a.award + ', ' + a.category + (a.recipient ? ' (' + a.recipient + ')' : '')) + '</li>'; }).join('') + '</ul>';
      if (nom.length) body += '<p><b>Nominated</b></p><ul>' + nom.map(function (a) { return '<li>' + esc(a.year + ' ' + a.award + ', ' + a.category + (a.recipient ? ' (' + a.recipient + ')' : '')) + '</li>'; }).join('') + '</ul>';
      body += '</div>';
    }
    if (p.ibdb) body += '<p class="s45-out"><a href="' + esc(p.ibdb) + '" target="_blank" rel="noopener">This production on IBDB (Internet Broadway Database) ↗</a></p>';
    body += sources(p) + '<p class="s45-fine">' + (p.art ? (p.artKind === 'mark' ? 'Lettering' : 'Poster') + ': our own artwork, inspired by the production, not its official art.' : '') + '</p>';
    return frame('Production', '<i>' + esc(p.title) + '</i>', body);
  }

  // ---------- theatre card ----------
  function theatre(tid) {
    var t = D.theatres[tid]; if (!t) return null;
    discover('t:' + tid);
    var dl = '';
    function row(k, v) { if (v) dl += '<dt>' + esc(k) + '</dt><dd>' + v + '</dd>'; }
    row('Address', esc(t.address)); row('Opened', esc(fmt(t.opened))); row('Architect', esc(t.architect));
    if (t.seats) row('Seats', 'about ' + esc(Number(t.seats).toLocaleString('en-US')));
    if (t.landmark) row('Landmark', esc(t.landmark));
    var nm = (t.names || []).length > 1 ? '<h3>Names</h3><ul class="s45-names">' + t.names.map(function (n) {
      return '<li><b>' + esc(n.name) + '</b> <span>' + esc(n.from ? fmt(n.from).replace(/^.*?(\d{4})$/, '$1') : '') + (n.to ? '–' + esc(fmt(n.to).replace(/^.*?(\d{4})$/, '$1')) : '–today') + '</span></li>'; }).join('') + '</ul>' : '';
    var list = Object.keys(D.productions).map(function (k) { return D.productions[k]; }).filter(function (p) { return p.theatreId === tid; })
      .sort(function (a, b) { return (t0(a.here_from) || 0) - (t0(b.here_from) || 0); });
    var f = found();
    var body = '<figure class="s45-house"><img src="theatres/' + esc(tid) + '.webp" alt="' + esc('The ' + t.name + ' from the street') + '" onerror="this.parentNode.classList.add(\'none\');this.remove()"><span>' + esc(t.name) + '</span></figure>' +
      '<p class="s45-fine cap">Illustration: our own artistic interpretation of the front of the theatre, not a photograph.</p>' +
      '<dl class="s45-dl wide">' + dl + '</dl>' + nm +
      (t.renamed_note ? '<p class="s45-note">' + esc(t.renamed_note) + '</p>' : '') +
      (t.history ? '<h3>History</h3><p class="s45-p">' + esc(t.history) + '</p>' : '') +
      (t.facts && t.facts.length ? '<ul class="s45-facts">' + t.facts.map(function (x) { return '<li>' + esc(x.text) + '</li>'; }).join('') + '</ul>' : '') +
      (list.length ? '<h3>From our collection</h3><ul class="s45-grid">' + list.map(function (p) {
        return '<li><button type="button" class="s45-tile' + (f['p:' + p.id] ? ' seen' : '') + '" data-s45="p:' + esc(p.id) + '">' + artFig(p, true) + '<span><i>' + esc(p.title) + '</i><small>' + esc(String(p.here_from || '').slice(0, 4)) + '</small></span></button></li>'; }).join('') + '</ul>' : '') +
      (t.ibdb ? '<p class="s45-out"><a href="' + esc(t.ibdb) + '" target="_blank" rel="noopener">The complete history of this theatre on IBDB ↗</a></p>' : '') + sources(t);
    return frame('Theatre', esc(t.name), body);
  }

  // ---------- Tonight on 45th Street ----------
  function overview() {
    var B = window.Backstage || {}, feat = B.feature && D.productions[B.feature.id], ins = B.inside && D.productions[B.inside.id];
    var jx = B.jacobs && D.productions[B.jacobs.id], SD = B.sceneDate;
    var fs = feat && [t0(feat.here_from), feat.here_to ? t0(feat.here_to) : Date.now()], is = ins && [t0(ins.here_from), ins.here_to ? t0(ins.here_to) : Date.now()];
    var ov = fs && is ? Math.min(fs[1], is[1]) - Math.max(fs[0], is[0]) : -1, exact = ov > 0;
    var ref = exact ? (Math.max(fs[0], is[0]) + Math.min(fs[1], is[1])) / 2 : fs ? (fs[0] + fs[1]) / 2 : Date.now();
    var rd = new Date(ref), when = exact ? MONTH[rd.getUTCMonth()] + ' ' + rd.getUTCFullYear() : 'around ' + rd.getUTCFullYear();
    if (SD) { ref = Date.parse(SD + 'T12:00:00Z'); rd = new Date(ref); exact = true;
      when = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][rd.getUTCDay()] + ', ' + MONTH[rd.getUTCMonth()] + ' ' + rd.getUTCDate() + ', ' + rd.getUTCFullYear(); }
    var here = ins ? ins.theatreId : (B.inside && /Music Box/.test(B.inside.theatre) ? 'music-box' : 'imperial');
    // across the street: the poster's show, and what our collection has at the other theatre at that time
    var across = ['schoenfeld', 'jacobs'].map(function (tid) {
      if (feat && feat.theatreId === tid) return { tid: tid, p: feat, live: true };
      if (jx && jx.theatreId === tid) return { tid: tid, p: jx, live: true };
      var best = null; Object.keys(D.productions).forEach(function (k) { var p = D.productions[k]; if (p.theatreId !== tid) return;
        var a = t0(p.here_from), b = p.here_to ? t0(p.here_to) : Date.now(); if (a <= ref && ref <= b) best = p; });
      return { tid: tid, p: best };
    });
    function slot(label, tid, p, extra) {
      return '<div class="s45-slot"><p class="s45-lab">' + label + ' ' + theatreLink(tid) + '</p>' +
        (p ? '<button type="button" class="s45-tile big" data-s45="p:' + esc(p.id) + '">' + artFig(p, true) + '<span><i>' + esc(p.title) + '</i><small>' + esc(range(p.here_from, p.here_to)) + '</small></span></button>'
           : '<p class="s45-none">' + (extra || 'Nothing from our collection was playing here then.') + '</p>') + '</div>';
    }
    var body = '<p class="s45-sub">Tonight’s scene: ' + esc(when) + '</p>' +
      '<p class="s45-p ' + (exact ? 'exact' : 'approx') + '">' + (SD
        ? 'All three productions were running on West 45th Street on this date: it falls inside each one’s engagement at its theatre. We have not confirmed that every show gave a performance that night.'
        : exact
        ? 'These two productions really were playing on West 45th Street at the same time.'
        : 'An approximate pairing: these productions did not play at the same time. The years are close, so the scene imagines them side by side. It is not an exact moment in history.') + '</p>' +
      slot('You are standing inside the', here, ins) +
      '<h3>Across the street</h3><div class="s45-across">' + across.map(function (a) { return slot('', a.tid, a.p); }).join('') + '</div>';
    // Broadway Discoveries
    var f = found(), ids = Object.keys(D.productions), tids = Object.keys(D.theatres);
    var total = ids.length + tids.length, got = ids.filter(function (k) { return f['p:' + k]; }).length + tids.filter(function (k) { return f['t:' + k]; }).length;
    body += '<h3>Broadway Discoveries</h3><p class="s45-p">Open a production or theatre to add it to your collection. Found: <b>' + got + ' of ' + total + '</b>.</p><ul class="s45-disc">' +
      tids.map(function (tid) { var mine = ids.filter(function (k) { return D.productions[k].theatreId === tid; });
        var n = mine.filter(function (k) { return f['p:' + k]; }).length;
        return '<li>' + theatreLink(tid) + ' <span>' + n + ' of ' + mine.length + (f['t:' + tid] ? ' · theatre ✓' : '') + '</span></li>'; }).join('') + '</ul>' +
      '<p class="s45-fine">Discoveries are saved on this device only. They have nothing to do with puzzle scores or streaks.</p>';
    return frame('Tonight on 45th Street', 'Tonight on 45th Street', body);
  }

  window.Street45 = {
    production: function (id) { open('p', id); },
    theatre: function (tid) { open('t', tid); },
    overview: function () { open('o', ''); },
    preload: load
  };
})();

// Tonight on 45th Street (Colleen 2026-12-05): the backstage's history feature.
// Three reusable cards filled from data (typecast/history.json, built by theater-connections/gen/build-history.js from the
// verified research in theater-connections/data/history/): a production card, a theatre card and the "Tonight on 45th Street"
// overview. Nothing here touches the puzzle: the cards open in their own dialog over the page, so a game in progress stays as it is.
// Colleen's finalized preferences (2026-12-05, theater-connections/data/history/HISTORY-PREFERENCES.md): a hidden, optional
// easter egg. No discovery counters, collectibles or achievements. Cards: a short overview first, the rest in sections that open.
// The archive (Tonight on 45th Street) is reached from inside the cards: theatres, productions and approved scenes, with filters.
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
    dlg.addEventListener('change', function (e) {
      var f = e.target.closest('[data-af]'); if (!f) return;
      var st = arcState(stack.length ? stack[stack.length - 1][1] : ''); st[f.getAttribute('data-af')] = f.value;
      stack.pop(); show('a', arcKey(st));
      var again = dlg.querySelector('[data-af="' + f.getAttribute('data-af') + '"]'); if (again) try { again.focus(); } catch (x) {}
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
    else if (kind === 'a') html = archive(id);
    else if (kind === 'sc') html = overview(sceneById(id));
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

  // ---------- production card: the short overview, then sections that open ----------
  function det(title, inner) { return inner ? '<details class="s45-more"><summary>' + esc(title) + '</summary><div>' + inner + '</div></details>' : ''; }
  function production(id) {
    var p = D.productions[id]; if (!p) return null;
    var dl = '';
    function row(k, v) { if (v) dl += '<dt>' + esc(k) + '</dt><dd>' + v + '</dd>'; }
    row('Theatre', theatreLink(p.theatreId, p.theatre_now));
    row('At this theatre', esc(range(p.here_from, p.here_to)));
    // Colleen 2026-12-05: one performance number, previews and regular performances together (never split)
    var pf = p.perf;
    if (pf && pf.still_running) row('Performances', 'Still running');
    else if (pf && pf.total != null) row('Performances', esc(Number(pf.total).toLocaleString('en-US')) +
      (pf.moved || !pf.previews_known ? ' <span class="s45-dim">(' + [pf.moved ? 'the whole Broadway run, every theatre' : '', pf.previews_known ? '' : 'previews not counted: that number isn’t known'].filter(Boolean).join('; ') + ')</span>' : ''));
    row('Production', esc(p.designation || ''));
    if (p.broadway_opening && p.broadway_opening !== p.here_from) row('Opened on Broadway', esc(fmt(p.broadway_opening)));
    var body = '<div class="s45-prod">' + artFig(p) + '<dl class="s45-dl">' + dl + '</dl></div>';
    if (p.synopsis) body += '<p class="s45-p">' + esc(p.synopsis) + '</p>';
    if (p.theatre_then && p.theatre_then !== p.theatre_now)
      body += '<p class="s45-note">When <i>' + esc(p.title) + '</i> was playing in this theatre, it was known as the ' + esc(p.theatre_then) + '.</p>';
    if (p.here_note) body += '<p class="s45-note">' + esc(p.here_note) + '</p>';
    // creative team
    var cr = '', c = p.credits || {};
    function crow(k, v) { if (v) cr += '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>'; }
    crow('Music', names(c.music)); crow('Lyrics', names(c.lyrics)); crow('Book', names(c.book));
    (c.other || []).forEach(function (o) { crow(o.role, names(o.names)); });
    (p.creative || []).forEach(function (o) { crow(o.role, names(o.names)); });
    body += det('Creative team', cr && '<dl class="s45-dl">' + cr + '</dl>');
    if (p.cast && p.cast.length) body += det('Notable cast members', '<ul class="s45-facts">' + p.cast.map(function (m) { return '<li>' + esc(m.name + (m.role ? ' as ' + m.role : '')) + '</li>'; }).join('') + '</ul>');
    var aw = p.awards || [], won = aw.filter(function (a) { return a.result === 'won'; }), nom = aw.filter(function (a) { return a.result !== 'won'; });
    function al(x) { return '<li>' + esc(x.year + ' ' + x.award + ', ' + x.category + (x.recipient ? ' (' + x.recipient + ')' : '')) + '</li>'; }
    body += det('Awards', aw.length && '<div class="s45-aw">' + (won.length ? '<p><b>Won</b></p><ul>' + won.map(al).join('') + '</ul>' : '') + (nom.length ? '<p><b>Nominated</b></p><ul>' + nom.map(al).join('') + '</ul>' : '') + '</div>');
    body += det('Did you know?', p.facts && p.facts.length && '<ul class="s45-facts">' + p.facts.map(function (f) { return '<li>' + esc(f.text) + '</li>'; }).join('') + '</ul>');
    var t = D.theatres[p.theatreId];
    body += det('The theatre', t && '<p class="s45-p">' + esc(t.history || '') + '</p><p>' + theatreLink(p.theatreId, 'More about the ' + t.name + ' ›') + '</p>');
    var src = (p.ibdb ? '<p class="s45-out"><a href="' + esc(p.ibdb) + '" target="_blank" rel="noopener">This production on IBDB (Internet Broadway Database) ↗</a></p>' : '') +
      (t && t.ibdb ? '<p class="s45-out"><a href="' + esc(t.ibdb) + '" target="_blank" rel="noopener">The ' + esc(t.name) + ' on IBDB ↗</a></p>' : '') + sources(p);
    body += det('IBDB and sources', src);
    body += '<p class="s45-arc"><button type="button" class="s45-link" data-s45="a:">Tonight on 45th Street: the archive ›</button></p>';
    body += '<p class="s45-fine">' + (p.art ? (p.artKind === 'mark' ? 'Lettering' : 'Poster') + ': our own artwork, inspired by the production, not its official art.' : '') + '</p>';
    return frame('Production', '<i>' + esc(p.title) + '</i>', body);
  }

  // ---------- theatre card ----------
  function theatre(tid) {
    var t = D.theatres[tid]; if (!t) return null;
    var dl = '';
    function row(k, v) { if (v) dl += '<dt>' + esc(k) + '</dt><dd>' + v + '</dd>'; }
    row('Address', esc(t.address)); row('Opened', esc(fmt(t.opened))); row('Architect', esc(t.architect));
    if (t.seats) row('Seats', 'about ' + esc(Number(t.seats).toLocaleString('en-US')));
    if (t.landmark) row('Landmark', esc(t.landmark));
    var nm = (t.names || []).length > 1 ? '<h3>Names</h3><ul class="s45-names">' + t.names.map(function (n) {
      return '<li><b>' + esc(n.name) + '</b> <span>' + esc(n.from ? fmt(n.from).replace(/^.*?(\d{4})$/, '$1') : '') + (n.to ? '–' + esc(fmt(n.to).replace(/^.*?(\d{4})$/, '$1')) : '–today') + '</span></li>'; }).join('') + '</ul>' : '';
    var list = Object.keys(D.productions).map(function (k) { return D.productions[k]; }).filter(function (p) { return p.theatreId === tid; })
      .sort(function (a, b) { return (t0(a.here_from) || 0) - (t0(b.here_from) || 0); });
    // Colleen 2026-12-06: the theatre card says what is playing there tonight (tonight's scene on 45th Street), or "Dark".
    // Only the three theatres in tonight's scene get the line; any other theatre is not part of tonight's scene.
    var B = window.Backstage || {}, ins = B.inside && D.productions[B.inside.id], hereT = ins ? ins.theatreId : 'music-box', now = null, inScene = true;
    if (tid === 'schoenfeld') now = B.feature && D.productions[B.feature.id];
    else if (tid === 'jacobs') now = B.jacobs && D.productions[B.jacobs.id];
    else if (tid === hereT) now = ins;
    else inScene = false;
    var tonightRow = !inScene ? '' : '<div class="s45-tonight"><p class="s45-lab">Playing in this theatre tonight</p>' + (now
      ? '<button type="button" class="s45-tile big" data-s45="p:' + esc(now.id) + '">' + artFig(now, true) + '<span><i>' + esc(now.title) + '</i><small>' + esc(range(now.here_from, now.here_to)) + '</small></span></button>'
      : '<p class="s45-dark">Dark</p><p class="s45-fine">No show is playing here tonight.</p>') + '</div>';
    var body = tonightRow + '<figure class="s45-house"><img src="theatres/' + esc(tid) + '.webp" alt="' + esc('The ' + t.name + ' from the street') + '" onerror="this.parentNode.classList.add(\'none\');this.remove()"><span>' + esc(t.name) + '</span></figure>' +
      '<p class="s45-fine cap">Illustration: our own artistic interpretation of the front of the theatre, not a photograph.</p>' +
      '<dl class="s45-dl wide">' + dl + '</dl>' + nm +
      (t.renamed_note ? '<p class="s45-note">' + esc(t.renamed_note) + '</p>' : '') +
      (t.history ? '<h3>History</h3><p class="s45-p">' + esc(t.history) + '</p>' : '') +
      (t.facts && t.facts.length ? '<ul class="s45-facts">' + t.facts.map(function (x) { return '<li>' + esc(x.text) + '</li>'; }).join('') + '</ul>' : '') +
      (list.length ? '<h3>From our collection</h3><ul class="s45-grid">' + list.map(function (p) {
        return '<li><button type="button" class="s45-tile" data-s45="p:' + esc(p.id) + '">' + artFig(p, true) + '<span><i>' + esc(p.title) + '</i><small>' + esc(String(p.here_from || '').slice(0, 4)) + '</small></span></button></li>'; }).join('') + '</ul>' : '') +
      (t.ibdb ? '<p class="s45-out"><a href="' + esc(t.ibdb) + '" target="_blank" rel="noopener">The complete history of this theatre on IBDB ↗</a></p>' : '') + sources(t) +
      '<p class="s45-arc"><button type="button" class="s45-link" data-s45="a:">Tonight on 45th Street: the archive ›</button></p>';
    return frame('Theatre', esc(t.name), body);
  }

  // ---------- a scene: tonight's, or one from the archive ----------
  function sceneById(id) { var a = String(id).split('|'); return { id: id, i: a[0], s: a[1], j: a[2] }; }
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function longDate(iso) { var d = new Date(Date.parse(iso + 'T12:00:00Z')); return WD[d.getUTCDay()] + ', ' + MONTH[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
  function sceneMatch(sc) {
    var C = window.TC_SCENE, ps = [sc.i, sc.s, sc.j].map(function (k) { return D.productions[k]; });
    if (!C || ps.some(function (p) { return !p; })) return null;
    return C.match(ps.map(function (p) { return C.run(p); }));
  }
  function aboutYears(d) { var y = d / 365.25; return y < 1.5 ? 'about a year' : 'about ' + Math.round(y) + ' years'; }
  function overview(sc) {
    var B = window.Backstage || {}, tonight = !sc, SD = tonight ? B.sceneDate : null;
    if (!sc) sc = { i: B.inside && B.inside.id, s: B.feature && B.feature.id, j: B.jacobs && B.jacobs.id };
    var ins = D.productions[sc.i], sp = D.productions[sc.s], jp = D.productions[sc.j], m = sceneMatch(sc);
    var when, say;
    if (SD) { when = longDate(SD);
      say = 'All three productions were running on West 45th Street on this date: it falls inside each one’s engagement at its theatre. We have not confirmed that every show gave a performance that night.'; }
    else if (m && m.tier === 1) { when = fmt(m.from) + ' – ' + fmt(m.to);
      say = 'An exact overlap: all three productions were playing on West 45th Street at the same time, between ' + fmt(m.from) + ' and ' + fmt(m.to) + '.'; }
    else if (m && m.tier === 2) { when = String(m.year);
      say = 'All three productions played on West 45th Street during ' + m.year + ', but not all at the same time. The scene puts them side by side.'; }
    else if (m) { var ys = [ins, sp, jp].filter(Boolean), y0 = Math.min.apply(null, ys.map(function (p) { return +p.here_from.slice(0, 4); })),
        y1 = Math.max.apply(null, ys.map(function (p) { return +(p.here_to || new Date().toISOString()).slice(0, 4); })); when = y0 + '–' + y1 + ' (approximate)';
      say = 'Not at the same time: these productions played within ' + aboutYears(m.gap) + ' of each other. The scene puts them side by side; it is not one night in history.'; }
    else { when = ''; say = ''; }
    function slot(label, tid, p) {
      return '<div class="s45-slot"><p class="s45-lab">' + label + ' ' + theatreLink(tid) + '</p>' +
        (p ? '<button type="button" class="s45-tile big" data-s45="p:' + esc(p.id) + '">' + artFig(p, true) + '<span><i>' + esc(p.title) + '</i><small>' + esc(range(p.here_from, p.here_to)) + '</small></span></button>'
           : '<p class="s45-none">Nothing from our collection.</p>') + '</div>';
    }
    var here = ins ? ins.theatreId : 'music-box';
    var body = (when ? '<p class="s45-sub">' + (tonight ? 'Tonight’s scene: ' : 'Scene: ') + esc(when) + '</p>' : '') +
      (say ? '<p class="s45-p ' + (m && m.tier === 1 || SD ? 'exact' : 'approx') + '">' + esc(say) + '</p>' : '') +
      slot(tonight ? 'You are standing inside the' : 'Inside the', here, ins) +
      '<h3>Across the street</h3><div class="s45-across">' + slot('', 'schoenfeld', sp) + slot('', 'jacobs', jp) + '</div>' +
      '<p class="s45-arc"><button type="button" class="s45-link" data-s45="a:">Tonight on 45th Street: the archive ›</button></p>';
    return frame('Tonight on 45th Street', tonight ? 'Tonight on 45th Street' : 'A scene on 45th Street', body);
  }

  // ---------- the archive: theatres, productions and scenes; filter by theatre, production and era ----------
  function arcState(k) { var st = { tab: 'productions', th: '', era: '', prod: '', kind: '' };
    String(k || '').split('&').forEach(function (kv) { var a = kv.split('='); if (a[0] in st) st[a[0]] = decodeURIComponent(a[1] || ''); }); return st; }
  function arcKey(st) { return Object.keys(st).map(function (k) { return k + '=' + encodeURIComponent(st[k]); }).join('&'); }
  var THEATRES = ['music-box', 'imperial', 'schoenfeld', 'jacobs'];
  function eraOf(p) { var y = +String(p.here_from || '').slice(0, 4); return y ? Math.floor(y / 10) * 10 : 0; }
  function archive(key) {
    var st = arcState(key), P = D.productions, all = Object.keys(P).map(function (k) { return P[k]; })
      .sort(function (a, b) { return (a.here_from || '').localeCompare(b.here_from || ''); });
    function tab(k, label) { var on = st.tab === k, n = {}; for (var x in st) n[x] = st[x]; n.tab = k;
      return '<button type="button" class="s45-tab' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-s45="a:' + esc(arcKey(n)) + '">' + label + '</button>'; }
    function sel(k, label, opts) { return '<label class="s45-f"><span>' + label + '</span><select data-af="' + k + '">' + opts.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(st[k]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
    var eras = []; all.forEach(function (p) { var e = eraOf(p); if (e && eras.indexOf(e) < 0) eras.push(e); }); eras.sort();
    var thOpts = [['', 'All four theatres']].concat(THEATRES.map(function (t) { return [t, D.theatres[t] ? D.theatres[t].name : t]; }));
    var eraOpts = [['', 'Every era']].concat(eras.map(function (e) { return [String(e), e + 's']; }));
    var body = '<p class="s45-p">The history of the four theatres in our backstage: the Music Box and the Imperial (inside), and the Gerald Schoenfeld and the Bernard B. Jacobs across the street.</p>' +
      '<div class="s45-tabs" role="group" aria-label="Browse">' + tab('theatres', 'Theatres') + tab('productions', 'Productions') + tab('scenes', 'Scenes') + '</div>';
    if (st.tab === 'theatres') {
      body += '<ul class="s45-grid th">' + THEATRES.filter(function (t) { return D.theatres[t]; }).map(function (t) {
        var n = all.filter(function (p) { return p.theatreId === t; }).length;
        return '<li><button type="button" class="s45-tile" data-s45="t:' + t + '"><figure class="s45-art sm house"><img src="theatres/' + t + '.webp" alt="" loading="lazy"></figure><span>' + esc(D.theatres[t].name) + '<small>' + n + ' productions</small></span></button></li>'; }).join('') + '</ul>';
    } else if (st.tab === 'productions') {
      body += '<div class="s45-filters">' + sel('th', 'Theatre', thOpts) + sel('era', 'Era', eraOpts) + '</div>';
      var list = all.filter(function (p) { return (!st.th || p.theatreId === st.th) && (!st.era || String(eraOf(p)) === st.era); });
      body += list.length ? '<ul class="s45-grid">' + list.map(function (p) {
        return '<li><button type="button" class="s45-tile" data-s45="p:' + esc(p.id) + '">' + artFig(p, true) + '<span><i>' + esc(p.title) + '</i><small>' + esc(String(p.here_from || '').slice(0, 4) + ' · ' + p.theatre_now.replace(/^(Gerald|Bernard B\.) /, '').replace(' Theatre', '')) + '</small></span></button></li>'; }).join('') + '</ul>'
        : '<p class="s45-none">No productions match.</p>';
    } else {
      var B = window.Backstage || {}, scs = (B.scenes || []).slice();
      var prodOpts = [['', 'Any production']].concat(all.filter(function (p) { return scs.some(function (x) { return x.i === p.id || x.s === p.id || x.j === p.id; }); })
        .map(function (p) { return [p.id, p.title + ' (' + String(p.here_from || '').slice(0, 4) + ')']; }));
      body += '<div class="s45-filters">' + sel('th', 'Inside theatre', [['', 'Either'], ['music-box', 'Music Box Theatre'], ['imperial', 'Imperial Theatre']]) +
        sel('era', 'Era', eraOpts) + sel('prod', 'Production', prodOpts) + sel('kind', 'Overlap', [['', 'Exact and approximate'], ['exact', 'Exact overlaps only'], ['approx', 'Approximate only']]) + '</div>';
      var rows = scs.map(function (x) { var m = sceneMatch(x); return { x: x, m: m, i: P[x.i], s: P[x.s], j: P[x.j] }; }).filter(function (r) {
        return r.i && r.s && r.j && r.m && (!st.th || r.i.theatreId === st.th) && (!st.era || String(eraOf(r.i)) === st.era) &&
          (!st.prod || [r.x.i, r.x.s, r.x.j].indexOf(st.prod) >= 0) && (!st.kind || (st.kind === 'exact') === (r.m.tier === 1)); })
        .sort(function (a, b) { return a.m.tier - b.m.tier || (a.i.here_from || '').localeCompare(b.i.here_from || ''); });
      var NAMES = (window.TC_SCENE || {}).NAMES || {};
      body += '<p class="s45-fine">' + rows.length + ' scene' + (rows.length === 1 ? '' : 's') + '. Exact overlap = all three really played at the same time; the others are approximate (close in years, not the same night).</p>' +
        (rows.length ? '<ul class="s45-scenes">' + rows.map(function (r) {
          return '<li><button type="button" class="s45-scene" data-s45="sc:' + esc(r.x.id) + '"><span class="s45-badge t' + r.m.tier + '">' + esc(r.m.tier === 1 ? 'Exact overlap' : NAMES[r.m.tier] || 'Approximate') + '</span>' +
            '<span class="trio">' + [r.i, r.s, r.j].map(function (p) { return artFig(p, true); }).join('') + '</span>' +
            '<span class="names"><i>' + esc(r.i.title) + '</i> · <i>' + esc(r.s.title) + '</i> · <i>' + esc(r.j.title) + '</i></span></button></li>'; }).join('') + '</ul>'
          : '<p class="s45-none">No scenes match.</p>');
    }
    return frame('The archive', 'Tonight on 45th Street', body);
  }

  window.Street45 = {
    production: function (id) { open('p', id); },
    theatre: function (tid) { open('t', tid); },
    overview: function () { open('o', ''); },
    archive: function () { open('a', ''); },
    preload: load
  };
})();

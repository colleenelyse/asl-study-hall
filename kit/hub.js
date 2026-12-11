/* asl.cool student kit: the unit hub (2026-12-11, Colleen: "i want people to first choose if they want to learn and it takes them to lessons
   or practice or quiz or games or simulators. i want simulators that a teacher might choose to use during class to be here to make it easy for
   them to find for use in class. maybe those are at the top followed by learn, etc").

   A unit page is a short chooser:  Simulators (for class, shown right away) → What do you want to do? Learn · Practice · Quiz · Games.
   Each choice opens its own page, with tabs to move between them and Return to Unit. Empty sections are left out.

   KHUB.chooser(o)          html for the unit's chooser.   o = { base: '#u/3', sections: [...], rec: 'learn' (optional) }
   KHUB.section(o, key)     html for one section's page (tabs, title, tiles, the section's own html).
   A section: { key: 'sim'|'learn'|'practice'|'quiz'|'games', items: [{ href, icon, name, sub, best, done }], html: '', note: '3 of 8 read',
                done: true when the student has finished it (for the "Start here" pick), title/blurb to change the wording }
   Works on its own (its CSS is added once); uses the kit's colors when kit.css is loaded, and each site's own colors when it isn't. */
(function () {
  var META = {
    sim: { icon: 'lab', em: '🧪', title: 'Simulators', blurb: 'Hands-on models you can try. Great on the board in class.' },
    learn: { icon: 'book', em: '📖', title: 'Learn', blurb: 'Lessons with pictures and examples.' },
    practice: { icon: 'practice', em: '✏️', title: 'Practice', blurb: 'Flashcards and practice with help as you go.' },
    quiz: { icon: 'test', em: '❓', title: 'Quiz', blurb: 'Check what you know. See your score.' },
    games: { icon: 'game', em: '🎮', title: 'Games', blurb: 'Learn by playing.' }
  };
  var ORDER = ['sim', 'learn', 'practice', 'quiz', 'games'];
  var CSS = '' +
    '.kh{--kh-card:var(--k-surface,var(--card,#1b1e3a));--kh-card2:var(--k-surface2,var(--card2,#232749));--kh-ink:var(--k-ink,var(--ink,#eef0fa));--kh-mute:var(--k-mute,var(--mute,#a4aaca));--kh-line:var(--k-line,var(--line,#353a62));--kh-acc:var(--uc,var(--k-accent,var(--purple,#a685f2)))}' +
    '.kh-class{background:var(--kh-card);border:2px solid color-mix(in srgb,var(--kh-acc) 55%,var(--kh-line));border-radius:16px;padding:14px 16px;margin:0 0 18px}' +
    '.kh-ch{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.kh-ch h3{margin:0;font-size:19px;display:flex;align-items:center;gap:8px}' +
    '.kh-ch p{margin:0;color:var(--kh-mute);font-size:15px;flex:1 1 220px}' +
    '.kh-q{font-size:21px;margin:6px 2px 10px}' +
    '.kh-modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:0 0 18px}' +
    '.kh-mode{display:flex;flex-direction:column;gap:6px;min-height:132px;background:var(--kh-card);border:2px solid var(--kh-line);border-radius:16px;padding:16px;text-decoration:none;color:var(--kh-ink);position:relative;transition:border-color .15s,transform .15s}' +
    '.kh-mode:hover{border-color:var(--kh-acc);transform:translateY(-2px)}.kh-mode:focus-visible{outline:3px solid var(--kh-acc);outline-offset:2px}' +
    '.kh-mode .kh-mi{display:flex;align-items:center;gap:10px;font-size:22px;font-weight:800}.kh-mode .kh-mi svg{width:30px;height:30px;flex:none}' +
    '.kh-mode .kh-mb{color:var(--kh-mute);font-size:15px;line-height:1.4}.kh-mode .kh-mn{margin-top:auto;font-size:14px;font-weight:700;color:var(--kh-mute)}' +
    '.kh-mode.rec{border-color:var(--kh-acc);background:color-mix(in srgb,var(--kh-acc) 14%,var(--kh-card))}' +
    '.kh-tag{position:absolute;top:12px;right:12px;font-size:12.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:3px 9px;border-radius:999px;background:var(--kh-acc);color:#0d0f20}' +
    '.kh-tag.ok{background:transparent;color:var(--k-good-ink,#9ff0c9);border:1px solid currentColor}' +
    '.kh-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;margin:12px 0 4px}' +
    '.kh-tile{display:flex;gap:10px;align-items:flex-start;background:var(--kh-card2);border:1px solid var(--kh-line);border-radius:12px;padding:12px;text-decoration:none;color:var(--kh-ink);min-height:64px;position:relative}' +
    '.kh-tile:hover{border-color:var(--kh-acc)}.kh-tile:focus-visible{outline:3px solid var(--kh-acc);outline-offset:2px}' +
    '.kh-tile .kh-ti{font-size:24px;line-height:1;flex:none}.kh-tile b{display:block;font-size:15.5px;line-height:1.3}.kh-tile small{display:block;color:var(--kh-mute);font-size:13.5px;margin-top:2px}' +
    '.kh-tile .kh-best{display:inline-block;margin-top:4px;font-size:12.5px;font-weight:800;color:var(--k-good-ink,#9ff0c9)}' +
    '.kh-more{display:inline-block;margin-top:8px;font-weight:700;color:var(--kh-ink)}' +
    '.kh-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px;padding:4px;background:var(--kh-card);border:1px solid var(--kh-line);border-radius:14px}' +
    '.kh-tabs a{flex:1 1 auto;text-align:center;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 12px;border-radius:10px;text-decoration:none;color:var(--kh-mute);font-weight:800;font-size:15.5px}' +
    '.kh-tabs a svg{width:20px;height:20px}.kh-tabs a:hover{color:var(--kh-ink);background:var(--kh-card2)}' +
    '.kh-tabs a[aria-current=page]{background:var(--kh-acc);color:#0d0f20}' +
    '.kh-sh{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 2px 4px}.kh-sh h2{margin:0;font-size:24px}.kh-sh span{color:var(--kh-mute);font-size:15px}' +
    '.kh-back{display:inline-flex;align-items:center;min-height:44px;margin:14px 0 0;font-weight:700;color:var(--kh-mute);text-decoration:none}.kh-back:hover{color:var(--kh-ink);text-decoration:underline}' +
    '.kh-mode.rec .kh-mi{padding-right:96px}' +
    '@media (max-width:520px){.kh-tag{position:static;align-self:flex-start;order:-1}.kh-mode.rec .kh-mi{padding-right:0}.kh-modes{grid-template-columns:1fr 1fr}.kh-mode{min-height:116px;padding:12px}.kh-mode .kh-mi{font-size:19px}.kh-tabs a{font-size:14px;padding:8px}}' +
    '@media (prefers-reduced-motion:reduce){.kh-mode{transition:none}.kh-mode:hover{transform:none}}' +
    '@media print{.kh-tabs,.kh-back{display:none}}';
  function css() { if (document.getElementById('kh-css')) return; var s = document.createElement('style'); s.id = 'kh-css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ic(key) { var m = META[key]; return typeof window.KICON === 'function' ? window.KICON(m.icon) : '<span aria-hidden="true">' + m.em + '</span>'; }
  function meta(s) { var m = META[s.key] || {}; return { title: s.title || m.title, blurb: s.blurb || m.blurb }; }
  /* Teacher Portal (2026-12-11): a student never gets a tile for a part their teacher closed, so a section whose tiles are all closed drops out
     (no empty Quiz page, no "3 activities" that aren't there). Teachers keep every tile; the portal's layer dims the closed ones. */
  function shut(it) { var F = window.ASLF; return !!(F && typeof F.hit === 'function' && !(F.teacher && !F.preview) && it && it.href && F.hit(it.href)); }
  function live(o) { return ORDER.map(function (k) { return (o.sections || []).filter(function (s) { return s.key === k; })[0]; }).filter(Boolean)
    .map(function (s) { if (!s.items || !s.items.some(shut)) return s; var c = {}; for (var x in s) c[x] = s[x]; c.items = s.items.filter(function (it) { return !shut(it); }); return c; })
    .filter(function (s) { return (s.items && s.items.length) || s.html; }); }
  function tile(it) {
    return '<a class="kh-tile" href="' + esc(it.href) + '"' + (it.attrs || '') + '><span class="kh-ti" aria-hidden="true">' + (it.icon || '•') + '</span><span><b>' + it.name + '</b>' +
      (it.sub ? '<small>' + it.sub + '</small>' : '') + (it.best != null ? '<span class="kh-best">Best ' + it.best + '%</span>' : it.done ? '<span class="kh-best">✓ Done</span>' : '') + '</span></a>';
  }
  function count(s) { return s.note || (s.items && s.items.length ? s.items.length + (s.items.length === 1 ? ' activity' : ' activities') : ''); }

  window.KHUB = {
    chooser: function (o) {
      css(); var ss = live(o), sim = ss.filter(function (s) { return s.key === 'sim'; })[0], rest = ss.filter(function (s) { return s.key !== 'sim'; });
      var rec = o.rec || (rest.filter(function (s) { return !s.done && s.key !== 'games'; })[0] || {}).key, h = '<div class="kh">';
      if (sim) { var cap = o.simCap || 6, sm = meta(sim), simT = sim.title ? sm.title : sm.title + ' · for class';
        h += '<section class="kh-class" aria-label="Simulators for class"><div class="kh-ch"><h3>' + ic('sim') + ' ' + esc(simT) + '</h3><p>' + esc(sim.blurb || 'Put one on the board to teach with, or explore on your own.') + '</p></div>' +
          '<div class="kh-tiles">' + sim.items.slice(0, cap).map(tile).join('') + '</div>' + (sim.html && !sim.items.length ? sim.html : '') +
          (sim.items.length > cap ? '<a class="kh-more" href="' + esc(o.base + '/sim') + '">See all ' + sim.items.length + (sim.title ? '' : ' simulators') + ' →</a>' : '') + '</section>'; }
      if (rest.length) h += '<h2 class="kh-q">What do you want to do?</h2><div class="kh-modes">' + rest.map(function (s) { var m = meta(s), r = s.key === rec;
        return '<a class="kh-mode' + (r ? ' rec' : '') + '" href="' + esc(o.base + '/' + s.key) + '">' + (r ? '<span class="kh-tag">Start here</span>' : s.done ? '<span class="kh-tag ok">✓ Done</span>' : '') +
          '<span class="kh-mi">' + ic(s.key) + ' ' + esc(m.title) + '</span><span class="kh-mb">' + esc(m.blurb) + '</span><span class="kh-mn">' + esc(count(s)) + '</span></a>'; }).join('') + '</div>';
      return h + '</div>';
    },
    section: function (o, key) {
      css(); var ss = live(o), s = ss.filter(function (x) { return x.key === key; })[0]; if (!s) return '';
      var m = meta(s);
      return '<div class="kh"><nav class="kh-tabs" aria-label="Ways to study this unit">' + ss.map(function (x) { return '<a href="' + esc(o.base + '/' + x.key) + '"' + (x.key === key ? ' aria-current="page"' : '') + '>' + ic(x.key) + ' ' + esc(meta(x).title) + '</a>'; }).join('') + '</nav>' +
        '<div class="kh-sh"><h2>' + esc(m.title) + '</h2><span>' + esc(m.blurb) + (count(s) ? ' · ' + esc(count(s)) : '') + '</span></div>' +
        (s.items && s.items.length ? '<div class="kh-tiles">' + s.items.map(tile).join('') + '</div>' : '') + (s.html || '') +
        '<a class="kh-back" href="' + esc(o.base) + '">← ' + esc(o.backLabel || 'Return to Unit') + '</a></div>';
    },
    has: function (o, key) { return live(o).some(function (s) { return s.key === key; }); }
  };
})();

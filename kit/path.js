/* asl.cool student kit: the home page chooser (2026-12-12, Colleen: "i'm still struggling to appreciate the layout of the landing page of these
   tools. it seems to visually overwhelming. i'd rather structure it in a branching way and also offer a view all" + "student should select answers
   about what they want to do or what they're prepping for to help narrow down their options").

   The home page asks one question at a time (What are you getting ready for? → How do you want to study?) and ends on a short list of tiles.
   Every step has "View everything" (the old full home page, at the site's own #all route) and Start over. Each step has its own hash, so the
   browser's Back button walks back one answer. The last path picked is remembered on this device and offered as a one-tap shortcut.

   KPATH.render(o) → html
     o = { base: '#go', path: ['final', 'practice'], all: '#all', key: 'apgov',
           top: '<html shown above the first question>' (optional: the "Do this next" card),
           tree: node }
     node = { q: 'What are you getting ready for?', opts: [opt, ...] }
     opt  = { key: 'final', icon: '🎓', label: 'The final exam', sub: 'one line', href: '#ra' }      a direct link
         or { key, icon, label, sub, next: node }                                                    another question
         or { key, icon, label, sub, items: [{ href, icon, name, sub, best }], html: '' }             the last step: tiles
   Options with no href, no next, and no items (after the Teacher Portal hides closed tiles) drop out.
   Looks like the unit hub (kit/hub.js) and loads its CSS the same way, so it works with or without kit.css. */
(function () {
  var CSS = '' +
    '.kp{--kp-card:var(--k-surface,var(--card,#1b1e3a));--kp-card2:var(--k-surface2,var(--card2,#232749));--kp-ink:var(--k-ink,var(--ink,#eef0fa));--kp-mute:var(--k-mute,var(--mute,#a4aaca));--kp-line:var(--k-line,var(--line,#353a62));--kp-acc:var(--k-accent,var(--purple,#a685f2))}' +
    '.kp-crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 2px 6px;font-size:15px;color:var(--kp-mute)}' +
    '.kp-crumbs a{color:var(--kp-mute);font-weight:700;text-decoration:none;display:inline-flex;align-items:center;min-height:36px}.kp-crumbs a:hover{color:var(--kp-ink);text-decoration:underline}' +
    '.kp-crumbs b{color:var(--kp-ink)}.kp-crumbs .kp-sep{opacity:.6}' +
    '.kp-q{font-size:24px;margin:8px 2px 12px;text-wrap:balance}' +
    '.kp-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin:0 0 16px}' +
    '.kp-opt{display:flex;align-items:center;gap:14px;min-height:88px;background:var(--kp-card);border:2px solid var(--kp-line);border-radius:16px;padding:14px 16px;text-decoration:none;color:var(--kp-ink);transition:border-color .15s,transform .15s}' +
    '.kp-opt:hover{border-color:var(--kp-acc);transform:translateY(-2px)}.kp-opt:focus-visible{outline:3px solid var(--kp-acc);outline-offset:2px}' +
    '.kp-opt .kp-oi{font-size:34px;line-height:1;flex:none;width:44px;text-align:center}.kp-opt b{display:block;font-size:19px;line-height:1.25}.kp-opt small{display:block;color:var(--kp-mute);font-size:14.5px;margin-top:3px;line-height:1.35}' +
    '.kp-opt .kp-go{margin-left:auto;font-size:22px;color:var(--kp-mute);flex:none}' +
    '.kp-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin:0 0 16px}' +
    '.kp-tile{display:flex;gap:12px;align-items:flex-start;background:var(--kp-card);border:1px solid var(--kp-line);border-radius:12px;padding:14px;text-decoration:none;color:var(--kp-ink);min-height:70px}' +
    '.kp-tile:hover{border-color:var(--kp-acc)}.kp-tile:focus-visible{outline:3px solid var(--kp-acc);outline-offset:2px}' +
    '.kp-tile .kp-ti{font-size:26px;line-height:1;flex:none}.kp-tile b{display:block;font-size:16.5px;line-height:1.3}.kp-tile small{display:block;color:var(--kp-mute);font-size:14px;margin-top:2px}' +
    '.kp-tile .kp-best{display:inline-block;margin-top:4px;font-size:13px;font-weight:800;color:var(--k-good-ink,#9ff0c9)}' +
    '.kp-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:6px 0 18px}' +
    '.kp-all{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 16px;border:1px solid var(--kp-line);border-radius:12px;background:var(--kp-card2);color:var(--kp-ink);font-weight:700;text-decoration:none}' +
    '.kp-all:hover{border-color:var(--kp-acc)}.kp-all:focus-visible{outline:3px solid var(--kp-acc);outline-offset:2px}' +
    '.kp-last{display:inline-flex;align-items:center;gap:6px;min-height:44px;color:var(--kp-mute);font-size:15px}.kp-last a{color:var(--kp-ink);font-weight:700}' +
    '@media (max-width:520px){.kp-opts{grid-template-columns:1fr}.kp-opt{min-height:72px}.kp-q{font-size:21px}}' +
    '@media (prefers-reduced-motion:reduce){.kp-opt{transition:none}.kp-opt:hover{transform:none}}';
  function css() { if (document.getElementById('kp-css')) return; var s = document.createElement('style'); s.id = 'kp-css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* same rule as kit/hub.js: a student never sees a tile the teacher closed in the Teacher Portal; teachers see everything */
  function shut(it) { var F = window.ASLF; return !!(F && typeof F.hit === 'function' && !(F.teacher && !F.preview) && it && it.href && F.hit(it.href)); }
  function clean(node) {
    if (!node || !node.opts) return node;
    var opts = node.opts.map(function (o) {
      if (!o) return null;
      if (o.href) return shut(o) ? null : o;
      if (o.next) { var n = clean(o.next); return n && n.opts.length ? copy(o, { next: n }) : null; }
      var items = (o.items || []).filter(function (it) { return it && !shut(it); });
      return items.length || o.html ? copy(o, { items: items }) : null;
    }).filter(Boolean);
    return copy(node, { opts: opts });
  }
  function copy(a, b) { var c = {}, k; for (k in a) c[k] = a[k]; for (k in b) c[k] = b[k]; return c; }
  function opt(o, base, path) {
    var href = o.href || base + '/' + path.concat(o.key).join('/');
    return '<a class="kp-opt" href="' + esc(href) + '"' + (o.attrs || '') + '><span class="kp-oi" aria-hidden="true">' + (o.icon || '•') + '</span><span><b>' + o.label + '</b>' + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</span><span class="kp-go" aria-hidden="true">›</span></a>';
  }
  function tile(it) {
    return '<a class="kp-tile" href="' + esc(it.href) + '"' + (it.attrs || '') + '><span class="kp-ti" aria-hidden="true">' + (it.icon || '•') + '</span><span><b>' + it.name + '</b>' +
      (it.sub ? '<small>' + it.sub + '</small>' : '') + (it.best != null ? '<span class="kp-best">Best ' + it.best + '%</span>' : it.done ? '<span class="kp-best">✓ Done</span>' : '') + '</span></a>';
  }
  function store(key, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('kpath-' + key) || 'null'); localStorage.setItem('kpath-' + key, JSON.stringify(v)); } catch (e) { return null; } }

  window.KPATH = {
    render: function (o) {
      css();
      var tree = clean(o.tree), base = o.base || '#go', all = o.all || '#all', path = (o.path || []).filter(Boolean);
      var node = tree, trail = [], at = null;
      for (var i = 0; i < path.length; i++) {
        var pick = (node && node.opts || []).filter(function (x) { return x.key === path[i]; })[0];
        if (!pick) { path = path.slice(0, i); break; }
        trail.push({ label: pick.label, path: path.slice(0, i + 1) });
        if (pick.next) node = pick.next; else { at = pick; path = path.slice(0, i + 1); break; }
      }
      var h = '<div class="kp">';
      if (!path.length && o.top) h += o.top;
      if (path.length) {
        h += '<nav class="kp-crumbs" aria-label="Your answers"><a href="' + esc(base) + '">↺ Start over</a>' + trail.map(function (t, k) {
          return '<span class="kp-sep" aria-hidden="true">›</span>' + (k === trail.length - 1 ? '<b>' + t.label + '</b>' : '<a href="' + esc(base + '/' + t.path.join('/')) + '">' + t.label + '</a>');
        }).join('') + '</nav>';
      }
      if (at) {
        if (o.key) store(o.key, { path: path, label: trail.map(function (t) { return t.label.replace(/<[^>]+>/g, ''); }).join(' › ') });
        h += '<h2 class="kp-q">' + (at.title || at.label) + '</h2>' + (at.items.length ? '<div class="kp-tiles">' + at.items.map(tile).join('') + '</div>' : '') + (at.html || '');
      } else {
        h += '<h2 class="kp-q">' + node.q + '</h2><div class="kp-opts">' + node.opts.map(function (x) { return opt(x, base, path); }).join('') + '</div>';
      }
      var last = !path.length && o.key ? store(o.key) : null;
      h += '<div class="kp-foot"><a class="kp-all" href="' + esc(all) + '">☰ View everything on this site</a>' +
        (last && last.path && last.label ? '<span class="kp-last">Last time: <a href="' + esc(base + '/' + last.path.join('/')) + '">' + esc(last.label) + '</a></span>' : '') + '</div>';
      return h + '</div>';
    }
  };
})();

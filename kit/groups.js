/* asl.cool student kit: the course home and side menu (2026-12-15, Colleen: "i like this layout move. apply it to all pages").
   First built for Biology, now shared. A course home asks "What do you want to do?" with Learn / Practice / Simulators / Games / Quiz, unit chips that
   filter every group, a side menu that opens the group you are in, and a "← Group" crumb on every page. Empty groups are left out.

   KG.init({ app, site: 'algebra2', units: [{n,name,color}], acts: [{g,u,href,t,d,us}], groupOf: function(hash){ return 'learn' } })
   KG.home()      html: "What do you want to do?" tiles + unit chips (put it on the home page)
   KG.hub(gid)    html of one group's page (tiles grouped by unit, or flat when a unit chip is on)
   KG.sync()      call after every route change: keeps the side menu, crumb and group memory current
   An act: g = learn|practice|labs|games|tests, u = unit number (0 = across all units), us = [units] for multi-unit acts, href, t (title), d (one line). */
(function () {
  'use strict';
  var GROUPS = [
    { id: 'learn', name: 'Learn', blurb: 'Read a lesson', color: '#4ab0f5' },
    { id: 'practice', name: 'Practice', blurb: 'Try questions', color: '#3ecf8e' },
    { id: 'labs', name: 'Simulators', blurb: 'Explore and experiment', color: '#a685f2' },
    { id: 'games', name: 'Games', blurb: 'Play to review', color: '#f2668b' },
    { id: 'tests', name: 'Quiz', blurb: 'Check what you know', color: '#f5c537' }
  ];
  var cfg = null, mem = { f: 'all', group: 'learn' }, key = '';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { var m = JSON.parse(localStorage.getItem(key) || '{}'); if (m.f) mem.f = m.f; if (m.group) mem.group = m.group; } catch (e) {} }
  function save() { try { localStorage.setItem(key, JSON.stringify(mem)); } catch (e) {} }
  function inF(a, f) { if (f === 'all') return true; var n = +f; return a.u === 0 && !a.us ? true : a.us ? a.us.indexOf(n) >= 0 : a.u === n; }
  /* Teacher Portal (window.ASLF): a part a teacher switched off stays out of every list for students; a signed-in teacher still sees it (the portal marks it) */
  function shut(a) { var F = window.ASLF; return !!(F && typeof F.hit === 'function' && !(F.teacher && !F.preview) && a.href && /^#/.test(a.href) && F.hit(a.href)); }
  function all() { return (typeof cfg.acts === 'function' ? cfg.acts() : cfg.acts).filter(function (a) { return !shut(a); }); }
  function acts(g) { return all().filter(function (a) { return a.g === g && inF(a, mem.f); }); }
  function unitName(n) { var u = cfg.units.filter(function (x) { return x.n === n; })[0]; return u ? u.name : ''; }
  function UW() { return (cfg && cfg.unitWord) || 'Unit'; }
  function chips() {
    var h = '<div class="kg-chips" role="group" aria-label="Show activities for">' +
      ['all'].concat(cfg.units.map(function (u) { return String(u.n); })).map(function (f) {
        return '<button type="button" class="kg-chip" data-kf="' + f + '" aria-pressed="' + (mem.f === f) + '">' + (f === 'all' ? 'All ' + UW().toLowerCase() + 's' : UW() + ' ' + f) + '</button>';
      }).join('') + '</div>';
    return h;
  }
  function tile(a) {
    var un = a.us ? UW() + 's ' + a.us.join(', ') : a.u ? UW() + ' ' + a.u : 'All ' + UW().toLowerCase() + 's';
    return '<a class="kg-act" href="' + a.href + '"><span class="kg-ub">' + esc(un) + '</span><b>' + esc(a.t) + '</b><small>' + esc(a.d || '') + '</small></a>';
  }
  function home() {
    var tiles = GROUPS.map(function (g) {
      var n = acts(g.id).length; if (!n) return '';
      return '<a class="kg-gtile" style="--gc:' + g.color + '" href="#/g/' + g.id + '"><h3>' + g.name + '</h3><p class="kg-blurb">' + g.blurb + '</p><span class="kg-count">' + n + ' ' + (n === 1 ? 'activity' : 'activities') + '</span></a>';
    }).join('');
    return '<div class="label sec" style="margin-top:8px">What do you want to do?</div>' + chips() + '<div class="kg-gtiles">' + tiles + '</div>';
  }
  function hub(gid) {
    var g = GROUPS.filter(function (x) { return x.id === gid; })[0]; if (!g) return home();
    var list = acts(gid), h = '<div class="label" style="color:' + g.color + '">' + g.name + '</div><h2>' + g.name + ': ' + g.blurb + '</h2>' + chips();
    if (!list.length) return h + '<div class="card"><p>Nothing here for ' + (mem.f === 'all' ? 'this course' : UW() + ' ' + mem.f) + ' yet. Choose another unit above.</p></div>';
    if (mem.f !== 'all') return h + '<div class="kg-acts">' + list.map(tile).join('') + '</div>';
    var order = [0].concat(cfg.units.map(function (u) { return u.n; }));
    order.forEach(function (n) {
      var l = list.filter(function (a) { return a.us ? a.us[0] === n : a.u === n; }); if (!l.length) return;
      h += '<h3 class="kg-uh">' + (n ? UW() + ' ' + n + ': ' + esc(unitName(n)) : 'Across all units') + '</h3><div class="kg-acts">' + l.map(tile).join('') + '</div>';
    });
    return h;
  }
  function nav() {
    var cur = cfg.groupOf(location.hash), el = document.getElementById('kg-nav'); if (!el) return;
    var h = '<a class="kg-nl" href="#/"' + (/^#?\/?$/.test(location.hash) ? ' aria-current="page"' : '') + '>Home</a>';
    GROUPS.forEach(function (g) {
      var l = acts(g.id); if (!l.length && cur !== g.id) return;
      var open = cur === g.id;
      h += '<a class="kg-nl kg-ng" href="#/g/' + g.id + '"' + (location.hash === '#/g/' + g.id ? ' aria-current="page"' : '') + '>' + g.name + '</a>';
      if (open) h += '<div class="kg-sub">' + l.map(function (a) { return '<a class="kg-nl kg-leaf" href="' + a.href + '"' + (location.hash === a.href ? ' aria-current="page"' : '') + '>' + esc(a.t) + '</a>'; }).join('') + '</div>';
    });
    el.innerHTML = h;
  }
  function crumbs() {
    var el = document.getElementById('kg-crumbs'); if (!el) return;
    var g = cfg.groupOf(location.hash), grp = GROUPS.filter(function (x) { return x.id === g; })[0];
    if (/^#?\/?$/.test(location.hash) || !grp) { el.innerHTML = ''; return; }
    var inHub = location.hash === '#/g/' + g;
    el.innerHTML = inHub ? '<a href="#/">← Home</a><span class="kg-now">' + grp.name + '</span>' : '<a href="#/g/' + g + '">← ' + grp.name + '</a><span class="kg-now">' + esc((all().filter(function (a) { return a.href === location.hash; })[0] || {}).t || (document.title || '').split(' · ')[0]) + '</span>';
  }
  function sync() { var g = cfg.groupOf(location.hash); if (g) { mem.group = g; save(); } nav(); crumbs(); }
  function init(c) {
    cfg = c; key = 'aslcool.kg.' + c.site; load();
    var app = c.app, wrap = document.createElement('div'); wrap.className = 'kg-layout';
    wrap.innerHTML = '<aside class="kg-side"><nav id="kg-nav" aria-label="Activities"></nav><div class="kg-foot"><a href="../">← asl.cool home</a></div></aside><div class="kg-main"><nav id="kg-crumbs" class="kg-crumbs" aria-label="Where you are"></nav></div>';
    app.parentNode.insertBefore(wrap, app); wrap.querySelector('.kg-main').appendChild(app);
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kf]'); if (!b) return;
      mem.f = b.getAttribute('data-kf'); save();
      var y = window.scrollY; if (typeof c.rerender === 'function') c.rerender(); window.scrollTo(0, y);
      var again = document.querySelector('[data-kf="' + mem.f + '"]'); if (again) again.focus();
    });
    window.addEventListener('hashchange', function () { setTimeout(sync, 0); });
    sync();
  }
  window.KG = { init: init, home: home, hub: hub, sync: sync, GROUPS: GROUPS, filter: function () { return mem.f; } };
})();

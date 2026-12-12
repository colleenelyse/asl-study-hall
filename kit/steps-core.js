/* asl.cool — shared Step-by-Step engine and display (2026-12-11), used by /algebra2 and /geometry.
   Layout from Colleen's sample: the work is one column that grows downward with the equals signs lined up; what we do to both
   sides is written under each side (op row, pink) with a line under it; distributing draws arrows from the factor to each term;
   the final answer is boxed. Each step also has a short "what we do and why" line above its math.
   A skill: { name, goal, gen(), pref:[tags], view(s) → row, moves(s) → [move], done(s), card(s0)?, noStart?, answer(s)? (boxed last row) }
     row: 'left = right' string (split at the first " = "), or { l, r }, or { full: html }, or null (no row).
     move: { label, ok, to, why, tag, op: [underLeft, underRight]?, arrows: true? (draw arrows on the row above) }
   In a row, mark distributing with <span class="df">8</span>(<span class="dt">x</span> + <span class="dt">5</span>).
   States are plain objects; a field named _p holds the problem's fixed data and is left out of state comparison.
   window.STEPS = { render(el, skill, mode), showPath, shortest, options }. Plain ES5. */
(function () {
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function key(s) { return JSON.stringify(s, function (k, v) { return k === '_p' ? undefined : v; }); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
  function okMoves(sk, s) { return sk.moves(s).filter(function (m) { return m.ok; }); }
  function prefRank(sk, m) { var i = (sk.pref || []).indexOf(m.tag); return i < 0 ? 99 : i; }
  function showPath(sk, s0) { var path = [], s = s0;
    for (var n = 0; n < 30 && !sk.done(s); n++) { var ms = okMoves(sk, s); if (!ms.length) break; ms.sort(function (a, b) { return prefRank(sk, a) - prefRank(sk, b); }); path.push(ms[0]); s = ms[0].to; }
    return path; }
  function shortest(sk, s0) { var q = [[s0, []]], seen = {}; seen[key(s0)] = 1;
    while (q.length) { var cur = q.shift(); if (sk.done(cur[0])) return cur[1]; if (cur[1].length > 16) continue;
      okMoves(sk, cur[0]).forEach(function (m) { var k = key(m.to); if (!seen[k]) { seen[k] = 1; q.push([m.to, cur[1].concat([m])]); } }); }
    return null; }
  function dedupe(ms) { var seen = {}; return ms.filter(function (m) { var k = strip(m.label); if (seen[k]) return false; seen[k] = 1; return true; }); }
  function options(sk, s) { var ms = dedupe(sk.moves(s)), good = ms.filter(function (m) { return m.ok; }), bad = shuffle(ms.filter(function (m) { return !m.ok; })).slice(0, Math.max(1, 4 - good.length)); return shuffle(good.concat(bad)); }

  var CSS = '.stp{display:grid;gap:12px}.stp .prob{font-size:clamp(20px,2.6vw,27px);font-weight:800;line-height:1.5}.stp .goal{color:var(--k-mute);font-weight:700;margin:0 0 4px}.stp .pfig{max-width:420px;margin-top:8px}.stp .pfig svg{width:100%;height:auto}' +
    '.stp .sfr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 3px;line-height:1.15}.stp .sfr>span:first-child{border-bottom:2px solid currentColor;padding:0 3px}.stp .sfr>span{padding:0 3px}.stp sup{font-size:.68em}' +
    '.stp .work{position:relative;display:grid;grid-template-columns:auto auto auto minmax(220px,1fr);grid-auto-flow:row dense;column-gap:0;row-gap:0;align-items:end;background:var(--k-surface);border:1px solid var(--k-line);border-radius:14px;padding:14px 16px 18px;overflow-x:auto}' +
    '.stp .work>.c{font-size:clamp(20px,2.5vw,27px);font-weight:700;line-height:1.35;padding:4px 0;white-space:nowrap}.stp .work>.L{grid-column:1;text-align:right}.stp .work>.E{grid-column:2;text-align:center;padding-left:10px;padding-right:10px}.stp .work>.R{grid-column:3;text-align:left;padding-right:12px}.stp .work>.F{grid-column:1/4;white-space:normal}.stp .work>.W{grid-column:1/4;white-space:normal;justify-self:center;text-align:center}' +
    '.stp .work>.o{color:#ff8fb1;font-size:clamp(18px,2.2vw,23px);border-bottom:2px solid var(--k-mute);padding-bottom:2px;margin-bottom:6px}.stp .work>.o.E{border-bottom-color:var(--k-mute)}' +
    '.stp .work>.arr{padding-top:40px}.stp .work .ans{display:inline-block;border:3px solid #4fd1c5;border-radius:10px;padding:4px 14px;margin-top:6px;white-space:normal}' +
    '.stp .work>.say{grid-column:4;align-self:center;font-size:15px;line-height:1.45;background:var(--k-surface2);border-left:5px solid var(--k-accent);border-radius:10px;padding:8px 12px;margin:10px 0 4px 18px;animation:stpin .35s ease both}' +
    '.stp .work>.say .n{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--k-mute);margin-right:6px}.stp .work>.say .do{font-weight:800}.stp .work>.say .why{display:block;margin-top:2px;opacity:.92}' +
    '.stp .work>.gap{grid-column:4}.stp .work>.new{animation:stpin .35s ease both}.stp .arrows{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}' +
    '.stp .alt{display:inline-block;font-size:12px;font-weight:800;color:#ffe49a;background:rgba(245,197,55,.13);border-radius:999px;padding:1px 9px;margin-left:6px}' +
    '.stp .opts{display:grid;gap:8px}.stp .opts button{text-align:left;min-height:48px;padding:10px 14px;border-radius:12px;border:2px solid var(--k-line);background:var(--k-surface2);color:var(--k-ink);font:inherit;font-size:17px;font-weight:700;cursor:pointer}.stp .opts button:hover{border-color:var(--k-accent)}.stp .opts button[disabled]{opacity:.45;cursor:default;text-decoration:line-through}' +
    '.stp .nope{border:2px solid #e0466e;background:rgba(242,102,139,.12);border-radius:12px;padding:10px 14px;margin-top:10px}.stp .tabs{display:flex;gap:8px;flex-wrap:wrap}.stp .tabs .on{background:var(--k-accent);border-color:var(--k-accent);color:var(--k-accent-ink)}' +
    '.stp .sum{display:flex;gap:12px;flex-wrap:wrap}.stp .sum div{flex:1;min-width:150px;background:var(--k-surface2);border-radius:12px;padding:10px;text-align:center}.stp .sum b{display:block;font-size:28px}' +
    '.stp table.syn{border-collapse:collapse;margin:6px 0;font-size:17px}.stp table.syn td{padding:2px 10px;text-align:right}.stp table.syn .bx{border-right:2px solid currentColor;border-bottom:2px solid currentColor}.stp table.syn tr.bot td{border-top:2px solid currentColor;font-weight:800}.stp table.syn tr.bot td:first-child{border-top:0}.stp table.syn .rem{color:#ffe49a}' +
    '.stp .wfig{max-width:420px}.stp .wfig svg{width:100%;height:auto}.stp ol.path{margin:6px 0;padding-left:1.4em}@keyframes stpin{from{opacity:0;transform:translateY(8px)}}@media (prefers-reduced-motion:reduce){.stp .work>*{animation:none!important}}' +
    '@media (max-width:820px){.stp .work>.gap{display:none}.stp .work{grid-template-columns:auto auto auto 1fr;padding:10px 10px 14px}.stp .work>.say{grid-column:1/-1!important;grid-row:auto!important;margin:14px 0 6px;align-self:auto}.stp .work>.F,.stp .work>.W{grid-column:1/-1}}';
  function css() { if (document.getElementById('stpcss')) return; var st = document.createElement('style'); st.id = 'stpcss'; st.textContent = CSS; document.head.appendChild(st); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function rowObj(v) {
    if (v == null) return null;
    if (typeof v === 'object') return v;
    var s = String(v), i = s.indexOf(' = ');
    if (i < 0 || /<br>|<table|&nbsp;or&nbsp;/.test(s)) return { full: s };
    return { l: s.slice(0, i), r: s.slice(i + 3) };
  }
  /* cells for one row; cls: extra class; ans: box it */
  function cells(v, cls, ans) {
    var o = rowObj(v); if (!o) return '';
    cls = cls ? ' ' + cls : '';
    if (ans) return '<div class="c W' + cls + '"><span class="ans">' + (o.full != null ? o.full : o.l + ' = ' + o.r) + '</span></div>';
    if (o.full != null) return '<div class="c F' + cls + '">' + o.full + '</div>';
    return '<div class="c L' + cls + '">' + o.l + '</div><div class="c E' + cls + '">=</div><div class="c R' + cls + '">' + o.r + '</div>';
  }
  function opCells(op, cls) { return '<div class="c L o' + (cls ? ' ' + cls : '') + '">' + (op[0] || '') + '</div><div class="c E o' + (cls ? ' ' + cls : '') + '"></div><div class="c R o' + (cls ? ' ' + cls : '') + '">' + (op[1] || '') + '</div>'; }

  /* the whole work column: start row, then for each step: say-line, op row, new row. last row boxed when finished. */
  function workHTML(sk, s0, steps, fin, tags, newFrom) {
    var rows = [], s = s0;
    if (!sk.noStart) rows.push({ v: sk.view(s0), arr: false, step: -1 });
    steps.forEach(function (m, i) {
      if (m.arrows) for (var j = rows.length - 1; j >= 0; j--) if (rows[j].v != null && !rows[j].say) { rows[j].arr = true; break; }
      rows.push({ say: m, i: i });
      if (m.op) rows.push({ op: m.op, step: i });
      s = m.to; rows.push({ v: sk.view(s), step: i });
    });
    var lastV = null; for (var q0 = rows.length - 1; q0 >= 0; q0--) if (rows[q0].v != null) { lastV = rows[q0]; break; }
    function txt(v) { var o = rowObj(v); return !o ? '' : strip(o.full != null ? o.full : o.l + ' = ' + o.r).replace(/\s/g, ''); }
    if (fin && sk.answer && lastV && txt(lastV.v) === txt(sk.answer(s))) lastV.ans = true;
    else if (fin && sk.answer) rows.push({ v: sk.answer(s), ans: true, step: steps.length - 1 });
    else if (fin) for (var k = rows.length - 1; k >= 0; k--) if (rows[k].v != null && rowObj(rows[k].v)) { rows[k].ans = true; break; }
    var h = '';
    rows.forEach(function (r) {
      var nw = (r.step != null ? r.step : r.i) >= newFrom ? 'new' : '';
      if (r.say) { var t = tags && tags[r.i] || '', span = (r.say.op ? 1 : 0) + (rowObj(sk.view(r.say.to)) ? 1 : 0); h += '<div class="say ' + nw + '" style="grid-row:span ' + Math.max(1, span) + '"><span class="n">Step ' + (r.i + 1) + '</span><span class="do">' + r.say.label + '</span>' + t + '<span class="why">' + r.say.why + '</span></div>'; }
      else if (r.op) h += opCells(r.op, nw);
      else if (r.v != null) h += cells(r.v, (r.arr ? 'arr ' : '') + nw, r.ans) + (r.step === -1 ? '<div class="gap"></div>' : '');
    });
    return '<div class="work" aria-live="polite">' + h + '</div>';
  }
  /* arrows from each .df to the .dt terms in the same row */
  function drawArrows(root) {
    [].forEach.call(root.querySelectorAll('.work'), function (w) {
      var old = w.querySelector('svg.arrows'); if (old) old.remove();
      var wr = w.getBoundingClientRect(), paths = '';
      var cellsA = w.querySelectorAll('.c.arr'); if (!cellsA.length) return;
      [].forEach.call(cellsA, function (c) {
        var dfs = c.querySelectorAll('.df');
        [].forEach.call(dfs, function (df) {
          var grp = df.parentNode, dts = [], n = df.nextSibling;
          // the terms that belong to this factor: .dt spans after it up to the next .df
          var all = [].slice.call(c.querySelectorAll('.df, .dt')), at = all.indexOf(df);
          for (var q = at + 1; q < all.length && !all[q].classList.contains('df'); q++) dts.push(all[q]);
          var a = df.getBoundingClientRect(), x0 = a.left + a.width / 2 - wr.left + w.scrollLeft, y0 = a.top - wr.top + 4;
          dts.forEach(function (dt) { var b = dt.getBoundingClientRect(), x1 = b.left + b.width / 2 - wr.left + w.scrollLeft, y1 = b.top - wr.top + 2, top = Math.min(y0, y1) - 26;
            paths += '<path d="M' + x0 + ' ' + y0 + ' C ' + x0 + ' ' + top + ', ' + x1 + ' ' + top + ', ' + x1 + ' ' + (y1 - 4) + '" fill="none" stroke="#ff8fb1" stroke-width="2.4" marker-end="url(#stpah)"/>'; });
        });
      });
      w.insertAdjacentHTML('beforeend', '<svg class="arrows" width="' + w.scrollWidth + '" height="' + w.scrollHeight + '" aria-hidden="true"><defs><marker id="stpah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#ff8fb1"/></marker></defs>' + paths + '</svg>');
    });
  }
  var resizeT; window.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(function () { var r = document.querySelector('.stp'); if (r) drawArrows(r); }, 150); });

  function render(el, sk, mode) {
    css(); var s0 = sk.gen(), path = null;
    function rowStr(v) { var o = rowObj(v); return !o ? '' : o.full != null ? o.full : o.l + ' = ' + o.r; }
    function head(active) { return '<div class="tabs" role="group" aria-label="Mode"><button class="k-btn k-secondary' + (active === 'show' ? ' on' : '') + '" data-m="show" aria-pressed="' + (active === 'show') + '">Show Me</button><button class="k-btn k-secondary' + (active === 'play' ? ' on' : '') + '" data-m="play" aria-pressed="' + (active === 'play') + '">My Turn</button><button class="k-btn k-tertiary" data-new="1">New Problem</button></div>' +
      '<div class="card">' + (sk.goal ? '<p class="goal">' + esc(sk.goal) + '</p>' : '') + (sk.card ? sk.card(s0) : '<div class="prob">' + rowStr(sk.view(s0)) + '</div>') + '</div>'; }
    function wire() { [].forEach.call(el.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { mode = b.getAttribute('data-m'); draw(); }; });
      el.querySelector('[data-new]').onclick = function () { s0 = sk.gen(); path = null; draw(); }; }
    function draw() { if (mode === 'play') play(); else show(); }
    function after() { drawArrows(el); }
    function show() {
      path = path || showPath(sk, s0); var shown = 0, last = 0;
      function paint() {
        var h = '<div class="stp">' + head('show') + (shown || !sk.noStart ? workHTML(sk, s0, path.slice(0, shown), shown === path.length, null, last) : '') +
          (shown < path.length ? '<div class="row"><button class="k-btn k-primary" id="stnext">Next Step</button><button class="k-btn k-secondary" id="stall">Show All Steps</button><span class="mute">' + shown + ' of ' + path.length + ' steps</span></div>'
          : '<div class="k-next"><p class="k-why">Done in ' + path.length + ' steps. Now you choose the steps: some problems can be solved in more than one order.</p><div class="row"><button class="k-btn k-primary" id="stgo">Try One: My Turn</button><button class="k-btn k-secondary" id="stagain">Show Me Another</button></div></div>') + '</div>';
        el.innerHTML = h; wire(); after();
        var nx = el.querySelector('#stnext'); if (nx) nx.onclick = function () { last = shown; shown++; paint(); var sy = el.querySelectorAll('.say'); if (sy.length) sy[sy.length - 1].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); var b = el.querySelector('#stnext') || el.querySelector('#stgo'); if (b) b.focus({ preventScroll: true }); };
        var al = el.querySelector('#stall'); if (al) al.onclick = function () { last = shown; shown = path.length; paint(); };
        var go = el.querySelector('#stgo'); if (go) go.onclick = function () { mode = 'play'; s0 = sk.gen(); path = null; draw(); };
        var ag = el.querySelector('#stagain'); if (ag) ag.onclick = function () { s0 = sk.gen(); path = null; draw(); };
      }
      paint();
    }
    function play() {
      var hist = [s0], taken = [], tags = [], wrong = 0, hints = 0, note = '', dis = {}, opts = null, last = 0;
      function cur() { return hist[hist.length - 1]; }
      function paint() {
        var s = cur(), fin = sk.done(s), h = '<div class="stp">' + head('play') + (taken.length || !sk.noStart ? workHTML(sk, s0, taken, fin, tags, last) : '');
        if (!fin) {
          if (!opts) opts = options(sk, s);
          h += '<div class="card"><p style="font-weight:800;font-size:19px;margin:0 0 10px">What should you do next?</p><div class="opts">' + opts.map(function (m, i) { return '<button data-o="' + i + '"' + (dis[i] ? ' disabled' : '') + '>' + m.label + '</button>'; }).join('') + '</div>' + note +
            '<div class="row" style="margin-top:10px"><button class="k-btn k-tertiary" id="sthint">Stuck? Show the next step</button>' + (taken.length ? '<button class="k-btn k-tertiary" id="stundo">↩ Undo last step</button>' : '') + '</div></div>';
        } else {
          var best = shortest(sk, s0) || [], mine = taken.length;
          h += '<div class="card"><h3>✅ Solved!</h3><div class="sum"><div><b>' + mine + '</b>your steps</div><div><b>' + best.length + '</b>shortest way</div><div><b>' + wrong + '</b>tries that didn’t work</div></div>' +
            (mine > best.length ? '<p>You found a way that works. A shorter path:</p><ol class="path">' + best.map(function (m) { return '<li>' + m.label + '</li>'; }).join('') + '</ol>' : '<p>' + (mine === best.length ? 'That is the shortest way. ' : '') + (hints ? '' : 'Nicely done.') + '</p>') +
            '<div class="row"><button class="k-btn k-primary" id="stmore">Next Problem</button><button class="k-btn k-secondary" id="stshow">Show Me One</button><button class="k-btn k-tertiary" id="stredo">↩ Solve this one a different way</button></div></div>';
        }
        el.innerHTML = h + '</div>'; wire(); after();
        [].forEach.call(el.querySelectorAll('[data-o]'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-o'), m = opts[i];
          if (!m.ok) { wrong++; dis[i] = 1; note = '<div class="nope" role="status"><b>Not this step.</b> ' + m.why + '</div>'; paint(); return; }
          var sp = showPath(sk, s); take(m, sp.length && strip(sp[0].label) !== strip(m.label) ? '<span class="alt">Another way that works</span>' : ''); }; });
        var hb = el.querySelector('#sthint'); if (hb) hb.onclick = function () { var sp = showPath(sk, cur()); if (sp.length) { hints++; take(sp[0], '<span class="alt">Shown as a hint</span>'); } };
        var ub = el.querySelector('#stundo'); if (ub) ub.onclick = function () { hist.pop(); taken.pop(); tags.pop(); last = taken.length; reset(); paint(); };
        var mb = el.querySelector('#stmore'); if (mb) mb.onclick = function () { s0 = sk.gen(); play(); };
        var sb = el.querySelector('#stshow'); if (sb) sb.onclick = function () { mode = 'show'; s0 = sk.gen(); path = null; draw(); };
        var rb = el.querySelector('#stredo'); if (rb) rb.onclick = function () { hist = [s0]; taken = []; tags = []; wrong = 0; hints = 0; last = 0; reset(); paint(); };
      }
      function reset() { note = ''; dis = {}; opts = null; }
      function take(m, tag) { last = taken.length; hist.push(m.to); taken.push(m); tags.push(tag); reset(); paint();
        var sy = el.querySelectorAll('.say'); if (sy.length) sy[sy.length - 1].scrollIntoView({ block: 'nearest' });
        var f = el.querySelector('.opts button:not([disabled])') || el.querySelector('#stmore'); if (f) f.focus({ preventScroll: true }); }
      paint();
    }
    draw();
  }
  window.STEPS = { render: render, showPath: showPath, shortest: shortest, options: options, key: key, rowObj: rowObj };
})();

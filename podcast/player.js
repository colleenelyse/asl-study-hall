/* asl.cool shared podcast player (2026-12-08, first used by the permit course at /dmv; made to reuse in Adulting, chem, etc.)
   Use:  <script src="../podcast/player.js"></script>
         Podcast.mount(element, episode, { key: 'aslcool-permit-pod', safety: 'drive', vars: { '--card2': 'var(--bg2)' } });
   opts.vars = CSS variables for this page's look (--card, --card2, --line, --ink, --mute, --purple = accent, --pod-playink = text on the play button).
   episode = { id, title, sub, audio: 'url.m4a', minutes, draft: true|false,
               hosts: { lane: { name: 'Ms. Lane', color: '#a685f2' }, ... },
               lines: [ { t: 12.3, who: 'lane', text: '…' }, { t: 20, who: 'pause', text: 'Think…' } ] }
   t = the second the line starts (optional: without times the transcript still shows, it just doesn't follow along).
   opts.stage = true adds a picture panel above the transcript; opts.onLine(i, stageEl) is called whenever the current line
   changes (i = -1 before the first line), so a page can draw something for each line (asl.cool/micro builds graphs, 2026-12-10).
   Saves only where each episode stopped and its speed, in this browser (localStorage opts.key). Nothing is sent anywhere. */
(function () {
  var CSS = '.pod{background:var(--card,#1b1e3a);border:1px solid var(--line,#353a62);border-radius:14px;padding:14px 16px;margin-bottom:14px;color:var(--ink,#eef0fa)}' +
    '.pod h3{margin:0 0 2px;font-size:19px}.pod .psub{color:var(--mute,#a4aaca);font-size:14px;margin-bottom:8px}' +
    '.pod .psafe{background:rgba(242,102,139,.14);color:#ffc2d2;border-radius:10px;padding:8px 12px;font-size:14px;font-weight:700;margin:6px 0 10px}' +
    '.pod .pdraft{display:inline-block;background:var(--warnbg,rgba(245,197,55,.15));color:var(--warnink,#ffe49a);border-radius:999px;padding:1px 9px;font-size:12.5px;font-weight:800;margin-left:6px;vertical-align:middle}' +
    '.pod .pbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}' +
    '.pod .pb{border:1px solid var(--line,#353a62);background:var(--card2,#232749);color:inherit;border-radius:10px;padding:8px 12px;font:inherit;font-weight:800;cursor:pointer;min-width:44px;min-height:44px}' +
    '.pod .pb:hover{border-color:var(--purple,#a685f2)}.pod .pb.play{background:var(--purple,#a685f2);border-color:var(--purple,#a685f2);color:var(--pod-playink,#140c2e);min-width:64px;font-size:20px}' +
    '.pod .pt{font-variant-numeric:tabular-nums;color:var(--mute,#a4aaca);font-size:14px;white-space:nowrap}' +
    '.pod input[type=range]{flex:1 1 200px;accent-color:var(--purple,#a685f2);min-width:120px;height:28px}' +
    '.pod .ptx{margin-top:12px;max-height:420px;overflow:auto;border-top:1px solid var(--line,#353a62);padding-top:8px}' +
    '.pod .ptx.all{max-height:none}' +
    '.pod .pl{display:block;width:100%;text-align:left;background:none;border:none;color:inherit;font:inherit;padding:6px 8px;border-radius:8px;cursor:pointer;line-height:1.45}' +
    '.pod .pl:hover{background:rgba(166,133,242,.12)}.pod .pl.on{background:rgba(166,133,242,.24)}' +
    '.pod .pl b{margin-right:6px}.pod .pl.pz{color:var(--mute,#a4aaca);font-style:italic}' +
    '.pod .prow{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}' +
    '.pod .pq{border:none;background:none;color:var(--mute,#a4aaca);font:inherit;font-size:14px;cursor:pointer;text-decoration:underline}' +
    '.pod .pstage{margin-top:12px}' +
    '.pod .perr{color:var(--pod-err,#ffc2d2);font-size:14px;margin-top:6px}' +
    '@media print{.pod .pbar,.pod .psafe,.pod .prow{display:none}.pod .ptx{max-height:none;border:none}}';
  var SAFETY = {
    drive: '🚫 Not while you drive. Listen at home, on the bus, or as a passenger. With a permit, your eyes and ears belong on the road.'
  };
  var SPEEDS = [0.75, 1, 1.25, 1.5, 2];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mmss(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var playing = null;   // only one episode plays at a time on a page

  function mount(el, ep, opts) {
    opts = opts || {};
    if (!document.getElementById('podcss')) { var st = document.createElement('style'); st.id = 'podcss'; st.textContent = CSS; document.head.appendChild(st); }
    var key = opts.key || 'aslcool-pod', saved = load(key), mine = saved[ep.id] || {};
    var hosts = ep.hosts || {}, lines = ep.lines || [];
    var timed = lines.length && lines.every(function (l) { return typeof l.t === 'number'; });
    var safety = opts.safety === undefined ? null : (SAFETY[opts.safety] || opts.safety);
    var vars = Object.keys(opts.vars || {}).map(function (k) { return k + ':' + opts.vars[k]; }).join(';');
    el.innerHTML = '<div class="pod"' + (vars ? ' style="' + esc(vars) + '"' : '') + ' role="region" aria-label="Podcast: ' + esc(ep.title) + '">' +
      '<h3>🎧 ' + esc(ep.title) + (ep.draft ? '<span class="pdraft">Draft</span>' : '') + '</h3>' +
      (ep.sub ? '<div class="psub">' + esc(ep.sub) + '</div>' : '') +
      (safety ? '<div class="psafe">' + esc(safety) + '</div>' : '') +
      (ep.audio ? '<div class="pbar">' +
        '<button class="pb play" data-a="play" aria-label="Play">▶</button>' +
        '<button class="pb" data-a="back" aria-label="Back 15 seconds" title="Back 15 seconds">↺ 15</button>' +
        '<button class="pb" data-a="fwd" aria-label="Forward 15 seconds" title="Forward 15 seconds">15 ↻</button>' +
        '<input type="range" min="0" max="1000" value="0" aria-label="Where you are in the episode">' +
        '<span class="pt">0:00 / ' + (ep.minutes ? ep.minutes + ' min' : '…') + '</span>' +
        '<button class="pb" data-a="speed" aria-label="Speed" title="Speed">1×</button></div>' : '<div class="psub">The audio isn’t ready yet. You can read the transcript.</div>') +
      '<div class="perr" hidden></div>' + (opts.stage ? '<div class="pstage" aria-live="polite"></div>' : '') +
      (lines.length ? '<div class="prow"><b>Transcript</b><button class="pq" data-a="all">Show it all</button></div><div class="ptx" aria-live="off">' + lines.map(function (l, i) {
        var h = hosts[l.who], pz = l.who === 'pause';
        return '<button class="pl' + (pz ? ' pz' : '') + '" data-i="' + i + '"' + (timed ? '' : ' tabindex="-1"') + '>' +
          (h ? '<b style="color:' + esc(h.color || 'inherit') + '">' + esc(h.name) + ':</b>' : '') + (pz ? '⏸ ' : '') + esc(l.text) + '</button>';
      }).join('') + '</div>' : '') + '</div>';
    var box = el.firstChild, q = function (s) { return box.querySelector(s); };
    var tx = q('.ptx');
    if (tx && !timed && opts.onLine) tx.querySelectorAll('.pl').forEach(function (b) { b.removeAttribute('tabindex'); });
    if (tx) q('[data-a=all]').onclick = function () { var all = tx.classList.toggle('all'); this.textContent = all ? 'Show less' : 'Show it all'; };
    var stage = q('.pstage'), seen = -2;
    function onLine(i) { if (opts.onLine && i !== seen) { seen = i; opts.onLine(i, stage); } }
    onLine(-1);
    if (!ep.audio) {   // no audio yet: tapping a line still shows its picture
      if (tx && opts.onLine) tx.onclick = function (e) { var b = e.target.closest('.pl'); if (!b) return; var on = tx.querySelector('.pl.on'); if (on) on.classList.remove('on'); b.classList.add('on'); onLine(+b.dataset.i); };
      return { stop: function () {} };
    }

    var a = new Audio(); a.preload = 'metadata'; a.src = ep.audio;
    var bar = q('input'), tm = q('.pt'), pb = q('[data-a=play]'), sp = q('[data-a=speed]'), err = q('.perr'), cur = -1, dragging = false;
    var rate = SPEEDS.indexOf(saved._speed) >= 0 ? saved._speed : 1;
    function setRate(r) { rate = r; a.playbackRate = r; sp.textContent = r + '×'; saved = load(key); saved._speed = r; store(key, saved); }
    setRate(rate);
    a.addEventListener('loadedmetadata', function () { if (mine.at && mine.at < a.duration - 5) a.currentTime = mine.at; tick(); });
    function remember() { saved = load(key); saved[ep.id] = { at: Math.round(a.currentTime), done: a.ended || (saved[ep.id] || {}).done || (a.duration > 0 && a.currentTime > a.duration * 0.97) }; store(key, saved); }
    function tick() {
      var d = a.duration || 0;
      if (!dragging && d) bar.value = Math.round(a.currentTime / d * 1000);
      tm.textContent = mmss(a.currentTime) + ' / ' + (d ? mmss(d) : (ep.minutes ? ep.minutes + ' min' : '…'));
      if (timed && tx) {
        var i = -1; for (var k = 0; k < lines.length; k++) { if (lines[k].t <= a.currentTime + 0.15) i = k; else break; }
        if (i !== cur) {
          if (cur >= 0) tx.children[cur].classList.remove('on');
          cur = i;
          onLine(i);
          if (i >= 0) { var b = tx.children[i]; b.classList.add('on'); if (!a.paused) { var top = b.offsetTop - tx.offsetTop - tx.clientHeight / 3; tx.scrollTo({ top: top, behavior: 'smooth' }); } }
        }
      }
    }
    a.addEventListener('timeupdate', tick);
    a.addEventListener('play', function () { if (playing && playing !== a) playing.pause(); playing = a; pb.textContent = '❚❚'; pb.setAttribute('aria-label', 'Pause'); });
    a.addEventListener('pause', function () { pb.textContent = '▶'; pb.setAttribute('aria-label', 'Play'); remember(); });
    a.addEventListener('ended', function () { remember(); if (opts.onDone) opts.onDone(ep); });
    a.addEventListener('error', function () { err.hidden = false; err.textContent = 'The audio didn’t load. Check the internet connection, then reload the page.'; });
    var last = 0; a.addEventListener('timeupdate', function () { if (Date.now() - last > 5000) { last = Date.now(); remember(); } });
    function go(t) { if (!isFinite(a.duration)) return; a.currentTime = Math.max(0, Math.min(a.duration - 0.2, t)); tick(); }
    pb.onclick = function () { if (a.paused) { if (a.ended) a.currentTime = 0; a.play().catch(function () {}); } else a.pause(); };
    q('[data-a=back]').onclick = function () { go(a.currentTime - 15); };
    q('[data-a=fwd]').onclick = function () { go(a.currentTime + 15); };
    sp.onclick = function () { setRate(SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length]); };
    bar.oninput = function () { dragging = true; if (a.duration) tm.textContent = mmss(bar.value / 1000 * a.duration) + ' / ' + mmss(a.duration); };
    bar.onchange = function () { dragging = false; if (a.duration) go(bar.value / 1000 * a.duration); };
    if (tx && timed) tx.onclick = function (e) { var b = e.target.closest('.pl'); if (!b) return; go(lines[+b.dataset.i].t); if (a.paused) a.play().catch(function () {}); };
    box.addEventListener('keydown', function (e) { if (e.target.tagName === 'INPUT') return; if (e.key === 'k' || (e.key === ' ' && e.target === box)) { e.preventDefault(); pb.click(); } });
    return { audio: a, stop: function () { a.pause(); a.removeAttribute('src'); a.load(); } };
  }
  function progress(key, id) { var s = load(key)[id]; return s || null; }
  window.Podcast = { mount: mount, progress: progress, SAFETY: SAFETY };
})();

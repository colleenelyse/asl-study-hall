/* asl.cool/chem: Parking Garage, a hands-on lab (Unit 4: why the periodic table is shaped the way it is; period and group
   from the Bohr model, first 20 elements). Familiar first: cars park on the lowest level with a free spot. Level 1 has
   2 spots, levels 2 and 3 have 8, level 4 (as far as we go) has 2. Which level is the top car on, and how many cars are
   on that level? Then real atoms: the same filling as a Bohr model (2, 8, 8, 2), the top shell = the period (row),
   electrons on the top shell = valence electrons = which column. Tap the element's spot on a 20-element table. */
(function () {
  'use strict';
  var C = window.Chem;
  var CAP = [2, 8, 8, 2], BLUE = '#2563eb', RED = '#dc2626';
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function fill(n) { var out = [], left = n; CAP.forEach(function (c) { var k = Math.min(c, left); out.push(k); left -= k; }); return out; }
  function topLevel(n) { var f = fill(n), t = 0; f.forEach(function (k, i) { if (k) t = i + 1; }); return t; }
  function col8(z) { var e = C.PT[z - 1]; return e.g <= 2 ? e.g : e.g - 10; }       // the column 1-8 in the short table
  function make() {
    var p = { miss: 0, n: 0 };
    p.Z = fam() ? C.pick([3, 5, 7, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 6, 8, 10, 4]) : 1 + Math.floor(Math.random() * 20);
    if (!fam() && p.Z <= 2 && Math.random() < 0.6) p.Z = 3 + Math.floor(Math.random() * 18);
    p.el = fam() ? null : C.PT[p.Z - 1];
    p.top = topLevel(p.Z); p.val = fill(p.Z)[p.top - 1];
    return p;
  }
  function garage() {
    var W = 420, lv = 4, LH = 46, h = '', f = fill(P.n), top = 30, H = top + lv * LH + 40;
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    for (var L = 0; L < lv; L++) {
      var y = top + (lv - 1 - L) * LH, cap = CAP[L], sw = 32, x0 = 112;
      h += '<rect x="30" y="' + y + '" width="' + (W - 60) + '" height="' + (LH - 6) + '" rx="4" fill="#1f2547" stroke="#3a3f6b"/><text x="40" y="' + (y + LH / 2) + '" font-size="15" font-weight="800" fill="#cbd5e1" dy="4">Level ' + (L + 1) + '</text>';
      for (var s = 0; s < cap; s++) {
        var x = x0 + s * sw;
        h += '<rect x="' + (x - 13) + '" y="' + (y + 6) + '" width="26" height="' + (LH - 18) + '" rx="3" fill="none" stroke="#475569" stroke-dasharray="3 2"/>';
        if (s < f[L]) h += '<g><rect x="' + (x - 11) + '" y="' + (y + 10) + '" width="22" height="' + (LH - 26) + '" rx="5" fill="' + BLUE + '"/><rect x="' + (x - 7) + '" y="' + (y + 13) + '" width="14" height="7" rx="2" fill="#bfdbfe"/><circle cx="' + (x - 6) + '" cy="' + (y + LH - 15) + '" r="2.5" fill="#111"/><circle cx="' + (x + 6) + '" cy="' + (y + LH - 15) + '" r="2.5" fill="#111"/></g>';
      }
      h += '<text x="' + (W - 36) + '" y="' + (y + LH / 2 + 4) + '" text-anchor="end" font-size="14" fill="#cbd5e1">' + f[L] + '/' + cap + '</text>';
    }
    h += '<rect x="20" y="' + (top + lv * LH - 4) + '" width="' + (W - 40) + '" height="8" fill="#475569"/><text x="' + W / 2 + '" y="' + (H - 12) + '" text-anchor="middle" font-size="13" fill="#cbd5e1">🅿️ street level · ' + P.n + ' car' + (P.n === 1 ? '' : 's') + ' parked</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="the parking garage" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  function bohr() {
    var W = 300, H = 300, cx = 150, cy = 150, f = fill(P.n), h = '';
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    [38, 66, 94, 122].forEach(function (r, L) {
      h += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#475569" stroke-dasharray="' + (f[L] ? '0' : '4 4') + '"/>';
      for (var i = 0; i < f[L]; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / CAP[L] + (L === 3 ? 0 : L * 0.2); h += '<circle cx="' + (cx + r * Math.cos(a)).toFixed(1) + '" cy="' + (cy + r * Math.sin(a)).toFixed(1) + '" r="7" fill="' + BLUE + '" stroke="#fff" stroke-width="1.2"/>'; }
    });
    h += '<circle cx="' + cx + '" cy="' + cy + '" r="24" fill="' + RED + '" stroke="#0008" stroke-width="1.5"/><text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">' + P.Z + '+</text><text x="' + cx + '" y="' + (cy + 12) + '" text-anchor="middle" font-size="9" fill="#fff">' + P.el.s + '</text>';
    h += '<text x="14" y="22" font-size="12" fill="#cbd5e1">' + P.n + ' electron' + (P.n === 1 ? '' : 's') + ': ' + f.filter(function (k) { return k; }).join(', ') + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Bohr model" style="width:100%;max-width:340px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  /* the first 20 elements, 4 rows x 8 columns; tap to answer */
  function table(show) {
    var h = '<table class="mini"><tr><th></th>' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>';
    for (var r = 1; r <= 4; r++) {
      h += '<tr><th>' + r + '</th>';
      for (var c = 1; c <= 8; c++) {
        var e = null; for (var z = 1; z <= 20; z++) { var q = C.PT[z - 1]; if (q.per === r && col8(z) === c) e = q; }
        if (r === 1 && c === 8) e = C.PT[1];
        h += e ? '<td><button class="cell' + (show && e.z === P.Z ? ' hit' : '') + '" data-z="' + e.z + '">' + (show || e.z !== P.Z ? e.s : '?') + '</button></td>' : '<td></td>';
      }
      h += '</tr>';
    }
    return h + '</table><div class="note">Rows = periods. Columns = valence electrons (the short table: groups 1, 2, 13 to 18).</div>';
  }
  var CSS = '<style>.pg .fb{display:block}.pg .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.pg .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.pg .sfb{margin-top:6px;font-size:15px}' +
    '.pg .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center}@media(max-width:620px){.pg .grid2{grid-template-columns:1fr}}.pg .ctl{display:flex;gap:8px;justify-content:center;margin-top:6px}' +
    '.pg table.mini{border-collapse:separate;border-spacing:3px;margin:8px auto}.pg table.mini th{font-size:12px;color:#a4aaca;padding:0 4px}.pg .cell{width:38px;height:38px;border-radius:8px;border:1px solid #3a3f6b;background:#252a55;color:#eef0fa;font-weight:800;font-size:14px;cursor:pointer;padding:0}.pg .cell.hit{background:#22c55e;color:#06210f}.pg .cell:disabled{cursor:default}.pg .note{font-size:13px;color:#9aa3d6;text-align:center}' +
    '.pg table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.pg table.map td,.pg table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.pg table.map th{background:#252a55}</style>';
  C.LAB_GARAGE = {
    id: 'garagelab', title: 'Parking Garage', icon: '🅿️', unit: [4], lab: true,
    blurb: 'Cars park on the lowest level with an open spot: 2 on level 1, 8 on levels 2 and 3. Which level is the top car on? Then do it with electrons, and find the element’s seat on the periodic table.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card pg"><div class="levelhead"><a class="back" href="#/unit/4">↩ Return to Unit 4</a><h2>🅿️ Parking Garage</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="pgM"><button class="chipbtn" data-m="fam">🚗 Garage</button><button class="chipbtn" data-m="real">⚛️ Real atoms</button><span class="streak" id="pgS"></span></div><div id="pgB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: shells and the periodic table</summary><ul><li>Electrons fill the lowest shell first: <b>2</b>, then <b>8</b>, then <b>8</b>, then 2 (for the first 20 elements).</li><li>Number of shells used = the <b>period</b> (row).</li><li>Electrons on the outer shell = <b>valence electrons</b> = the column (groups 1, 2, 13 to 18 → 1 to 8). Helium has 2 but sits over the noble gases: its shell is full.</li><li>Same column = same number of valence electrons = similar behavior.</li></ul></details>';
      var B = stage.querySelector('#pgB');
      stage.querySelectorAll('#pgM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function draw() { B.querySelector('#pgV').innerHTML = fam() ? garage() : bohr(); }
      function fresh() {
        stage.querySelectorAll('#pgM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#pgS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div class="qbox"><b>Step 1:</b> ' + (fam() ? '<b>' + P.Z + ' cars</b> show up. Park them one at a time. Each car takes the lowest level with an open spot.' :
          '<b>' + P.el.n + ' (' + P.el.s + ')</b> has atomic number <b>' + P.Z + '</b>, so a neutral atom has <b>' + P.Z + ' electrons</b>. Add them one at a time.') +
          '</div><div class="grid2"><div id="pgV"></div><div><div class="ctl" id="pgCtl"><button class="btn primary" id="pgAdd">' + (fam() ? '🚗 Park a car' : '➕ Add an electron') + '</button><button class="btn" id="pgAll">Add the rest</button></div><div id="pgT"></div></div></div><div id="pgQ"></div>';
        B.querySelector('#pgAdd').onclick = function () { add(1); };
        B.querySelector('#pgAll').onclick = function () { add(P.Z); };
        draw();
      }
      var timer = 0;
      function add(k) {
        if (k > 1) { clearInterval(timer); timer = setInterval(function () { if (!B.isConnected || P.n >= P.Z) { clearInterval(timer); return; } P.n++; draw(); if (P.n >= P.Z) { clearInterval(timer); built(); } }, 110); return; }
        if (P.n >= P.Z) return; P.n++; draw(); if (P.n >= P.Z) built();
      }
      function built() { B.querySelector('#pgCtl').style.display = 'none'; setTimeout(q1, 400); }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#pgQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function q1() {
        var f = fill(P.Z).filter(function (k) { return k; }).join(', ');
        q('<b>Step 2:</b> ' + (fam() ? 'Which <b>level</b> is the top car on?' : 'How many <b>shells</b> does it use? (That’s its <b>period</b>, its row.)'), [1, 2, 3, 4].map(function (n) { return { h: (fam() ? 'Level ' : '') + n, ok: n === P.top }; }),
          'Filled ' + f + ': the top ' + (fam() ? 'car is on level' : 'shell used is shell') + ' <b>' + P.top + '</b>.', q2);
      }
      function q2() {
        var opts = []; [P.val, P.Z, CAP[P.top - 1], Math.max(1, P.val - 1), P.val + 1].forEach(function (v) { if (v > 0 && !opts.some(function (o) { return o.h === v; }) && opts.length < 4) opts.push({ h: v, ok: v === P.val }); });
        q('<b>Step 3:</b> How many ' + (fam() ? 'cars are on the <b>top level</b>?' : 'electrons are on the <b>outer shell</b>? (Its <b>valence electrons</b>.)'), C.shuffle(opts),
          'Count only the ' + (fam() ? 'top level' : 'outer shell') + ': <b>' + P.val + '</b>.', fam() ? done : q3);
      }
      function q3() {
        var T = B.querySelector('#pgT');
        T.innerHTML = '<div class="qbox"><b>Step 4:</b> Period ' + P.top + ', ' + P.val + ' valence electron' + (P.val === 1 ? '' : 's') + '. Tap where <b>' + P.el.s + '</b> sits.' + table(false) + '<div class="sfb"></div></div>';
        T.querySelectorAll('.cell').forEach(function (b) {
          b.onclick = function () {
            if (+b.dataset.z === P.Z) { T.querySelector('.qbox').innerHTML = '✅ Row ' + P.top + ', column ' + col8(P.Z) + '.' + table(true); T.querySelectorAll('.cell').forEach(function (x) { x.disabled = true; }); done(); }
            else { P.miss++; b.disabled = true; b.style.opacity = .45; T.querySelector('.sfb').innerHTML = '❌ Not quite. Go down to row <b>' + P.top + '</b>, then across to column <b>' + (P.Z === 2 ? '8 (helium’s shell is full, so it sits over the noble gases)' : P.val) + '</b>.'; }
          };
        });
        B.querySelector('#pgQ').innerHTML = '';
      }
      function done() {
        var Q = B.querySelector('#pgQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#pgS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 Level ' + P.top + ', ' + P.val + ' car' + (P.val === 1 ? '' : 's') + ' on top. In an atom that would be period ' + P.top + ' with ' + P.val + ' valence electron' + (P.val === 1 ? '' : 's') + '.' :
          '🎉 ' + P.el.n + ': period ' + P.top + ', ' + P.val + ' valence electron' + (P.val === 1 ? '' : 's') + '.' +
          '<table class="map"><tr><th>🚗 Garage</th><th>⚛️ Atom</th></tr><tr><td>a car</td><td>an electron</td></tr><tr><td>a level (2, 8, 8 spots)</td><td>a shell (2, 8, 8 electrons)</td></tr><tr><td>park on the lowest open level</td><td>fill the lowest shell first</td></tr><tr><td>the top level used</td><td>the period (row)</td></tr><tr><td>cars on the top level</td><td>valence electrons (column)</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="pgN">Next →</button>' + (fam() ? '<button class="btn" id="pgR">⚛️ Try real atoms</button>' : '') + '</div></div>';
        Q.querySelector('#pgN').onclick = fresh;
        var r = Q.querySelector('#pgR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._pg = { make: function (m) { mode = m; return make(); }, fill: fill, col8: col8 };
})();

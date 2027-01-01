/* Calc: the app. Everything is kept on this device (localStorage), and nothing is sent anywhere. */
(function () {
'use strict';
const E = ENG, { Field, draw, say, clone, h, box } = MATH, { K, HELP, PADS, COLORS, TOOLS, SOLVE, FEAT, PRESETS } = KEYS;
const { PIC, ABOUT, THING, forCourse, problem } = FORMS;
const $ = s => document.querySelector(s), KEY = 'aslcool-calc-v1', LINES = ['#C2362B', '#1F61B2', '#1B7552', '#7A3FC0', '#A85B00', '#0C7280'], LINES_D = ['#FF8A7A', '#7DB6FF', '#6FD6A6', '#C6A2FF', '#FFC266', '#66D3E0'];
const btn = (text, cls, fn, o = {}) => { const b = h('button', cls); b.type = 'button'; if (o.html) b.innerHTML = o.html; else b.textContent = text; if (o.label) b.setAttribute('aria-label', o.label); if (fn) b.addEventListener('click', fn); return b; };
const uid = () => 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);

/* ---------- saved state ---------- */
const fromPreset = id => Object.assign({ id, preset: id, deg: true }, clone(PRESETS[id]));
const blankWork = () => ({ hist: {}, vars: {}, lines: [{ row: [] }], sliders: {}, view: null, table: { start: '-5', step: '1' }, stats: { rows: [['', ''], ['', ''], ['', '']], plot: false, kind: 'lin' }, solve: {}, forms: {}, tool: {} });
let S = { v: 1, cur: 'four', calcs: Object.keys(PRESETS).map(fromPreset), look: 'auto', place: -1, lock: null, work: blankWork(), seen: 0, hasForms: 1 };
/* only known buttons, tools, and settings ever get in, from storage or from a shared link */
function tidy(c) {
  if (!c || typeof c !== 'object') return null; const pick = (a, set) => Array.isArray(a) ? [...new Set(a.filter(k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(set, k)))] : [];
  const o = { id: typeof c.id === 'string' ? c.id.slice(0, 40) : uid(), preset: PRESETS[c.preset] ? c.preset : 'scientific', name: String(c.name || 'My calculator').slice(0, 30), about: String(c.about || '').slice(0, 80), color: COLORS[c.color] ? c.color : 'navy', pad: c.pad === 'four' ? 'four' : 'sci', fn: pick(c.fn, K).filter(k => K[k].g), tools: pick(c.tools, TOOLS), solve: pick(c.solve, SOLVE), feat: {}, deg: c.deg !== false };
  if (!o.tools.includes('calc')) o.tools.unshift('calc'); o.tools = Object.keys(TOOLS).filter(t => o.tools.includes(t)); if (o.tools.includes('solve') && !o.solve.length) o.tools = o.tools.filter(t => t !== 'solve'); for (const k in FEAT) o.feat[k] = !!(c.feat && c.feat[k]); return o;
}
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { S = Object.assign(S, s); S.calcs = s.calcs.map(tidy).filter(Boolean); S.work = Object.assign(blankWork(), s.work); if (!S.calcs.length) S.calcs = Object.keys(PRESETS).map(fromPreset);
  if (!s.hasForms) { S.calcs.forEach(c => { if (PRESETS[c.preset].tools.includes('forms') && !c.tools.includes('forms')) c.tools.push('forms'); }); S.hasForms = 1; }
  if (!s.hasNeg) S.calcs.forEach(c => { if (PRESETS[c.preset].fn.includes('neg') && c.pad === 'sci') { c.fn = c.fn.filter(k => k !== 'neg'); const i = c.fn.indexOf('rp'); c.fn.splice(i < 0 ? c.fn.length : i + 1, 0, 'neg'); } }); } } catch (e) {}   // calculators saved before the formula cards or the (−) key get them once
S.hasNeg = 1;
let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 150); }, saveNow = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
addEventListener('pagehide', saveNow); document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
const C = () => S.calcs.find(c => c.id === S.cur) || S.calcs[0], W = () => S.work, hist = () => W().hist[C().id] || (W().hist[C().id] = []);
const tool = () => { const t = W().tool[C().id]; return C().tools.includes(t) ? t : 'calc'; };

/* ---------- values that can be saved: exact ones as math, the rest as decimals ---------- */
const pack = v => v.e ? { r: E.exactRow(v.e) } : { n: v.re, m: v.im || 0 };
const cache = new Map();
function unpack(p) { if (!p) return undefined; if (!p.r) return { e: null, re: p.n, im: p.m || 0 }; const k = JSON.stringify(p.r); if (!cache.has(k)) { if (cache.size > 400) cache.clear(); const v = E.evaluate(p.r, { complex: true, deg: true }); cache.set(k, { e: v.e, re: v.re, im: v.im }); } return cache.get(k); }
const asVar = v => v.e || v.re;
function env(o = {}) {
  const c = C(), vars = {}; for (const k in W().vars) { const v = unpack(W().vars[k]); if (v) vars[k] = asVar(v); }
  for (const k in W().sliders) vars[k] = E.evaluate(String(W().sliders[k].v).split('')).e;
  const last = hist()[hist().length - 1];
  return Object.assign({ deg: c.deg, complex: c.feat.cx, chain: c.feat.chain, show: { frac: c.feat.frac, rad: c.feat.rad }, ans: last ? unpack(last.v) : null, vars, fns: fns() }, o);
}
function parsed() {                   // the graph lines, read once per change
  const names = ['f', 'g', 'p', 'q'], out = W().lines.map(l => { if (!l.row.length) return { l }; try { return { l, p: E.parseLine(l.row) }; } catch (e) { return { l, err: e.message }; } });
  const used = new Set(out.map(o => o.p && o.p.name).filter(Boolean)); out.forEach(o => { if (o.p && o.p.type === 'fn') { o.name = o.p.name || names.find(n => !used.has(n)); if (o.name) used.add(o.name); } }); return out;
}
let fnCache = null; function fns() { if (!fnCache) { fnCache = {}; parsed().forEach(o => { if (o.name && !fnCache[o.name]) fnCache[o.name] = o.p; }); } return fnCache; }
const val = (row, o) => E.evaluate(row, env(o));
const valOr = (row, o) => { try { return val(row, o); } catch (e) { return null; } };

/* ---------- small pieces ---------- */
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
const speak = m => { $('#live').textContent = ''; setTimeout(() => { $('#live').textContent = m; }, 40); };
const math = row => { const e = draw(row); e.setAttribute('role', 'img'); e.setAttribute('aria-label', say(row)); return e; };
const txt = s => String(s).split('');
const showN = (n, sig = 6) => E.decRow(Math.abs(n) < 1e-12 ? 0 : n, sig);
const feats = () => { const f = C().feat; return { frac: f.frac, rad: f.rad }; };
/* the answer row, plus ≈ the decimal when the first form is exact */
function answer(v, sig = 6) {
  const F = E.forms(v.e, { re: v.re, im: v.im || 0 }, feats(), false), a = F.list[F.main], d = F.list.find(x => x.k === 'dec'), o = h('span', 'ans');
  if (a.k === 'dec') o.append(a.approx ? h('span', 'ap', '≈ ') : '', math(E.numRow(v.im ? { re: v.re, im: v.im } : v, a.approx ? sig : 10))); else { o.append(math(a.row)); if (d) o.append(h('span', 'also', d.approx ? '≈ ' : '= ', math(E.numRow(v.im ? { re: v.re, im: v.im } : v, d.approx ? sig : 10)))); }
  return o;
}
const wrapE = e => { const z = E.eNum(e); return { e, re: z.re, im: z.im }; }, wrapN = n => ({ e: null, re: n, im: 0 });

/* ---------- sheet ---------- */
const sheet = $('#sheet'); let onShut = null;
function openSheet(title, body, shut) { $('#shT').textContent = title; const b = $('#shB'); b.replaceChildren(...[].concat(body)); onShut = shut || null; if (!sheet.open) sheet.showModal(); b.scrollTop = 0; }
$('#shX').onclick = () => sheet.close(); sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
sheet.addEventListener('close', () => { const f = onShut; onShut = null; if (f) f(); });

/* ---------- keypad ---------- */
let active = null, page = 0;
const ctx = () => active ? active.o.ctx || 'num' : null;
/* only the buttons that are useful where you are typing */
const NOT_IN_MATH = ['gcf', 'lcm', 'comma', 'i', 'ee', 'pct', 'fact', 'ncr', 'npr', 'sum', 'n', 'mplus', 'mminus', 'mr', 'mc'], IN_A_BOX = ['sqrt', 'frac', 'neg', 'pi', 'e', 'mixed', 'sq', 'pow', 'lp', 'rp'];
const wide = () => matchMedia('(min-width: 900px)').matches;
function fnKeys() {
  const c = C(), has = k => c.fn.includes(k), t = ctx(), useful = c.fn.filter(k => !NOT_IN_MATH.includes(k));
  if (t === 'line') { const a = ['x', 'y', ...['sq', 'pow', 'frac', 'sqrt', 'abs', 'lp', 'rp'].filter(has), 'eq', ...(tool() === 'table' ? [] : ['lt', 'gt', 'le', 'ge', 'brace']), 'vm', 'vb', 'va', 'vc', 'vh', 'vk']; return [...new Set([...a, ...useful.filter(k => k !== 'mixed')])]; }
  if (t === 'eq') return ['x', ...useful]; if (t === 'num') return c.fn.filter(k => IN_A_BOX.includes(k)); return c.fn;
}
const inTrig = () => C().fn.some(k => K[k].g === 'Trig') || C().solve.includes('tri');
/* how many rows of extra buttons fit, after the notch and the home bar are taken out. Sideways, the keypad has its own column. */
const roomy = () => { const a = getComputedStyle($('#app')), n = $('#app').clientHeight - parseFloat(a.paddingTop) - parseFloat(a.paddingBottom); return a.display === 'grid' ? 2 : n >= 800 ? 3 : n >= 630 ? 2 : 1; };
function paintPad() {
  const p = $('#pad'), c = C(), t = ctx(); p.replaceChildren(); p.hidden = !active; document.body.dataset.pad = active ? c.pad : 'none'; if (!active) return;
  const cols = c.pad === 'four' ? 4 : 5, keys = fnKeys(), rows = Math.min(roomy(), t === 'line' ? 2 : 3), per = cols * rows;
  if (c.pad === 'sci' || t !== 'calc') {
    const s = h('div', 'strip'); s.append(btn('◀', 'st', () => { active.move(-1); }, { label: 'Move left' }), btn('▶', 'st', () => { active.move(1); }, { label: 'Move right' }));
    if (inTrig() && tool() !== 'forms' && (t !== 'num' || (tool() === 'solve' && W().solve.kind === 'tri'))) s.append(btn(c.deg ? 'Degrees' : 'Radians', 'st wide', () => { c.deg = !c.deg; save(); paintPad(); refresh(); toast(c.deg ? 'Angles are in degrees.' : 'Angles are in radians.'); }, { label: 'Angle units: ' + (c.deg ? 'degrees' : 'radians') + '. Tap to change.' }));
    if (t === 'calc' || t === 'num') s.append(btn('Memory', 'st wide', openMemory)); if (t !== 'calc') s.append(btn('Hide keys', 'st wide', () => focusField(null))); p.append(s);
  }
  if (keys.length) {
    const n = Math.ceil(keys.length / per); page = Math.min(page, n - 1);
    const w = h('div', 'pages'), used = Math.min(rows, Math.ceil(keys.length / cols)); w.style.setProperty('--r', used);
    for (let i = 0; i < n; i++) { const g = h('div', 'fnp'); g.style.setProperty('--c', cols); keys.slice(i * per, i * per + per).forEach(k => g.append(keyBtn(k))); w.append(g); }
    p.append(w);
    if (n > 1) { const d = h('div', 'dots'); for (let i = 0; i < n; i++) { const b = btn('', i === page ? 'on' : '', () => w.scrollTo({ left: i * w.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), { label: 'Buttons, page ' + (i + 1) + ' of ' + n }); d.append(b); } p.append(d); w.addEventListener('scroll', () => { const q = Math.round(w.scrollLeft / w.clientWidth); if (q !== page) { page = q; [...d.children].forEach((b, i) => b.classList.toggle('on', i === q)); } }, { passive: true }); requestAnimationFrame(() => { w.scrollLeft = page * w.clientWidth; }); }
  }
  const m = h('div', 'main ' + c.pad); PADS[c.pad].forEach(k => m.append(keyBtn(k))); p.append(m);
}
function keyBtn(k) {
  const d = K[k], go = k === 'enter' && ctx() !== 'calc', b = btn('', 'k ' + (d.num ? 'num' : d.o ? 'opk' : d.go ? 'go' : d.c ? 'ctl' : k === 'ans' ? 'num sm' : 'fnk'), null, { html: go ? 'Next' : d.l, label: go ? 'Next' : d.n }); if (go) b.classList.add('sm'); b.dataset.k = k;
  b.addEventListener('click', e => { if (b.held && e.detail) { b.held = false; return; } press(k); }); if (HELP[k]) holdHelp(b, k); if (k === 'back') { let t, r; const stop = () => { clearTimeout(t); clearInterval(r); }; b.addEventListener('pointerdown', () => { stop(); t = setTimeout(() => { r = setInterval(() => press('back'), 90); }, 450); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => b.addEventListener(e, stop)); } return b;
}
function holdHelp(b, k) {
  let t, at; const stop = () => clearTimeout(t), show = () => { stop(); b.held = true; openKeyHelp(k); };
  b.addEventListener('pointerdown', e => { stop(); b.held = false; at = [e.clientX, e.clientY]; t = setTimeout(show, 500); });
  b.addEventListener('pointermove', e => { if (at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 10) stop(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, stop));
  b.addEventListener('contextmenu', e => { e.preventDefault(); show(); });
}
function openKeyHelp(k) {
  const d = K[k], [what, example, ti] = HELP[k], face = h('span', 'face'); face.innerHTML = d.l; face.setAttribute('aria-hidden', 'true');
  openSheet(d.n[0].toUpperCase() + d.n.slice(1), h('div', 'khelp', face, h('p', '', what), h('h3', '', 'Example'), h('p', '', example), h('h3', '', 'On a TI-84'), h('p', '', ti)));
}
function press(k) {
  const d = K[k], f = active; if (!d || !f) return;
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(4); } catch (e) {}
  if (k === 'back') return f.back(); if (k === 'ac') return f.clear();
  if (k === 'enter') return f.o.enter ? f.o.enter(f) : null;
  if (k === 'mplus' || k === 'mminus') { const v = valOr(f.row.length ? f.row : ['Ans']); if (!v) return toast('Get an answer first. Then add it to memory.'); const m = unpack(W().vars.M); const r = E.evaluate(['M', k === 'mplus' ? '+' : '-', 'Ans'], env({ ans: v, vars: { M: m ? asVar(m) : E.eInt(0) }, complex: true })); W().vars.M = pack(r); save(); return toast('Memory is now ' + plain(r) + '.'); }
  if (k === 'mc') { delete W().vars.M; save(); return toast('Memory is clear.'); }
  if (k === 'neg') { const before = f.cur.row[f.cur.i - 1]; if (before !== undefined && !['(', '{', '+', '-', '*', '/', '=', '<', '>', '≤', '≥', ',', 'E'].includes(before)) return toast('(−) goes in front of a number. To subtract, use −.'); }
  if (d.op && f.o.ctx === 'calc' && !f.row.length && hist().length) f.put('Ans');
  if (k === 'frac') return f.frac();
  if (d.put) f.put(...d.put); if (d.in) f.cur.i--;
  if (d.open) { f.open(clone(d.open), d.k || 0); if (d.after) { const c = f.cur, p = f.home(c.row); p.row.splice(p.i + 1, 0, ...d.after); f.changed(); } } else f.changed();
}
const plain = v => say(E.forms(v.e, { re: v.re, im: v.im || 0 }, feats()).list[0].row).replace(/negative /g, '−');
function focusField(f) { if (active === f) return; const was = active; active = f; if (was) { was.on = false; was.paint(); } if (f) { f.on = true; f.paint(); if (document.activeElement !== f.el && !sheet.open) f.el.focus({ preventScroll: true }); } if (!was || !f || (was.o.ctx || 'num') !== (f.o.ctx || 'num')) { page = 0; paintPad(); } if (f && f.o.ctx !== 'calc') requestAnimationFrame(() => f.el.scrollIntoView({ block: 'nearest' })); if (G) G.later(); }
const mk = o => new Field(Object.assign({ focus: focusField }, o));
/* clicking a key never takes the cursor away from the math */
$('#pad').addEventListener('mousedown', e => e.preventDefault());
/* a real keyboard */
let buf = '', put0 = 0, skipP = false;
const WORDS = { sqrt: 'sqrt', pi: 'pi', sin: 'sin', cos: 'cos', tan: 'tan', log: 'log', ln: 'ln', abs: 'abs', ans: 'ans' }, MAP = { '+': 'plus', '-': 'minus', '*': 'times', '^': 'pow', '(': 'lp', ')': 'rp', '%': 'pct', '!': 'fact', '|': 'abs', '.': 'dot', ',': 'comma', '=': 'eq', '<': 'lt', '>': 'gt', '{': 'brace' };
addEventListener('keydown', e => {
  if (sheet.open || !active || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  const ok = k => [...PADS[C().pad], ...C().fn, ...fnKeys()].includes(k) || (['lp', 'rp'].includes(k) && C().pad === 'sci'), k = e.key, done = () => { e.preventDefault(); };
  if (k === '(' && skipP) { skipP = false; return done(); } if (k.length === 1) skipP = false;
  if (k === ')') { const c = active.cur; let d = 0; c.row.slice(0, c.i).forEach(t => { if (t === '(') d++; if (t === ')') d--; }); if (d <= 0 && c.i === c.row.length && active.home(c.row)) { done(); buf = ''; return active.move(1); } }      // sqrt(16) then + goes outside the root
  if (k === 'Enter') { if (e.target.tagName === 'BUTTON') return; done(); return press('enter'); }
  if (k === 'Backspace') { done(); buf = ''; return active.back(); } if (k === 'Delete' || k === 'Escape') { done(); return active.clear(); }
  if (k === 'ArrowLeft') { done(); return active.move(-1); } if (k === 'ArrowRight') { done(); return active.move(1); } if (k === 'ArrowUp') { done(); return active.vert(-1); } if (k === 'ArrowDown') { done(); return active.vert(1); }
  if (/^\d$/.test(k)) { done(); buf = ''; return press(k); }
  if (/^[a-z]$/i.test(k)) {
    done(); if (!buf) put0 = 0; buf += k.toLowerCase(); const w = Object.keys(WORDS).find(x => buf.endsWith(x) && ok(WORDS[x]));
    if (w) { while (put0-- > 0) active.back(); put0 = 0; buf = ''; press(WORDS[w]); skipP = (K[WORDS[w]].put || []).includes('(') || !!K[WORDS[w]].open; return; }
    const id = ok(k) && K[k] ? k : ok('v' + k) ? 'v' + k : null; if (id) { press(id); put0++; } else if (/^[ABCDM]$/.test(k) && C().pad === 'sci') { active.type(k); put0++; } return;
  }
  if (k === '/') { done(); buf = ''; return press(ctx() !== 'calc' && ok('frac') ? 'frac' : 'div'); }
  if (k === '=' && ctx() !== 'line') { done(); return press('enter'); }
  if (MAP[k]) { done(); buf = ''; if (ok(MAP[k])) press(MAP[k]); else toast('This calculator doesn’t have that button.'); }
});

/* ---------- memory ---------- */
function openMemory() {
  const f = active, v = f && f.row.length ? valOr(f.row) : hist().length ? unpack(hist()[hist().length - 1].v) : null, wrap = h('div', 'mem');
  wrap.append(h('p', 'note', v ? 'Save the number you have now in a letter. Then use that letter any time.' : 'Get an answer first. Then you can save it in a letter.'));
  ['A', 'B', 'C', 'D', 'M'].forEach(L => { const has = unpack(W().vars[L]), r = h('div', 'memr', h('b', 'v', L), h('span', 'memv', has ? answer(has) : h('span', 'note', 'empty'))); const u = btn('Use', 'b2', () => { sheet.close(); if (f) { focusField(f); f.type(L); } }); u.disabled = !has; const s = btn('Save here', 'b2', () => { W().vars[L] = pack(v); save(); openMemory(); }); s.disabled = !v; r.append(u, s); wrap.append(r); });
  openSheet('Memory', wrap);
}

/* ---------- Calculate ---------- */
let G = null, calcF = null, refresh = () => {};
const draft = {};                     // what was being typed, per calculator, while the app is open
function calcPane(st) {
  const c = C(), list = h('div', 'hist'), prev = h('div', 'prev'), F = calcF = mk({ ctx: 'calc', cls: 'main', name: 'Type here', row: draft[c.id], change: f => { draft[c.id] = f.row; look(); }, enter: go });
  new ResizeObserver(() => { list.scrollTop = list.scrollHeight; }).observe(list); const wrap = h('div', 'calc'); wrap.append(list, F.el, prev); st.append(wrap);
  function look() {
    prev.className = 'prev'; prev.replaceChildren(); if (!F.row.length) { prev.classList.add('acts'); return prev.append(...acts()); } if (!c.feat.prev || !F.row.length || !F.row.some(t => box(t) || /^([-+*/!%πe]|Ans|nCr|nPr|[A-Za-z]{2,}|[A-DMfgpqi])$/.test(t))) return;
    const v = valOr(F.row); if (v) { const a = v.list[v.main]; prev.append(a.approx ? '≈ ' : '= ', math(a.row)); }
  }
  function go() {
    if (!F.row.length) return; let v;
    try { v = val(F.row); } catch (e) { if (!(e instanceof E.MathErr)) console.error(e); prev.className = 'prev bad'; prev.textContent = e instanceof E.MathErr ? e.message : 'Check what you typed.'; speak(prev.textContent); return; }
    let r = F.row; const last = hist()[hist().length - 1]; if (last && JSON.stringify(r).includes('"Ans"')) r = fillAns(r, last.v);
    hist().push({ i: clone(r), v: pack(v), d: E.hasDec(F.row) ? 1 : 0 }); if (hist().length > 80) hist().shift(); delete draft[c.id]; F.set([], true); paint(); save(); const a = v.list[v.main]; speak((a.approx ? 'about ' : 'equals ') + say(a.row));
  }
  function paint() {
    const H = hist(); look(); list.replaceChildren(...(H.length > 1 ? [h('div', 'histTop', btn('Clear history', 'link', () => { W().hist[c.id] = []; save(); paint(); }))] : []), ...H.map((e, n) => entry(e, n === H.length - 1))); if (!H.length) list.append(h('div', 'empty', h('b', '', c.name), h('span', '', c.about || ''), c.pad === 'sci' ? h('span', '', 'Hold a button to see what it does.') : ''));
    list.scrollTop = list.scrollHeight;
  }
  function entry(e, last) {
    const v = unpack(e.v), L = E.forms(v.e, { re: v.re, im: v.im || 0 }, feats(), !!e.d), n = (L.main + (e.f || 0)) % L.list.length, a = L.list[n], el = h('div', 'ent' + (last ? ' last' : ''));
    const q = btn('', 'q', () => { F.set(e.i); focusField(F); }, { label: 'Edit ' + say(e.i) }); q.append(draw(e.i));
    const r = btn('', 'r', () => { const row = a.k === 'dec' && a.approx && last && !F.row.length ? ['Ans'] : a.row; F.type(...(row.length > 1 && !F.row.length ? row : row.some(t => t === '+' || t === '-') ? ['(', ...row, ')'] : row)); }, { label: (a.approx ? 'About ' : 'Equals ') + say(a.row) + '. Tap to use this answer.' }); r.append(h('span', 'eqs', a.approx ? '≈' : '='), draw(a.row)); el.append(q, r);
    if (last) { const m = meant(e.i); if (m) el.append(m); }
    return el;
  }
  /* a common mistake, explained under the answer it happened in */
  function meant(row) {
    const m = E.didYouMean(row); if (!m) return null;
    const n = Number(m.num), x = +Math.pow(n, m.pow).toPrecision(12), show = Number.isFinite(x) && x < 1e9, power = { 2: '²', 4: '⁴', 6: '⁶' }[m.pow] || '^' + m.pow, doing = m.pow === 2 ? 'squares the ' + m.num : 'raises the ' + m.num + ' to the power ' + m.pow;
    const fix = '(−' + m.num + ')' + power;
    return btn('Did you mean ' + fix + (show ? ' = ' + x : '') + '?', 'meant', () => openSheet('Did you mean ' + fix + '?', h('div', 'round why-meant',
      h('p', '', 'You typed −' + m.num + power + '. That ' + doing + ' first, then makes it negative' + (show ? ': −' + x : '') + '.'),
      h('p', '', 'To use negative ' + m.num + ', put it in parentheses' + (show ? ': ' + fix + ' is ' + x : '') + '.'),
      btn('Try ' + fix, 'b2', () => { sheet.close(); F.set(m.row); focusField(F); }))));
  }
  /* under the last answer, until you start typing: another way to show it, and Round it for me */
  function acts() {
    const e = hist()[hist().length - 1]; if (!e) return []; const v = unpack(e.v), L = E.forms(v.e, { re: v.re, im: v.im || 0 }, feats(), !!e.d), n = (L.main + (e.f || 0)) % L.list.length, o = [];
    if (L.list.length > 1) o.push(btn('Show ' + ({ dec: 'decimal', frac: 'fraction', mixed: 'mixed number', int: 'every digit' }[L.list[(n + 1) % L.list.length].k] || 'exact answer'), 'b2', () => { e.f = ((e.f || 0) + 1) % L.list.length; save(); paint(); }));
    if (c.feat.round && !v.im) o.push(btn('Round it for me', 'b2', () => openRound(v, F))); return o;
  }
  refresh = paint; paint(); focusField(F);
}
/* a saved problem keeps its own numbers, so "Ans" is replaced by what it was */
function fillAns(row, p) {
  const v = unpack(p), a = p.r || E.numRow(v, 10), par = a.length > 1 && a.some(t => ['+', '-', '*', 'π', 'i'].includes(t) || box(t)); const o = [];
  row.forEach(t => { if (t === 'Ans') o.push(...(par ? ['(', ...clone(a), ')'] : clone(a))); else if (box(t)) o.push({ t: t.t, a: t.a.map(r => fillAns(r, p)) }); else o.push(t); }); return o;
}

/* ---------- Round it for me ---------- */
function openRound(v, F) {
  const wrap = h('div', 'round'), places = [[-1, 'Tenth'], [-2, 'Hundredth (cents)'], [-3, 'Thousandth'], [0, 'Whole number'], [1, 'Ten'], [2, 'Hundred'], [3, 'Thousand']];
  const pick = h('div', 'chips'); pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Round to the nearest'); const out = h('div'); wrap.append(h('p', 'lab', 'Round to the nearest'), pick, out);
  function paint() {
    pick.replaceChildren(...places.map(([p, n]) => { const b = btn(n, 'chip' + (S.place === p ? ' on' : ''), () => { S.place = p; save(); paint(); }); b.setAttribute('aria-pressed', S.place === p); return b; })); out.replaceChildren(); let r;
    try { r = E.roundWhy(v, S.place); } catch (e) { out.append(h('p', 'warn', e.message)); return; }
    const dg = h('div', 'digs'); if (r.sign) dg.append(h('span', '', '−')); r.shown.split('').forEach((d, i) => { if (i === r.point) dg.append(h('span', 'pt', '.')); const s = h('span', i === r.at ? 'here' : i === r.at + 1 && !r.done ? 'next ' + (r.up ? 'up' : 'dn') : i > r.at ? 'gone' : '', d); if (i === r.at + 1 && !r.done) s.append(h('small', '', r.up ? '5 or more' : 'less than 5')); if (i === r.at) s.append(h('small', '', r.p === 0 ? 'ones' : { '-1': 'tenths', '-2': 'hundredths', '-3': 'thousandths', 1: 'tens', 2: 'hundreds', 3: 'thousands' }[r.p])); dg.append(s); }); if (r.more) dg.append(h('span', 'gone', '…')); dg.setAttribute('aria-hidden', 'true');
    const ol = h('ol', 'why', ...r.steps.map(s => h('li', '', s))), res = h('div', 'big', h('span', 'ap', r.done ? '= ' : '≈ '), math(txt(r.text)));
    out.append(res, dg, h('h3', '', 'Why'), ol); if (!r.done) out.append(numLine(r)); if (F) out.append(btn('Use ' + r.text.replace('-', '−'), 'b1', () => { sheet.close(); F.type(...(r.text[0] === '-' && F.row.length ? ['(', ...txt(r.text), ')'] : txt(r.text))); focusField(F); })); speak('Rounded to the nearest ' + r.place + ': ' + r.text + '. ' + r.steps.join(' '));
  }
  paint(); openSheet('Round it for me', wrap);
}
function numLine(r) {
  const neg = !!r.sign, x = t => 40 + 240 * (neg ? 1 - t : t), m = s => s.replace('-', '−'), p = Math.min(.985, Math.max(.015, r.frac)), end = r.up ? 1 : 0, d = h('div', 'nl');
  d.innerHTML = `<svg viewBox="0 0 320 92" role="img" aria-label="Number line from ${m(neg ? r.hi : r.lo)} to ${m(neg ? r.lo : r.hi)}. The number is ${r.frac < .5 ? 'before' : r.frac > .5 ? 'past' : 'at'} the halfway mark, so it goes to ${m(r.text)}."><line x1="16" y1="52" x2="304" y2="52" class="ax"/>${[0, .5, 1].map(t => `<line x1="${x(t)}" x2="${x(t)}" y1="${t === .5 ? 45 : 40}" y2="${t === .5 ? 59 : 64}" class="ax"/>`).join('')}<path d="M${x(p)} 40 Q${(x(p) + x(end)) / 2} 4 ${x(end)} 34" class="hop"/><path d="M${x(end) - 5} 27 L${x(end)} 36 L${x(end) + 6} 28" class="hop"/><circle cx="${x(p)}" cy="52" r="6" class="dot"/><text x="${x(0)}" y="82" class="${end ? '' : 'win'}">${m(r.lo)}</text><text x="160" y="76" class="half">halfway</text><text x="${x(1)}" y="82" class="${end ? 'win' : ''}">${m(r.hi)}</text></svg>`;
  d.append(h('p', 'note', r.frac === .5 ? 'It is exactly halfway. The rule is to round up at 5.' : 'It is closer to ' + m(r.up ? r.hi : r.lo) + '.')); return d;
}

/* ---------- graph lines, shared by Graph and Table ---------- */
const dark = () => document.documentElement.dataset.look === 'dark';
const lineColor = i => (dark() ? LINES_D : LINES)[i % 6];
function lineList(onChange, small) {
  const wrap = h('div', 'lines');
  function sync() { fnCache = null; const P = parsed(); wrap.querySelectorAll('.line:not(:has(.pts))').forEach((el, i) => { const o = P[i], n = el.querySelector('.nm'), er = el.querySelector('.er'); n.replaceChildren(); if (o.name && !(o.l.row[0] === 'y' || o.p.name)) n.append(h('em', '', o.name), '(x) ='); else if (o.name && o.l.row[0] === 'y') n.append(h('em', '', o.name)); er.textContent = o.err && active && active.el === el.querySelector('.field') ? '' : o.err || ''; }); sliders(P); onChange(P); }
  const sl = h('div', 'sliders');
  function sliders(P) {
    const need = new Set(); P.forEach(o => { if (o.p) E.freeVars(o.p).forEach(v => { if ('abchkm'.includes(v)) need.add(v); }); }); const w = W();
    need.forEach(v => { if (!w.sliders[v]) w.sliders[v] = { v: 1 }; }); for (const v in w.sliders) if (!need.has(v)) delete w.sliders[v]; const key = [...need].sort().join(''); if (sl.dataset.k === key) return; sl.dataset.k = key;
    sl.replaceChildren(...[...need].sort().map(v => { const i = h('input'), o = h('output'); Object.assign(i, { type: 'range', min: -10, max: 10, step: .1, value: w.sliders[v].v }); i.setAttribute('aria-label', 'Slider ' + v); const put = () => { o.replaceChildren(h('em', '', v), ' = ' + String(w.sliders[v].v).replace('-', '−')); }; i.addEventListener('input', () => { w.sliders[v].v = Number(i.value); put(); save(); onChange(parsed()); }); put(); return h('label', 'slide', o, i); }));
  }
  function build(focus) {
    const L = W().lines; wrap.replaceChildren();
    L.forEach((l, i) => {
      const f = mk({ ctx: 'line', row: l.row, name: 'Line ' + (i + 1), ph: i ? '' : wide() ? 'Type a function, like 2x + 1' : 'Tap to type, like 2x + 1', change: f2 => { l.row = f2.row; save(); sync(); }, enter: () => { if (i === L.length - 1 && l.row.length && L.length < 6) { L.push({ row: [] }); build(i + 1); } else if (L[i + 1]) focusField(wrap.querySelectorAll('.field')[i + 1]._field); else focusField(null); sync(); } });
      const dot = btn('', 'dotb' + (l.off ? ' off' : ''), () => { l.off = !l.off; dot.classList.toggle('off', l.off); dot.setAttribute('aria-pressed', !l.off); save(); sync(); }, { label: 'Show or hide line ' + (i + 1) }); dot.style.setProperty('--lc', lineColor(i)); dot.setAttribute('aria-pressed', !l.off);
      const x = btn('×', 'del', () => { L.splice(i, 1); if (!L.length) L.push({ row: [] }); if (active && wrap.contains(active.el)) focusField(null); build(); save(); sync(); }, { label: 'Remove line ' + (i + 1) });
      wrap.append(h('div', 'line', dot, h('span', 'nm'), f.el, x, h('span', 'er')));
    });
    if (L.length < 6) wrap.append(btn('+ Add a line', 'link add', () => { L.push({ row: [] }); build(L.length - 1); save(); sync(); })); if (W().stats.plot && statPts().length && tool() === 'graph') { const r = h('div', 'line', h('span', 'dotb pts'), h('span', 'ptn', 'Points from Data'), btn('×', 'del', () => { W().stats.plot = false; save(); r.remove(); sync(); }, { label: 'Take the data points off the graph' })); wrap.append(r); } wrap.append(sl); sl.dataset.k = '?';
    if (focus !== undefined) focusField(wrap.querySelectorAll('.field')[focus]._field);
  }
  build(); return { el: wrap, sync };
}

/* ---------- Graph ---------- */
const statPts = () => W().stats.plot && C().tools.includes('stats') ? lists().pairs : [];
function graphPane(st) {
  const cv = h('canvas', 'cv'), wrap = h('div', 'graph'), read = h('div', 'sr'); cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Graph');
  const tools = h('div', 'gt', btn('+', '', () => G.zoom(.6), { label: 'Zoom in' }), btn('−', '', () => G.zoom(1 / .6), { label: 'Zoom out' }), btn('Reset', 'w', () => G.home(), { label: 'Reset the window to −10 to 10' }), btn('Fit', 'w', () => G.fit(), { label: 'Fit the zeros and turning points' }), btn('Window', 'w', openWindow));
  const box1 = h('div', 'cvw', cv, tools), L = lineList(P => { const e = env(); G.set(P.map((o, i) => { if (!o.p || o.l.off) return { hide: true, rel: '=' }; try { return GRAPH.build(o.p, e, lineColor(i), o.name); } catch (x) { const el = L && L.el.querySelectorAll('.er')[i]; if (el) el.textContent = x.message; return { hide: true, rel: '=' }; } }), statPts()); });
  G = new GRAPH.Graph(cv, { view: W().view, moved: v => { W().view = v; save(); }, tap: (m, trace) => { if (!trace) focusField(null); if (m) speak(`${m.t || 'point'}: ${m.x}, ${m.y}`); } });
  wrap.append(box1, h('div', 'under', L.el, read)); st.append(wrap); refresh = L.sync; L.sync();
  if (wide() && !W().lines.some(l => l.row.length) && !statPts().length) focusField(L.el.querySelector('.field')._field); else focusField(null);
}
function openWindow() {
  const v = G.view, wrap = h('div', 'win'), names = [['x0', 'x min'], ['x1', 'x max'], ['y0', 'y min'], ['y1', 'y max']], I = {};
  names.forEach(([k, n]) => { const i = h('input', 'inp'); i.type = 'text'; i.inputMode = 'text'; i.value = Number(v[k].toPrecision(4)); I[k] = i; wrap.append(h('label', 'fl', n, i)); }); const bad = h('p', 'warn');
  wrap.append(bad, btn('Set window', 'b1', () => { const n = {}; for (const k in I) n[k] = Number(I[k].value.replace('−', '-')); if (Object.values(n).some(x => !Number.isFinite(x))) { bad.textContent = 'Type a number in every box.'; return; } if (n.x0 >= n.x1 || n.y0 >= n.y1) { bad.textContent = 'Each min must be less than its max.'; return; } G.view = Object.assign(n, { sq: false }); G.later(); sheet.close(); })); openSheet('Window', wrap);
}

/* ---------- Table ---------- */
function tablePane(st) {
  const wrap = h('div', 'table'), T = W().table, tb = h('div', 'tb'), ask = h('div', 'askr'); let from = 0;
  const one = (k, n) => { const f = mk({ ctx: 'num', cls: 'sm', name: n, row: Array.isArray(T[k]) ? T[k] : txt(T[k]), change: x => { T[k] = x.row; from = 0; save(); rows(); }, enter: () => focusField(null) }); return h('label', 'fl', n, f.el); };
  const X = mk({ ctx: 'num', cls: 'sm', name: 'x', ph: 'any number', change: rows, enter: () => focusField(null) }), L = lineList(rows);
  wrap.append(L.el, h('div', 'tset', one('start', 'Start at x ='), one('step', 'Count by')), h('div', 'askw', h('label', 'fl', 'Find one value: x =', X.el), ask), tb); st.append(wrap);
  function rows() {
    fnCache = null; const P = parsed().map((o, i) => ({ ...o, i })).filter(o => o.name && !o.l.off), e = env(); ask.replaceChildren(); tb.replaceChildren(); if (!P.length) { tb.append(h('p', 'note', 'Type a function above, like 2x + 1. Its table shows up here.')); return; }
    const F = P.map(o => { try { return { ...o, c: GRAPH.build(o.p, e, '', o.name) }; } catch (x) { return { ...o, bad: x.message }; } }); if (X.row.length) F.forEach(o => { const d = h('div', 'askl', h('em', '', o.name), '(', math(X.row), ') = '); try { d.append(answer(E.evaluate([o.name, '(', ...X.row, ')'], e))); } catch (x) { d.append(h('span', 'note', x.message)); } ask.append(d); });
    const s = valOr(Array.isArray(T.start) ? T.start : txt(T.start)), k = valOr(Array.isArray(T.step) ? T.step : txt(T.step)); if (!s || !k || !k.re || s.im || k.im) { tb.append(h('p', 'warn', 'Type a start number, and a “count by” number that isn’t 0.')); return; }
    const t = h('table'), hr = h('tr'); hr.append(h('th', '', h('em', '', 'x')), ...F.map(o => { const th = h('th', '', h('em', '', o.name), '(x)'); th.style.color = lineColor(o.i); return th; })); t.append(h('thead', '', hr)); const b = h('tbody');
    for (let n = from; n < from + 21; n++) { const x = E.snap(s.re + n * k.re), r = h('tr', '', h('th', '', math(showN(x, 8)))); F.forEach(o => { let y = NaN; if (o.c && o.c.f) y = o.c.f(x); r.append(h('td', '', Number.isFinite(y) ? math(showN(y, 7)) : h('span', 'note', 'undefined'))); }); b.append(r); }
    t.append(b); tb.append(btn('Show smaller x values', 'link', () => { from -= 10; rows(); }), t, btn('Show larger x values', 'link', () => { from += 10; rows(); }));
  }
  refresh = L.sync; L.sync(); const f = L.el.querySelector('.field')._field; focusField(W().lines.some(l => l.row.length) ? null : f);
}

/* ---------- Solve ---------- */
const mean = (...a) => h('p', 'mean', ...a);
const xeq = (v = 'x') => h('span', '', h('em', '', v), ' =');
function outRow(label, ...v) { return h('div', 'or', h('span', 'ol', label), h('span', 'ov', ...v)); }
function solvePane(st) {
  const c = C(), w = W().solve, kinds = c.solve; if (!kinds.includes(w.kind)) w.kind = kinds[0]; const wrap = h('div', 'solve'), chips = h('div', 'chips'), body = h('div'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'What to solve'); wrap.append(chips, body); st.append(wrap);
  chips.append(...kinds.map(k => { const b = btn(SOLVE[k], 'chip' + (k === w.kind ? ' on' : ''), () => { w.kind = k; save(); paintStage(); }); b.setAttribute('aria-pressed', k === w.kind); return b; })); if (kinds.length < 2) chips.hidden = true;
  const D = w[w.kind] || (w[w.kind] = {}), out = h('div', 'out'); out.setAttribute('aria-live', 'polite'); const all = []; let run = () => {};
  const fld = (k, name, x = {}) => { const f = mk(Object.assign({ ctx: 'num', cls: 'sm', name, row: D[k] || [], change: g => { D[k] = g.row; save(); go(); }, enter: () => { const i = all.indexOf(f); focusField(all[i + 1] || null); } }, x)); f.k = k; all.push(f); return f.el; };
  const num = k => { const r = D[k]; if (!r || !r.length) return null; const v = val(r); if (v.im) throw new E.MathErr('Use real numbers here.'); return v; };
  const need = k => { const v = num(k); if (!v) return null; const r = v.e && E.asRat(v.e); if (r) return r; if (v.e) throw new E.MathErr('Use whole numbers, decimals, or fractions here.'); return ratN(v.re); };
  const ratN = n => { const s = E.decString(n, 12).split('E'), v = E.evaluate([...s[0].split(''), ...(s[1] ? ['E', ...s[1].split('')] : [])]); return E.asRat(v.e); };
  const go = () => { out.replaceChildren(); try { run(); } catch (e) { if (e === E.INEXACT) out.append(h('p', 'warn', 'Those numbers are too big to solve here.')); else if (e instanceof E.MathErr) out.append(h('p', 'warn', e.message)); else throw e; } };
  const K1 = w.kind;
  if (K1 === 'eq') {
    body.append(h('div', 'eqr', fld('l', 'Left side', { ctx: 'eq', ph: '3x + 5' }), h('b', '', '='), fld('r', 'Right side', { ctx: 'eq', ph: '11' })), out);
    run = () => {
      if (!(D.l || []).length || !(D.r || []).length) { out.append(h('p', 'note', 'Type both sides of the equation. Use x for the unknown.')); return; } const s = E.solveEq(D.l, D.r, env()), real = s.roots.filter(r => Math.abs(r.z.im) < 1e-9), show = c.feat.cx ? s.roots : real;
      if (s.kind === 'all') return out.append(h('p', 'say', 'Every number works.'), mean('Both sides are always equal, so there are infinitely many solutions.')); if (s.kind === 'none') return out.append(h('p', 'say', 'No solution'), mean('The x terms cancel and leave something false, so no number works.'));
      if (s.kind === 'nonefound') return out.append(h('p', 'say', 'No real solution found'), mean('I checked from −1,000 to 1,000.')); if (!show.length) return out.append(h('p', 'say', 'No real solution'), mean('The graph never crosses the x-axis. The solutions are imaginary.'));
      show.forEach(r => { const o = outRow(xeq(), answer(r.e ? wrapE(r.e) : { e: null, re: r.z.re, im: r.z.im })); if (r.mult > 1) o.append(h('span', 'tag', 'counts ' + (r.mult === 2 ? 'twice' : r.mult + ' times'))); out.append(o); });
      if (s.kind === 'many') out.append(mean('There are more solutions than fit here. These are some of them.')); else if (s.numeric) out.append(mean('These are all the solutions I found from −1,000 to 1,000.')); else if (s.degree > 1) out.append(mean('The highest power is ' + s.degree + ', so there are ' + s.degree + ' solutions when you count repeats and imaginary ones.' + (show.length < s.roots.length ? ' The other solutions are imaginary.' : '')));
    };
  } else if (K1 === 'quad') {
    body.append(h('div', 'eqr wrap', fld('a', 'a'), h('span', 'eqm', math(['x', { t: 'sup', a: [['2']] }]), ' +'), fld('b', 'b'), h('span', 'eqm', math(['x']), ' +'), fld('c', 'c'), h('span', 'eqm', '= 0')), out);
    run = () => {
      const a = need('a'), b = need('b') || [0n, 1n], c0 = need('c') || [0n, 1n]; if (!a) { out.append(h('p', 'note', 'Type a, b, and c from ax² + bx + c = 0. If a piece is missing, leave it blank. That means 0.')); return; } if (a[0] === 0n) throw new E.MathErr('a can’t be 0. With no x² it isn’t a quadratic.');
      const q = E.quadE(a, b, c0), R = E.eRat, d = q.disc[0], vx = E.rNeg(E.rDiv(b, E.rMul([2n, 1n], a))), vy = E.rAdd(c0, E.rNeg(E.rDiv(E.rMul(b, b), E.rMul([4n, 1n], a))));
      if (d < 0n && !C().feat.cx) out.append(outRow('Solutions', 'No real solutions')); else q.roots.forEach(e => out.append(outRow(xeq(), answer(wrapE(e)))));
      out.append(outRow('Discriminant', math(E.exactRow(R(q.disc))), h('span', 'also', d > 0n ? 'positive: 2 real solutions' : d === 0n ? 'zero: 1 solution that counts twice' : 'negative: 0 real solutions')));
      const pt = (x, y) => h('span', '', '(', math(E.exactRow(R(x))), ', ', math(E.exactRow(R(y))), ')'); out.append(outRow('Vertex', pt(vx, vy), h('span', 'also', a[0] > 0n ? 'lowest point' : 'highest point')), outRow('Axis of symmetry', math(['x', '=', ...E.exactRow(R(vx))])), outRow('y-intercept', pt([0n, 1n], c0)));
      const co = a[0] === a[1] ? [] : a[0] === -a[1] ? ['-'] : E.exactRow(R(a)), fac = r => r[0] === 0n ? ['x'] : ['(', 'x', r[0] > 0n ? '-' : '+', ...E.exactRow(R(r[0] > 0n ? r : E.rNeg(r))), ')'], rr = q.roots.map(E.asRat);
      if (rr.every(Boolean)) out.append(outRow('Intercept form', math(rr.length === 1 ? [...co, ...fac(rr[0]), { t: 'sup', a: [['2']] }] : [...co, ...fac(rr[0]), ...fac(rr[1])]))); const k = vy[0] === 0n ? [] : [vy[0] > 0n ? '+' : '-', ...E.exactRow(R(vy[0] > 0n ? vy : E.rNeg(vy)))]; out.append(outRow('Vertex form', math([...co, ...fac(vx), { t: 'sup', a: [['2']] }, ...k])));
    };
  } else if (K1 === 'sys') {
    const n = D.n === 3 ? 3 : 2, L = ['x', 'y', 'z'].slice(0, n), sz = h('div', 'chips mini', ...[2, 3].map(k => { const b = btn(k + ' equations', 'chip' + (k === n ? ' on' : ''), () => { D.n = k; save(); paintStage(); }); b.setAttribute('aria-pressed', k === n); return b; })); body.append(sz);
    for (let i = 0; i < n; i++) { const r = h('div', 'eqr sys'); L.forEach((v, j) => r.append(fld(v + i, `Equation ${i + 1}, number in front of ${v}`), h('span', 'eqm', h('em', '', v), j < n - 1 ? ' +' : ' ='))); r.append(fld('d' + i, `Equation ${i + 1}, right side`)); body.append(r); } body.append(out);
    run = () => { const M = []; for (let i = 0; i < n; i++) { const r = [...L.map(v => need(v + i)), need('d' + i)]; if (r.slice(0, n).every(x => !x) || !r[n]) { out.append(h('p', 'note', 'Type the number in front of each letter. For −y, type −1. If a letter is missing, leave it blank.')); return; } M.push(r.map(x => x || [0n, 1n])); } const s = E.solveSystem(M);
      if (s.kind === 'none') out.append(h('p', 'say', 'No solution'), mean(n === 2 ? 'The lines are parallel, so they never meet.' : 'No set of numbers makes all three true.')); else if (s.kind === 'many') out.append(h('p', 'say', 'Infinitely many solutions'), mean(n === 2 ? 'Both equations are the same line.' : 'At least one equation repeats what the others say.')); else { L.forEach((v, i) => out.append(outRow(xeq(v), answer(wrapE(E.eRat(s.x[i])))))); if (n === 2) out.append(mean('The lines cross at (', math(E.exactRow(E.eRat(s.x[0]))), ', ', math(E.exactRow(E.eRat(s.x[1]))), ').')); } };
  } else if (K1 === 'pts') {
    [1, 2].forEach(i => body.append(h('div', 'eqr', h('span', 'eqm', 'Point ' + i + ' ('), fld('x' + i, `x of point ${i}`), h('span', 'eqm', ','), fld('y' + i, `y of point ${i}`), h('span', 'eqm', ')')))); body.append(out);
    run = () => { const p = ['x1', 'y1', 'x2', 'y2'].map(need); if (p.some(x => !x)) { out.append(h('p', 'note', 'Type both points to get the distance, midpoint, slope, and line.')); return; } const [x1, y1, x2, y2] = p, R = E.eRat, sub = (a, b) => E.rAdd(a, E.rNeg(b)), dx = sub(x2, x1), dy = sub(y2, y1), half = a => E.rMul(a, [1n, 2n]); if (!dx[0] && !dy[0]) throw new E.MathErr('Those are the same point. Type two different points.');
      out.append(outRow('Distance', answer(wrapE(E.eRoot(R(E.rAdd(E.rMul(dx, dx), E.rMul(dy, dy))), 2)))), outRow('Midpoint', '(', math(E.exactRow(R(half(E.rAdd(x1, x2))))), ', ', math(E.exactRow(R(half(E.rAdd(y1, y2))))), ')'));
      if (!dx[0]) return out.append(outRow('Slope', 'undefined', h('span', 'also', 'vertical line')), outRow('Line', math(['x', '=', ...E.exactRow(R(x1))]))); const m = E.rDiv(dy, dx), b = sub(y1, E.rMul(m, x1)), mr = m[0] === m[1] ? [] : m[0] === -m[1] ? ['-'] : E.exactRow(R(m)); out.append(outRow('Slope', answer(wrapE(R(m))), h('span', 'also', m[0] > 0n ? 'goes up' : m[0] < 0n ? 'goes down' : 'flat (horizontal)')), outRow('Line', math(['y', '=', ...(m[0] ? [...mr, 'x', ...(b[0] ? [b[0] > 0n ? '+' : '-', ...E.exactRow(R(b[0] > 0n ? b : E.rNeg(b)))] : [])] : E.exactRow(R(b)))]))); if (m[0]) out.append(outRow('Perpendicular slope', math(E.exactRow(R(E.rNeg(E.rDiv([1n, 1n], m))))))); };
  } else if (K1 === 'tri') {
    const pic = h('div', 'tripic'); body.append(pic, h('div', 'tri5', ...[['a', 'leg a'], ['b', 'leg b'], ['c', 'hypotenuse c'], ['A', 'angle A°'], ['B', 'angle B°']].map(([k, n]) => h('label', 'fl', n, fld('_' + k, n)))), out);
    const picture = (a, b, L) => { const s = Math.min(210 / b, 120 / a), w = Math.max(b * s, 26), t = Math.max(a * s, 26), x = 160 - w / 2, y = 138; pic.innerHTML = `<svg viewBox="0 0 320 168" role="img" aria-label="Right triangle ABC with the right angle at C"><path d="M${x} ${y} L${x + w} ${y} L${x + w} ${y - t} Z" class="tr"/><path d="M${x + w - 11} ${y} v-11 h11" class="sq"/><text x="${x - 11}" y="${y + 5}">A</text><text x="${x + w + 11}" y="${y - t + 3}">B</text><text x="${x + w + 11}" y="${y + 6}">C</text><text x="${x + w / 2}" y="${y + 21}" class="s">${L.b}</text><text x="${x + w + 8}" y="${y - t / 2 + 5}" class="s l">${L.a}</text><text x="${x + w / 2 - 10}" y="${y - t / 2 - 9}" class="s r">${L.c}</text></svg>`; }; picture(3, 4, { a: 'a', b: 'b', c: 'c' });
    run = () => {
      picture(3, 4, { a: 'a', b: 'b', c: 'c' }); const g = {}; for (const k of 'abcAB') { const v = num('_' + k); if (v) g[k] = v; } const ks = Object.keys(g); if (ks.length < 2) { out.append(h('p', 'note', 'Type any two parts. At least one has to be a side. Angle C is the right angle.')); return; } if (!ks.some(k => 'abc'.includes(k))) throw new E.MathErr('Two angles don’t set the size. Type at least one side.'); if (ks.length > 2) throw new E.MathErr('Two parts are enough. Clear the others.');
      ks.forEach(k => { if (g[k].re <= 0) throw new E.MathErr('Every part has to be more than 0.'); if ('AB'.includes(k) && g[k].re >= 90) throw new E.MathErr('Angles A and B have to be less than 90° in a right triangle.'); }); const V = {}, e = (row, o) => { const vs = {}; for (const k in o) vs[k] = asVar(o[k]); return E.evaluate(row, { deg: true, vals: vs, show: feats() }); }, sq = [{ t: 'sup', a: [['2']] }], rt = r => [{ t: 'sqrt', a: [r] }], fr = (a, b) => [{ t: 'frac', a: [a, b] }];
      const swap = g.B && !g.A, G1 = swap ? { a: g.b, b: g.a, c: g.c, A: g.B } : g, o = {}; for (const k in G1) if (G1[k]) o[{ a: 'a', b: 'b', c: 'c', A: 'm' }[k]] = G1[k];
      if (o.a && o.b) { V.a = o.a; V.b = o.b; V.c = e(rt(['a', ...sq, '+', 'b', ...sq]), o); V.A = e(['atan', '(', ...fr(['a'], ['b']), ')'], o); } else if (o.c && !o.m) { const s = o.a ? 'a' : 'b'; if (o[s].re >= o.c.re) throw new E.MathErr('The hypotenuse c has to be the longest side.'); V.c = o.c; V[s] = o[s]; V[s === 'a' ? 'b' : 'a'] = e(rt(['c', ...sq, '-', s, ...sq]), o); V.A = e([s === 'a' ? 'asin' : 'acos', '(', ...fr([s], ['c']), ')'], o); }
      else { V.A = o.m; if (o.a) { V.a = o.a; V.c = e(fr(['a'], ['sin', '(', 'm', ')']), o); V.b = e(fr(['a'], ['tan', '(', 'm', ')']), o); } else if (o.b) { V.b = o.b; V.a = e(['b', 'tan', '(', 'm', ')'], o); V.c = e(fr(['b'], ['cos', '(', 'm', ')']), o); } else { V.c = o.c; V.a = e(['c', 'sin', '(', 'm', ')'], o); V.b = e(['c', 'cos', '(', 'm', ')'], o); } }
      V.B = e(['9', '0', '-', 'm'], { m: V.A }); const Z = swap ? { a: V.b, b: V.a, c: V.c, A: V.B, B: V.A } : V, s = v => E.decString(v.re, 4); picture(Z.a.re, Z.b.re, { a: s(Z.a), b: s(Z.b), c: s(Z.c) });
      [['a', 'Leg a'], ['b', 'Leg b'], ['c', 'Hypotenuse c'], ['A', 'Angle A'], ['B', 'Angle B']].filter(([k]) => !g[k]).forEach(([k, n]) => out.append(outRow(n, answer(Z[k]), 'AB'.includes(k) ? '°' : ''))); if (Math.min(Z.a.re, Z.b.re) * 8 < Math.max(Z.a.re, Z.b.re)) out.append(h('p', 'note', 'This triangle is very thin, so the picture isn’t to scale.'));
    };
  } else if (K1 === 'poly') {
    body.append(h('div', 'eqr', h('span', 'eqm', 'Number of sides'), fld('n', 'Number of sides')), out);
    run = () => { const n = need('n'); if (!n) { out.append(h('p', 'note', 'Type how many sides the polygon has.')); return; } if (n[1] !== 1n || n[0] < 3n) throw new E.MathErr('A polygon needs a whole number of sides, 3 or more.'); const R = E.eRat, k = n[0]; out.append(outRow('All interior angles', math(txt((k - 2n) * 180n)), '°', h('span', 'also', `(${k} − 2) × 180`)), outRow('All exterior angles', '360°'), h('h3', '', 'If it is regular (all sides and angles match)'), outRow('Each interior angle', answer(wrapE(R(E.rat((k - 2n) * 180n, k)))), '°'), outRow('Each exterior angle', answer(wrapE(R(E.rat(360n, k)))), '°')); };
  }
  refresh = go; go(); focusField(all.find(f => !f.row.length) || null); if (all.every(f => f.row.length)) focusField(null);
}

/* ---------- Data: lists, one-variable numbers, lines of fit ---------- */
function lists() {
  const one = r => { if (!r || !r.length) return null; const v = valOr(Array.isArray(r) ? r : txt(r)); return v && !v.im ? v.re : null; }, R = W().stats.rows.map(r => [one(r[0]), one(r[1])]);
  return { x: R.map(r => r[0]).filter(v => v !== null), y: R.map(r => r[1]).filter(v => v !== null), pairs: R.filter(r => r[0] !== null && r[1] !== null) };
}
function statsPane(st) {
  const s = W().stats, wrap = h('div', 'stats'), grid = h('div', 'lg'), out = h('div', 'out'), chips = h('div', 'chips'); if (!['one', 'lin', 'quad', 'exp'].includes(s.kind)) s.kind = 'lin'; out.setAttribute('aria-live', 'polite');
  const kinds = [['one', 'Mean, median…'], ['lin', 'Line of best fit'], ['quad', 'Quadratic fit'], ['exp', 'Exponential fit']];
  wrap.append(grid, h('div', 'lbtn', btn('Clear the lists', 'link', () => { s.rows = [['', ''], ['', ''], ['', '']]; s.plot = false; save(); paintStage(); })), chips, out); st.append(wrap);
  const cell = (i, j) => { const f = mk({ ctx: 'num', cls: 'sm', name: (j ? 'y' : 'x') + ', row ' + (i + 1), row: Array.isArray(s.rows[i][j]) ? s.rows[i][j] : txt(s.rows[i][j]), change: g => { s.rows[i][j] = g.row; if (i === s.rows.length - 1 && g.row.length && s.rows.length < 60) { s.rows.push(['', '']); addRow(i + 1); } save(); go(); }, enter: () => { const two = s.kind !== 'one' || s.rows.some(r => r[1].length), n = two && !j ? [i, 1] : [i + 1, 0], e = grid.querySelector(`[data-c="${n}"]`); focusField(e ? e._field : null); } }); f.el.dataset.c = [i, j]; return f.el; };
  const addRow = i => grid.append(h('span', 'rn', String(i + 1)), cell(i, 0), cell(i, 1)); grid.append(h('span', 'rn'), h('b', '', 'x'), h('b', '', 'y')); s.rows.forEach((r, i) => addRow(i));
  function go() {
    chips.replaceChildren(...kinds.map(([k, n]) => { const b = btn(n, 'chip' + (k === s.kind ? ' on' : ''), () => { s.kind = k; save(); go(); }); b.setAttribute('aria-pressed', k === s.kind); return b; })); out.replaceChildren(); const L = lists(), N = v => Number.isFinite(v) ? math(showN(v, 7)) : 'not enough numbers';
    if (s.kind === 'one') { const T = [['x', L.x], ['y', L.y]].filter(a => a[1].length); if (!T.length) return out.append(h('p', 'note', 'Type your numbers in the x list.')); T.forEach(([n, a]) => { const o = E.oneVar(a); if (T.length > 1) out.append(h('h3', '', n + ' list')); out.append(outRow('Mean (average)', N(o.mean)), outRow('Median', N(o.med)), outRow('Mode', o.mode.length ? h('span', '', ...o.mode.flatMap((m, i) => [i ? ', ' : '', N(m)])) : 'none'), outRow('Range', N(o.max - o.min)), outRow('Lowest, highest', N(o.min), ', ', N(o.max)), outRow('Q1, Q3', N(o.q1), ', ', N(o.q3)), outRow('Sum', N(o.sum)), outRow('How many (n)', N(o.n)), outRow('Standard deviation', h('span', '', 'Sx = ', N(o.sx)), h('span', 'also', 'σx = ', N(o.ox)))); }); return; }
    const P = L.pairs; let r; try { r = E.regress(s.kind, P.map(p => p[0]), P.map(p => p[1])); } catch (e) { return out.append(h('p', 'note', e.message)); }
    const n = (v, sig = 5) => showN(v, sig), add = (v, t, sig) => Math.abs(v) < 1e-12 ? [] : [v < 0 ? '-' : '+', ...n(Math.abs(v), sig), ...t], co = (v, t, sig) => Math.abs(v - 1) < 1e-12 ? t : Math.abs(v + 1) < 1e-12 ? ['-', ...t] : [...n(v, sig), ...t], sq = { t: 'sup', a: [['2']] };
    const mkRow = sig => s.kind === 'lin' ? [...co(r.a, ['x'], sig), ...add(r.b, [], sig)] : s.kind === 'quad' ? [...co(r.a, ['x', sq], sig), ...add(r.b, ['x'], sig), ...add(r.c, [], sig)] : [...n(r.a, sig), '(', ...n(r.b, sig), ')', { t: 'sup', a: [['x']] }]; out.append(h('div', 'big', math(['y', '=', ...mkRow(5)])));
    if (s.kind === 'lin') out.append(outRow('Slope', N(r.a)), outRow('y-intercept', N(r.b)), outRow(h('em', '', 'r'), N(r.r), h('span', 'also', Math.abs(r.r) >= .8 ? 'strong' : Math.abs(r.r) >= .5 ? 'moderate' : 'weak', r.r > 0 ? ', going up' : r.r < 0 ? ', going down' : ''))); if (s.kind === 'exp') out.append(outRow('Starting value', N(r.a)), outRow('Each step multiplies by', N(r.b), h('span', 'also', r.b > 1 ? 'growth' : 'decay'))); out.append(outRow(h('span', '', h('em', '', 'r'), '²'), N(r.r2)));
    if (C().tools.includes('graph')) out.append(btn('Graph the points and the fit', 'b1', () => { s.plot = true; const L1 = W().lines.filter(l => l.row.length && !l.fit).slice(0, 5); L1.push({ row: mkRow(9), fit: 1 }); W().lines = L1; fnCache = null; W().tool[C().id] = 'graph'; save(); paintAll(); setTimeout(() => G && G.fit(), 60); }));
  }
  refresh = go; go(); const e = [...grid.querySelectorAll('.field')].find(x => !x._field.row.length); focusField(s.rows.some(r => r[0].length) ? null : e._field);
}

/* ---------- Formulas ---------- */
const UNITS = ['', 'cm', 'm', 'in', 'ft'];
/* puts a card's answer on the Calculate line, after anything already typed there */
function useAnswer(v, money) {
  const c = C(), L = E.forms(v.e, { re: v.re, im: 0 }, feats()), a = L.list[L.main];
  let row = money ? txt((Math.round(v.re * 100) / 100).toFixed(2)) : a.k === 'dec' && a.approx ? E.numRow(v, 10) : clone(a.row);
  if (row.some((t, i) => t === '+' || (t === '-' && i))) row = ['(', ...row, ')'];
  const old = draft[c.id] || []; if (old.length && row[0] === '-') row = ['(', ...row, ')'];
  draft[c.id] = [...old, ...row]; W().tool[c.id] = 'calc'; save(); paintAll();
}
/* what the formula measures, in plain words, and a real thing to picture */
function meaning(id) {
  const [what, art, like] = ABOUT[id], box = h('div', 'fmean', h('p', '', what));
  if (art) { const d = h('span', 'thing'); d.innerHTML = `<svg viewBox="0 0 64 48" aria-hidden="true">${THING[art]}</svg>`; box.append(h('div', 'flike', d, h('p', '', like))); }
  return box;
}
function formsPane(st) {
  const c = C(), w = W().forms, list = forCourse(c.preset), card = list.find(x => x.id === w.open), wrap = h('div', 'forms'); st.append(wrap);
  const openCard = id => { w.open = id; save(); paintStage(); };
  if (!card) {
    let group = '', grid; wrap.append(h('p', 'note', 'Pick what you want to find.'));
    list.forEach(x => {
      if (x.group !== group) { group = x.group; grid = h('div', 'ftiles'); wrap.append(h('h3', '', group), grid); }
      const edge = x.id === 'rectP' || x.id === 'cirC', art = x.pic ? `<svg class="thumb${edge ? ' edge' : ''}" viewBox="40 8 240 152" aria-hidden="true">${PIC[x.pic]({ l: '', w: '', b: '', h: '', b1: '', b2: '', r: '', t: '', a: '', s: x.id === 'coneS' ? ' ' : '', B: '', A: '', C: '', c: '' })}</svg>` : `<span class="fx">${x.text}</span>`;
      grid.append(btn('', 'ftile', () => openCard(x.id), { html: art + '<b>' + x.name + '</b>' }));
    });
    refresh = () => {}; return;
  }
  const D = (w.vals || (w.vals = {}))[card.id] || (w.vals[card.id] = {}), pic = h('div', 'tripic fpic'), out = h('div', 'out'), bar = h('div', 'fbar'), all = []; out.setAttribute('aria-live', 'polite');
  const measured = /units$/.test(card.unit || ''), u = measured && UNITS.includes(w.unit) ? w.unit : '', power = { 'square units': '²', 'cubic units': '³' }[card.unit] || '';
  const units = h('div', 'chips funits', ...UNITS.map(n => { const b = btn(n || 'no unit', 'chip' + (u === n ? ' on' : ''), () => { w.unit = n; save(); paintStage(); }); b.setAttribute('aria-pressed', u === n); return b; })); units.setAttribute('role', 'group'); units.setAttribute('aria-label', 'Unit of every measurement'); units.hidden = !measured;
  const grid = h('div', 'finp'); card.i.forEach(([k, label, kind]) => { const name = u && kind === 'len' ? label + ' (' + u + (k === 'B' ? '²' : '') + ')' : label; const f = mk({ ctx: 'num', cls: 'sm', name, row: D[k] || [], change: g => { D[k] = g.row; save(); go(); }, enter: () => focusField(all[all.indexOf(f) + 1] || null) }); all.push(f); grid.append(h('label', 'fl', name, f.el)); });
  wrap.append(btn('‹ All formulas', 'link', () => openCard(null)), h('h3', '', card.name), h('p', 'ftext', card.text), meaning(card.id), pic, units, grid, bar, out);
  function go() {
    out.replaceChildren(); bar.replaceChildren(); const vals = {}, nums = {}, labels = {}; let wrong = '';
    for (const [k, name, kind] of card.i) {
      labels[k] = k === 't' && kind === 'turn' ? '°' : k; const row = D[k]; if (!row || !row.length) continue;
      try { const v = val(row, { deg: true }); if (v.im) throw new E.MathErr('Use real numbers here.'); nums[k] = v.re; vals[k] = row; labels[k] = E.decString(v.re, 4).replace('-', '−') + (kind === 'turn' || kind === 'ang' ? '°' : ''); wrong = wrong || problem(kind, v.re, name); }
      catch (e) { if (!(e instanceof E.MathErr)) console.error(e); wrong = wrong || (e instanceof E.MathErr ? e.message : 'Check what you typed.'); }
    }
    if (card.pic) pic.innerHTML = `<svg viewBox="0 0 320 168" aria-hidden="true">${PIC[card.pic](card.pic === 'abc' ? { A: labels.A || 'A', B: labels.B || 'B', C: labels.C || 'C', a: labels.a || 'a', b: labels.b || 'b', c: 'c' } : labels)}</svg>`;
    if (wrong) return out.append(h('p', 'warn', wrong)); if (Object.keys(vals).length < card.i.length) return out.append(h('p', 'note', card.i.length > 1 ? 'Fill in every box to get the answer.' : 'Fill in the box to get the answer.'));
    wrong = card.check && card.check(nums); if (wrong) return out.append(h('p', 'warn', wrong));
    try {
      const filled = card.row(vals), v = E.evaluate(filled, env({ deg: true, ans: null })), sub = h('div', 'fsub', math(filled));
      bar.append(h('div', 'big', card.money ? h('span', '', v.re < 0 ? '−$' : '$', Math.abs(v.re).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })) : answer(v), card.unit ? h('span', 'also', u ? u + power : card.unit) : '')); out.append(sub);
      out.append(btn('Use this answer', 'b2', () => useAnswer(v, card.money)));
      if (c.feat.round) out.append(btn('Round it for me', 'b2', () => openRound(v, null)));
    } catch (e) { if (e === E.INEXACT) out.append(h('p', 'warn', 'Those numbers are too big to work out here.')); else if (e instanceof E.MathErr) out.append(h('p', 'warn', e.message)); else throw e; }
  }
  refresh = go; go(); focusField(wide() ? all.find(f => !f.row.length) || null : null);
}

/* ---------- putting the screen together ---------- */
const PANES = { calc: calcPane, graph: graphPane, table: tablePane, solve: solvePane, stats: statsPane, forms: formsPane };
function paintStage() { active = null; G = null; calcF = null; page = 0; fnCache = null; const st = $('#stage'); st.replaceChildren(); st.dataset.t = tool(); PANES[tool()](st); paintPad(); if (G) requestAnimationFrame(() => G && G.size()); }
function paintAll() {
  const c = C(), nav = $('#tools'), d = S.look === 'dark' || (S.look === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.look = d ? 'dark' : 'light'; document.documentElement.style.setProperty('--case', COLORS[c.color][1]); document.querySelector('meta[name=theme-color]').content = COLORS[c.color][1]; document.body.dataset.pad = c.pad; document.body.classList.toggle('locked', !!S.lock);
  $('#whoName').textContent = c.name; $('#who').setAttribute('aria-label', S.lock ? c.name + ', locked. Tap to unlock.' : c.name + '. Tap to switch calculators.'); $('#edit').hidden = !!S.lock;
  nav.hidden = c.tools.length < 2; nav.replaceChildren(...c.tools.map(t => { const b = btn(TOOLS[t], '', () => { if (tool() === t) return; W().tool[c.id] = t; save(); paintAll(); if (!active) $('#tools [aria-selected=true]').focus({ preventScroll: true }); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', t === tool()); return b; })); paintStage();
}
$('#who').onclick = () => S.lock ? openUnlock() : openSwitch(); $('#edit').onclick = () => openEdit(C());
function pickCalc(id) { S.cur = id; save(); paintAll(); }

/* ---------- choosing a calculator ---------- */
function openSwitch() {
  const wrap = h('div', 'sw'), list = h('div', 'cards'); S.calcs.forEach(c => { const b = btn('', 'card' + (c.id === C().id ? ' on' : ''), () => { sheet.close(); pickCalc(c.id); }); b.style.setProperty('--case', COLORS[c.color][1]); b.append(h('b', '', c.name), h('span', '', c.about || buttonsText(c))); if (c.id === C().id) b.setAttribute('aria-current', 'true'); list.append(b); });
  wrap.append(list, btn('+ New calculator', 'b2 full', openNew), h('hr'), btn('Hand it to a student', 'rowb', openLock, { html: '<b>Hand it to a student</b><span>Locks the phone to ' + esc(C().name) + ' until you type a PIN</span>' }), btn('', 'rowb', () => openShare(C()), { html: '<b>Share ' + esc(C().name) + '</b><span>Sends a link that adds this calculator to another phone</span>' }), btn('', 'rowb', openHelp, { html: '<b>Home Screen and tips</b><span>How to install it, and what the buttons do</span>' }));
  const look = h('div', 'chips', ...[['auto', 'Match my phone'], ['light', 'Light'], ['dark', 'Dark']].map(([k, n]) => { const b = btn(n, 'chip' + (S.look === k ? ' on' : ''), () => { S.look = k; save(); paintAll(); openSwitch(); }); b.setAttribute('aria-pressed', S.look === k); return b; })); wrap.append(h('p', 'lab', 'Colors'), look); openSheet('Calculators', wrap);
}
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), buttonsText = c => c.fn.length + ' extra buttons';
function openNew() { const wrap = h('div', 'sw', h('p', 'note', 'Pick one to start from. You can change everything after.')), list = h('div', 'cards'); Object.keys(PRESETS).forEach(k => { const p = PRESETS[k], b = btn('', 'card', () => { const c = Object.assign(fromPreset(k), { id: uid() }); const n = S.calcs.filter(x => x.name.startsWith(p.name)).length; if (n) c.name = (p.name + ' ' + (n + 1)).slice(0, 30); S.calcs.push(c); S.cur = c.id; save(); paintAll(); openEdit(c); }); b.style.setProperty('--case', COLORS[p.color][1]); b.append(h('b', '', p.name), h('span', '', p.about)); list.append(b); }); wrap.append(list); openSheet('New calculator', wrap); }

/* ---------- customizing ---------- */
function openEdit(c) {
  const wrap = h('div', 'ed'); let sel = null; const done = () => { save(); paintAll(); };
  const name = h('input', 'inp'); name.value = c.name; name.maxLength = 30; name.addEventListener('input', () => { c.name = name.value.trim() || 'My calculator'; save(); }); wrap.append(h('label', 'fl', 'Name', name));
  const cols = h('div', 'swat'); const paintCols = () => cols.replaceChildren(...Object.keys(COLORS).map(k => { const b = btn('', c.color === k ? 'on' : '', () => { c.color = k; document.documentElement.style.setProperty('--case', COLORS[k][1]); save(); paintCols(); }, { label: COLORS[k][0] }); b.style.setProperty('--sw', COLORS[k][1]); b.setAttribute('aria-pressed', c.color === k); return b; })); paintCols(); wrap.append(h('p', 'lab', 'Color'), cols, h('p', 'note', 'Give each one its own color, and you can tell from across the room which calculator a student has open.'));
  const sec = (t, n) => wrap.append(h('h3', '', t), n ? h('p', 'note', n) : '');
  sec('Buttons', 'Drag to reorder. Tap a button to move or remove it. The numbers and + − × ÷ always stay.');
  const pad = h('div', 'epad'), bar = h('div', 'ebar'), pal = h('div', 'pal'); wrap.append(pad, bar, pal);
  function paintKeys() {
    pad.style.setProperty('--c', c.pad === 'four' ? 4 : 5); pad.replaceChildren(...c.fn.map(k => { const b = btn('', 'k fnk' + (sel === k ? ' sel' : ''), null, { html: K[k].l, label: K[k].n + (sel === k ? ', selected' : '') }); b.dataset.k = k; b.addEventListener('click', () => { if (dragged) return; sel = sel === k ? null : k; paintKeys(); }); return b; })); if (!c.fn.length) pad.append(h('p', 'note', 'No extra buttons. This one only has numbers and + − × ÷.'));
    bar.replaceChildren(); if (sel) { const i = c.fn.indexOf(sel), mv = d => { c.fn.splice(i, 1); c.fn.splice(i + d, 0, sel); save(); paintKeys(); }; const l = btn('Move left', 'b2', () => mv(-1)), r = btn('Move right', 'b2', () => mv(1)); l.disabled = !i; r.disabled = i === c.fn.length - 1; bar.append(h('span', 'ebn', K[sel].n), l, r, btn('Remove', 'b2 red', () => { c.fn.splice(i, 1); sel = null; save(); paintKeys(); })); }
    pal.replaceChildren(h('p', 'lab', 'Add or remove')); const gs = {}; Object.keys(K).forEach(k => { if (K[k].g) (gs[K[k].g] = gs[K[k].g] || []).push(k); }); for (const g in gs) { const r = h('div', 'pr'); gs[g].forEach(k => { const on = c.fn.includes(k), b = btn('', 'pk' + (on ? ' on' : ''), () => { on ? c.fn.splice(c.fn.indexOf(k), 1) : c.fn.push(k); if (sel === k) sel = null; if (k === 'i' && !on) c.feat.cx = true; save(); paintKeys(); paintFeat(); }, { html: K[k].l, label: K[k].n }); b.setAttribute('aria-pressed', on); b.title = K[k].n; r.append(b); }); pal.append(h('div', 'pg', h('span', 'pgn', g), r)); }
  }
  let drag = null, dragged = false;
  pad.addEventListener('pointerdown', e => { const b = e.target.closest('.k'); if (!b) return; drag = { b, x: e.clientX, y: e.clientY }; dragged = false; });
  const mv = e => { if (!drag) return; if (!dragged && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; if (!dragged) { dragged = true; drag.b.classList.add('drag'); } const o = document.elementFromPoint(e.clientX, e.clientY), t = o && o.closest('.epad .k'); if (t && t !== drag.b) { const a = [...pad.children]; pad.insertBefore(drag.b, a.indexOf(t) > a.indexOf(drag.b) ? t.nextSibling : t); } };
  const up = () => { if (!drag) return; drag.b.classList.remove('drag'); if (dragged) { c.fn = [...pad.children].map(b => b.dataset.k).filter(Boolean); save(); setTimeout(() => { dragged = false; paintKeys(); }, 0); } drag = null; };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const tog = (on, t, n, fn, dis) => { const i = h('input'); i.type = 'checkbox'; i.setAttribute('role', 'switch'); i.checked = on; i.disabled = !!dis; i.addEventListener('change', () => fn(i.checked)); return h('label', 'tog', h('span', '', h('b', '', t), n ? h('span', '', n) : ''), i); };
  const pads = h('div', 'chips'); const paintPads = () => pads.replaceChildren(...[['four', 'Big, simple keys'], ['sci', 'Full keypad']].map(([k, n]) => { const b = btn(n, 'chip' + (c.pad === k ? ' on' : ''), () => { c.pad = k; save(); paintPads(); paintKeys(); }); b.setAttribute('aria-pressed', c.pad === k); return b; }));
  sec('Number pad'); wrap.append(pads); const tl = h('div'), sl = h('div'), fl = h('div');
  const ABOUT = { calc: 'Always on', graph: 'Lines, curves, inequalities, sliders', table: 'x and y values', solve: 'Equations, systems, points, triangles', stats: 'Lists, averages, lines of fit', forms: 'Area, volume, interest, and more, with pictures' };
  const paintTools = () => { tl.replaceChildren(...Object.keys(TOOLS).map(t => tog(c.tools.includes(t), TOOLS[t], ABOUT[t], on => { c.tools = Object.keys(TOOLS).filter(x => x === t ? on : c.tools.includes(x)); if (t === 'solve' && on && !c.solve.length) c.solve = ['eq']; save(); paintTools(); }, t === 'calc'))); sl.replaceChildren(); if (c.tools.includes('solve')) sl.append(h('p', 'lab', 'What Solve can do'), h('div', 'chips', ...Object.keys(SOLVE).map(k => { const on = c.solve.includes(k), b = btn(SOLVE[k], 'chip' + (on ? ' on' : ''), () => { if (on && c.solve.length === 1) return toast('Keep at least one, or turn Solve off.'); c.solve = Object.keys(SOLVE).filter(x => x === k ? !on : c.solve.includes(x)); save(); paintTools(); }); b.setAttribute('aria-pressed', on); return b; }))); };
  const paintFeat = () => fl.replaceChildren(...Object.keys(FEAT).map(k => tog(c.feat[k], FEAT[k][0], FEAT[k][1], on => { c.feat[k] = on; save(); })));
  sec('Tools'); wrap.append(tl, sl); sec('How it works'); wrap.append(fl); paintPads(); paintKeys(); paintTools(); paintFeat();
  const foot = h('div', 'foot', btn('Reset to the original ' + PRESETS[c.preset].name, 'b2 full', () => { if (!confirm('Put every button and setting back to the original ' + PRESETS[c.preset].name + '?')) return; Object.assign(c, clone(PRESETS[c.preset]), { name: c.name }); save(); openEdit(c); })); if (S.calcs.length > 1) foot.append(btn('Delete this calculator', 'b2 full red', () => { if (!confirm('Delete ' + c.name + ' and its history?')) return; S.calcs = S.calcs.filter(x => x !== c); delete W().hist[c.id]; S.cur = S.calcs[0].id; save(); sheet.close(); })); wrap.append(foot);
  openSheet('Customize', wrap, () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); const i = S.calcs.indexOf(c); if (i >= 0) S.calcs[i] = tidy(c); done(); });
}

/* ---------- lock for a student ---------- */
const hash = s => { let a = 2166136261; for (const ch of 'calc' + s) { a ^= ch.charCodeAt(0); a = Math.imul(a, 16777619); } return a >>> 0; };
function pinPad(label, cb) { let v = ''; const wrap = h('div', 'pin'), msg = h('p', 'lab', label), d = h('div', 'pd'), g = h('div', 'pg4'); msg.setAttribute('role', 'status'); const paint = () => { d.replaceChildren(...[0, 1, 2, 3].map(i => h('i', i < v.length ? 'on' : ''))); d.setAttribute('aria-label', v.length + ' of 4 digits typed'); }; const add = n => { if (v.length > 3) return; v += n; paint(); if (v.length === 4) setTimeout(() => { const x = v; v = ''; const m = cb(x); if (m) msg.textContent = m; paint(); }, 120); }; ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach(n => g.append(n === '' ? h('span') : btn(n, 'k num', () => n === '⌫' ? (v = v.slice(0, -1), paint()) : add(n), { label: n === '⌫' ? 'Delete' : n }))); wrap.addEventListener('keydown', e => { if (/^\d$/.test(e.key)) add(e.key); else if (e.key === 'Backspace') { v = v.slice(0, -1); paint(); } }); wrap.append(msg, d, g); paint(); return wrap; }
function openLock() {
  let first = null; const c = C(), p = pinPad('Choose a 4-digit PIN', x => { if (!first) { first = x; return 'Type it again'; } if (first !== x) { first = null; return 'Those didn’t match. Choose a PIN'; } S.lock = { h: hash(x), id: c.id, work: S.work, cur: S.cur }; S.work = blankWork(); delete draft[c.id]; saveNow(); sheet.close(); paintAll(); toast(c.name + ' is locked. Tap its name to unlock.'); });
  openSheet('Hand it to a student', [h('p', 'note', 'The student gets a fresh ' + c.name + ' calculator. They can’t switch or change it, and they can’t see your history. Your work comes back when you unlock.'), p, h('p', 'note', 'This lock covers the calculator only. To keep a student from leaving the app on an iPhone, turn on Guided Access in Settings > Accessibility. On Android, use app pinning.')]);
}
function openUnlock() { openSheet('Unlock', [pinPad('Type your PIN', x => { if (hash(x) !== S.lock.h) return 'That isn’t the PIN. Try again'; const c = C().id; S.work = S.lock.work; S.cur = S.lock.cur; S.lock = null; delete draft[c]; saveNow(); sheet.close(); paintAll(); toast('Unlocked. Your work is back.'); })]); }

/* ---------- sharing ---------- */
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
function shareLink(c) { const p = clone(PRESETS[c.preset]), base = location.origin + location.pathname, same = ['name', 'color', 'pad', 'fn', 'tools', 'solve'].every(k => JSON.stringify(p[k]) === JSON.stringify(c[k])) && Object.keys(FEAT).every(k => p.feat[k] === c.feat[k]); return base + '#' + (same ? c.preset : 'c=' + b64(JSON.stringify({ preset: c.preset, name: c.name, about: c.about, color: c.color, pad: c.pad, fn: c.fn, tools: c.tools, solve: c.solve, feat: c.feat, deg: c.deg }))); }
function openShare(c) {
  const link = shareLink(c), i = h('input', 'inp'); i.value = link; i.readOnly = true; i.setAttribute('aria-label', 'Link'); i.addEventListener('focus', () => i.select()); const copy = async () => { try { await navigator.clipboard.writeText(link); toast('Link copied.'); } catch (e) { i.select(); toast('Press and hold the link to copy it.'); } };
  openSheet('Share ' + c.name, [h('p', 'note', 'Anyone who opens this link gets this calculator with the same buttons and settings. It does not send your history.'), i, navigator.share ? btn('Send the link', 'b1', () => navigator.share({ title: c.name + ' calculator', url: link }).catch(() => {})) : btn('Copy the link', 'b1', copy), navigator.share ? btn('Copy the link', 'b2 full', copy) : '', h('p', 'note', 'A student who opens it on their own phone can still switch to another calculator. For a test, use “Hand it to a student” on your phone.')]);
}
function fromHash() {
  const x = location.hash.slice(1); if (!x) return; history.replaceState(null, '', location.pathname + location.search); if (S.lock) return; let c = null;
  if (Object.prototype.hasOwnProperty.call(PRESETS, x)) { c = S.calcs.find(k => k.id === x); if (!c) { c = fromPreset(x); S.calcs.push(c); } } else if (x.startsWith('c=')) { try { c = tidy(Object.assign(JSON.parse(un64(x.slice(2))), { id: uid() })); } catch (e) { return toast('That calculator link didn’t work. Ask for a new one.'); } const sig = k => JSON.stringify([k.name, k.fn, k.tools, k.solve, k.feat, k.pad]), old = S.calcs.find(k => sig(k) === sig(c)); if (old) c = old; else { S.calcs.push(c); toast(c.name + ' was added.'); } } if (c) { S.cur = c.id; save(); }
}
addEventListener('hashchange', () => { if (sheet.open) sheet.close(); fromHash(); paintAll(); });

/* ---------- install and tips ---------- */
let prompt1 = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt1 = e; });
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function openHelp() {
  const o = []; const li = (...a) => h('ol', 'why', ...a.map(s => h('li', '', s)));
  if (!installed()) { o.push(h('h3', '', 'Put it on your Home Screen')); if (prompt1) o.push(btn('Install', 'b1', async () => { prompt1.prompt(); await prompt1.userChoice; prompt1 = null; openHelp(); })); else o.push(h('p', 'lab', 'iPhone or iPad'), li('Open this page in Safari.', 'Tap the Share button.', 'Tap Add to Home Screen, then Add.'), h('p', 'lab', 'Android'), li('Open this page in Chrome.', 'Tap the ⋮ menu.', 'Tap Add to Home screen, then Install.')); o.push(h('p', 'note', 'After you open it once, it works with no Wi-Fi.')); }
  const T = [['Edit a problem', 'Tap an old problem to change it. Tap an answer to use it again.'], ['Move around', 'Tap inside the math, or use ◀ ▶. To get out of an exponent or a fraction, press ▶.'], ['Fractions', 'Type the top number first, then press the fraction button. The number moves to the top.'], ['Keep going', 'Press +, −, ×, or ÷ after an answer to use that answer. Ans is the last answer too.'], ['Negative numbers', 'The − button works for subtract and for negative. Right after an answer, − means “subtract from that answer.” The (−) button always means negative.'], ['Percent', '50 + 10% is 55, and 20% × 50 is 10.'], ['Graph', 'Tap a gray dot to see its point. Slide along a curve to trace it. Type y < 2x + 1 to shade. Type x² { x < 2 } to draw only part of a graph. Letters like m and b turn into sliders.'], ['f(x) and g(x)', 'Type a function on Graph. Then f(3) works on Calculate.']]; o.push(h('h3', '', 'Tips'), h('dl', 'tips', ...T.flatMap(([a, b]) => [h('dt', '', a), h('dd', '', b)])));
  o.push(h('h3', '', 'What each button does'), h('p', 'note', 'Tap one here, or hold a button on the keypad.'), h('div', 'pr', ...[...C().fn, 'ans', 'minus', 'ac'].filter(k => HELP[k]).map(k => btn('', 'pk', () => openKeyHelp(k), { html: K[k].l, label: K[k].n }))));
  o.push(h('p', 'note', 'Your calculators and history stay on this phone. Nothing is sent anywhere.')); openSheet('Home Screen and tips', o);
}

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintAll); let rz, was = roomy(); addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (roomy() !== was) { was = roomy(); paintPad(); } }, 120); });
document.addEventListener('gesturestart', e => e.preventDefault());
fromHash(); paintAll();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

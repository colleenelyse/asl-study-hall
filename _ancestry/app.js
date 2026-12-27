/* Gibbons & Burke family archive — view engine.
   All views read the same P / STORIES graph. No data is duplicated per view. */
"use strict";

const KEYS = Object.keys(P);
const TIERNAME = {conf:"Documented", likely:"Likely", recall:"Family recollection", unp:"Unproven"};
const TIERCLASS = {conf:"t-conf", likely:"t-likely", recall:"t-recall", unp:"t-unp"};
const TIERCOL = {conf:"#2F6B4F", likely:"#9A6B1F", recall:"#3B5E9A", unp:"#9A3B3B"};

/* children index + couples, derived from parent links only */
const KIDS = {};
KEYS.forEach(k => ["f","m"].forEach(r => { const v = P[k][r]; if (v && P[v]) (KIDS[v] = KIDS[v] || []).push(k); }));
const SEX = {};
KEYS.forEach(k => { if (P[k].f) SEX[P[k].f] = "m"; if (P[k].m) SEX[P[k].m] = "f"; });

const COUPLES = {};
KEYS.forEach(k => { const a = P[k].f, b = P[k].m;
  if (a && b && P[a] && P[b]) { (COUPLES[a] = COUPLES[a] || new Set()).add(b); (COUPLES[b] = COUPLES[b] || new Set()).add(a); } });

/* which people are on the maternal side of Colleen — used for emphasis, never for claims */
const MATERNAL = (() => {
  const out = new Set(); const seed = P.colleen ? P.colleen.m : null;
  (function up(id){ if(!id||!P[id]||out.has(id)) return; out.add(id); up(P[id].f); up(P[id].m); })(seed);
  return out;
})();

const VIEWS = [
  {id:"vertical",     label:"Vertical pedigree"},
  {id:"fan",          label:"Ancestor fan"},
  {id:"botanical",    label:"Botanical tree"},
  {id:"descendant",   label:"Descendant tree"},
  {id:"constellation",label:"Constellation"},
  {id:"relationship", label:"Relationship explorer"},
  {id:"timeline",     label:"Timeline"}
];
const MOREVIEWS = [{id:"traits", label:"Eye colour"}, {id:"horizontal", label:"Horizontal pedigree"}];
const EYECOL = {Blue:"#3B5E9A", Brown:"#6B4A2F", Grey:"#7A7163", Gray:"#7A7163",
                Green:"#2F6B4F", Hazel:"#9A6B1F", Black:"#241F1A"};

const S = {
  page: "tree",
  pal: palRead(),
  xpal: xpalRead(), xcoll: null, xitem: null,
  view: "vertical",
  /* opens on Nancy: the archive is read by her family, not only by its author */
  root: P.nancyb ? "nancyb" : (P.colleen ? "colleen" : KEYS[0]),
  sel:  P.nancyb ? "nancyb" : (P.colleen ? "colleen" : KEYS[0]),
  depth: 4,
  zoom: 1,
  descRoot: null,
  relA: null, relB: null,
  chapter: null
};

/* ---------------- helpers ---------------- */
const el = (t, a, h) => { const n = document.createElement(t);
  if (a) for (const k in a) { if (k === "cls") n.className = a[k]; else n.setAttribute(k, a[k]); }
  if (h != null) n.innerHTML = h; return n; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const nameOf = id => (P[id] && P[id].n) || "Unknown";
const year = s => { const m = String(s || "").match(/\b(1[6-9]\d\d|20\d\d)\b/); return m ? +m[1] : null; };
const firstName = id => nameOf(id).replace(/[\u201c\u201d"]/g, "").split(" ")[0];

/* ancestors of id, tidy-laid-out. returns {nodes, W, H} in local units */
function ancestorNodes(rootId, depth) {
  const nodes = [];
  (function walk(id, gen) {
    if (!id || !P[id] || gen > depth) return;
    nodes.push({id, gen, p: P[id]});
    walk(P[id].f, gen + 1); walk(P[id].m, gen + 1);
  })(rootId, 0);
  return nodes;
}
/* tidy x-coordinates: leaves get sequential slots, parents centre over theirs */
function tidy(rootId, depth) {
  const X = {}; let cur = 0; const seen = new Set();
  (function place(id, gen) {
    if (!id || !P[id] || gen > depth || seen.has(id)) return seen.has(id) ? X[id] : undefined;
    seen.add(id);
    const ups = [];
    if (gen < depth) { [P[id].f, P[id].m].forEach(u => { if (u && P[u]) { place(u, gen + 1); if (X[u] !== undefined) ups.push(X[u]); } }); }
    X[id] = ups.length ? ups.reduce((a, b) => a + b, 0) / ups.length : cur++;
    return X[id];
  })(rootId, 0);
  return {X, span: Math.max(cur, 1)};
}

/* relationship of `id` to `rootId`, computed from real links only */
function relationTo(id, rootId) {
  if (id === rootId) return "Starting person";
  const path = [];
  const found = (function up(cur, gen, via) {
    if (!cur || !P[cur] || gen > 12) return null;
    if (cur === id) return {gen, via};
    const f = up(P[cur].f, gen + 1, gen === 0 ? "f" : via);
    if (f) return f;
    return up(P[cur].m, gen + 1, gen === 0 ? "m" : via);
  })(rootId, 0, null);
  if (!found) return null;
  const g = found.gen, side = found.via === "f" ? "paternal" : "maternal";
  const sx = SEX[id];
  const word = (m, f, n) => sx === "m" ? m : sx === "f" ? f : n;
  if (g === 1) return word("Father", "Mother", "Parent");
  if (g === 2) return word("Grandfather", "Grandmother", "Grandparent") + " (" + side + ")";
  const pre = "Great-" + "great-".repeat(g - 3);
  return pre + word("grandfather", "grandmother", "grandparent") + " (" + side + ")";
}

/* shortest relationship path over parent/child/partner edges */
function neighbours(id) {
  const out = [];
  ["f","m"].forEach(r => { const v = P[id][r]; if (v && P[v]) out.push([v, r === "f" ? "father" : "mother"]); });
  (KIDS[id] || []).forEach(k => out.push([k, "child"]));
  (COUPLES[id] ? [...COUPLES[id]] : []).forEach(k => out.push([k, "partner"]));
  return out;
}
function shortestPath(a, b) {
  if (!P[a] || !P[b]) return null;
  const prev = {}; const q = [a]; const seen = new Set([a]);
  while (q.length) {
    const cur = q.shift();
    if (cur === b) { const path = []; let n = b; while (n !== undefined) { path.unshift(n); n = prev[n] && prev[n][0]; } 
      return path.map((id, i) => ({id, rel: i === 0 ? null : prev[path[i]][1]})); }
    for (const [nb, rel] of neighbours(cur)) if (!seen.has(nb)) { seen.add(nb); prev[nb] = [cur, rel]; q.push(nb); }
  }
  return null;
}

/* fact icons, chosen from the fact's own words — never a portrait */
const ICONMAP = [
  [/cemeter|buried|interred|grave|lot |section /i, "headstone"],
  [/census|enumerat/i, "census"],
  [/certificate|registration|birth record|death cert/i, "certificate"],
  [/baptis|church|parish|married|marriage/i, "church"],
  [/fire department|fireman|firefighter/i, "fire-helmet"],
  [/emigrat|sailed|ship|crossed|arrived/i, "ship"],
  [/naturalis|naturaliz|register|index|draft/i, "register"],
  [/lived|residence|avenue|street|house|flat/i, "house"],
  [/hairdress|barber|scissors/i, "scissors"],
  [/harbour|port|quay|shannon|estuary/i, "anchor"]
];
const iconFor = txt => { for (const [re, n] of ICONMAP) if (re.test(txt)) return n; return "register"; };

/* ---------------- chart primitives ---------------- */
const NW = 204, NH = 58, GXU = 232, GY = 112;

function nodeSVG(id, x, y, selId, w, h) {
  w = w || NW; h = h || NH;
  const p = P[id], col = TIERCOL[p.t] || TIERCOL.conf;
  const full = p.n, nm = full.length > 27 ? full.slice(0, 26) + "\u2026" : full;
  return `<g class="node${id === selId ? " sel" : ""}" data-id="${id}" tabindex="0" role="button"
    aria-label="${esc(full)}${p.d ? ", " + esc(p.d) : ""}. ${TIERNAME[p.t] || ""}">
    <rect class="card" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>
    <rect class="top" x="${x}" y="${y}" width="${w}" height="3" fill="${col}"/>
    <text class="nm" x="${x + 13}" y="${y + 25}">${esc(nm)}</text>
    <text class="dt" x="${x + 13}" y="${y + 43}">${esc(p.d || "dates unknown")}</text></g>`;
}
const edge = (d, working) => `<path class="link${working ? " working" : ""}" d="${d}"/>`;
function wrapSVG(inner, W, H, title, desc) {
  const z = S.zoom;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${Math.round(W * z)}" height="${Math.round(H * z)}"
    role="img" xmlns="http://www.w3.org/2000/svg"><title>${esc(title)}</title><desc>${esc(desc)}</desc>${inner}</svg>`;
}

/* 1. VERTICAL PEDIGREE — oldest generation at the top, focal person at the bottom */
function viewVertical() {
  const nodes = ancestorNodes(S.root, S.depth);
  const {X, span} = tidy(S.root, S.depth);
  const maxGen = Math.max(...nodes.map(n => n.gen));
  const pos = {}; nodes.forEach(n => { pos[n.id] = {x: 20 + X[n.id] * GXU, y: 26 + (maxGen - n.gen) * GY}; });
  let s = "";
  for (let g = 0; g <= maxGen; g++) {
    const row = nodes.filter(n => n.gen === g); if (!row.length) continue;
    const y = 26 + (maxGen - g) * GY;
    const lbl = g === 0 ? "Starting person" : g === 1 ? "Parents" : g === 2 ? "Grandparents"
      : g === 3 ? "Great-grandparents" : "Great-great-grandparents";
    s += `<text class="glabel" x="20" y="${y - 10}">${lbl}</text>`;
  }
  nodes.forEach(n => {
    const a = pos[n.id];
    [[P[n.id].f, "f"], [P[n.id].m, "m"]].forEach(([u]) => {
      if (!u || !pos[u]) return;
      const b = pos[u], x1 = a.x + NW / 2, y1 = a.y, x2 = b.x + NW / 2, y2 = b.y + NH, my = y1 - (y1 - y2) / 2;
      const working = (P[u].t === "unp" || n.p.t === "unp");
      s += edge(`M${x1} ${y1} V${my} H${x2} V${y2}`, working);
    });
  });
  nodes.forEach(n => { s += nodeSVG(n.id, pos[n.id].x, pos[n.id].y, S.sel); });
  const W = 40 + span * GXU, H = 46 + (maxGen + 1) * GY;
  return wrapSVG(s, W, H, "Vertical pedigree",
    `Ancestors of ${nameOf(S.root)}, oldest generation at the top, ${nodes.length} people shown.`);
}

/* 2. ANCESTOR FAN — semicircle opening upward from the focal person */
function viewFan() {
  const R0 = 92, BAND = 86, depth = Math.min(S.depth, 4);
  const slots = {}; slots[S.root] = {gen: 0, slot: 0};
  (function walk(id, gen, slot) {
    if (!id || !P[id] || gen >= depth) return;
    const f = P[id].f, m = P[id].m;
    if (f && P[f]) { slots[f] = {gen: gen + 1, slot: slot * 2}; walk(f, gen + 1, slot * 2); }
    if (m && P[m]) { slots[m] = {gen: gen + 1, slot: slot * 2 + 1}; walk(m, gen + 1, slot * 2 + 1); }
  })(S.root, 0, 0);
  const maxR = R0 + depth * BAND, cx = maxR + 30, cy = maxR + 30, W = cx * 2, H = cy + 70;
  const rad = d => (d - 90) * Math.PI / 180;
  let s = "";
  Object.keys(slots).forEach(id => {
    const {gen, slot} = slots[id]; if (gen === 0) return;
    const n = Math.pow(2, gen), wdeg = 180 / n, a0 = 180 + slot * wdeg, a1 = a0 + wdeg;
    const r0 = R0 + (gen - 1) * BAND, r1 = r0 + BAND - 6;
    const pt = (r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
    const [x0, y0] = pt(r0, a0), [x1, y1] = pt(r1, a0), [x2, y2] = pt(r1, a1), [x3, y3] = pt(r0, a1);
    const col = TIERCOL[P[id].t] || TIERCOL.conf;
    const fill = id === S.sel ? "#eef2ee" : "var(--paper)";
    s += `<g class="node" data-id="${id}" tabindex="0" role="button" aria-label="${esc(nameOf(id))}">
      <path d="M${x0} ${y0} L${x1} ${y1} A${r1} ${r1} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${r0} ${r0} 0 0 0 ${x0} ${y0} Z"
        fill="${fill}" stroke="${id === S.sel ? "#2F6B4F" : "#C3B596"}" stroke-width="${id === S.sel ? 2 : 1}"/>`;
    const mid = (a0 + a1) / 2, rm = (r0 + r1) / 2, [tx, ty] = pt(rm, mid);
    const arc = (wdeg * Math.PI / 180) * rm;
    if (arc > 34) {
      let rot = mid - 270; if (rot > 90) rot -= 180; if (rot < -90) rot += 180;
      const nm = nameOf(id), max = Math.max(5, Math.floor(arc / 6.4));
      s += `<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle"
        transform="rotate(${rot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})"
        font-family="var(--display)" font-size="12.5" fill="${col}">${esc(nm.length > max ? nm.slice(0, max - 1) + "\u2026" : nm)}</text>`;
    } else {
      s += `<circle cx="${tx}" cy="${ty}" r="2.6" fill="${col}"/>`;
    }
    s += `</g>`;
  });
  s += nodeSVG(S.root, cx - NW / 2, cy - 14, S.sel);
  return wrapSVG(s, W, H, "Ancestor fan",
    `Ancestors of ${nameOf(S.root)} arranged in a half-circle, ${Object.keys(slots).length} people, ${depth} generations.`);
}

/* 3. BOTANICAL TREE — same vertical geometry, grown connectors */
function viewBotanical() {
  const nodes = ancestorNodes(S.root, S.depth);
  const {X, span} = tidy(S.root, S.depth);
  const maxGen = Math.max(...nodes.map(n => n.gen));
  const pos = {}; nodes.forEach(n => { pos[n.id] = {x: 20 + X[n.id] * GXU, y: 26 + (maxGen - n.gen) * GY}; });
  let s = "";
  const r = pos[S.root];
  s += `<path d="M${r.x + NW / 2} ${r.y + NH} q 0 44 -16 72 M${r.x + NW / 2} ${r.y + NH} q 0 44 16 72"
    fill="none" stroke="#C3B596" stroke-width="1.4"/>`;
  nodes.forEach(n => {
    const a = pos[n.id];
    [P[n.id].f, P[n.id].m].forEach(u => {
      if (!u || !pos[u]) return;
      const b = pos[u], x1 = a.x + NW / 2, y1 = a.y, x2 = b.x + NW / 2, y2 = b.y + NH;
      const working = (P[u].t === "unp" || n.p.t === "unp");
      s += edge(`M${x1} ${y1} C ${x1} ${y1 - 46}, ${x2} ${y2 + 46}, ${x2} ${y2}`, working);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      s += `<path d="M${mx} ${my} q 9 -7 17 -2 q -9 7 -17 2" fill="#2F6B4F" opacity=".26"/>`;
    });
  });
  nodes.forEach(n => { s += nodeSVG(n.id, pos[n.id].x, pos[n.id].y, S.sel); });
  const W = 40 + span * GXU, H = 130 + (maxGen + 1) * GY;
  return wrapSVG(s, W, H, "Botanical tree",
    `Ancestors of ${nameOf(S.root)} on a grown form. The leaf shapes are decoration and carry no meaning.`);
}

/* 4. DESCENDANT TREE — chosen ancestor at the top, descendants below */
function viewDescendant() {
  let root = S.descRoot && P[S.descRoot] ? S.descRoot : null;
  if (!root) {  /* walk up from the current person to the furthest ancestor who has recorded children */
    let best = S.root, bestN = -1;
    ancestorNodes(S.root, 6).forEach(n => {
      let c = 0; const seen = new Set();
      (function count(x, d) { if (d > 5 || seen.has(x)) return; seen.add(x);
        (KIDS[x] || []).forEach(k => { c++; count(k, d + 1); }); })(n.id, 0);
      if (c > bestN) { bestN = c; best = n.id; }
    });
    root = best;
  }
  const X = {}; let cur = 0; const seen = new Set(); const nodes = [];
  (function place(id, gen) {
    if (!id || !P[id] || seen.has(id) || gen > 5) return;
    seen.add(id); nodes.push({id, gen});
    const kids = (KIDS[id] || []).filter(k => !seen.has(k));
    if (!kids.length) { X[id] = cur++; return; }
    const xs = []; kids.forEach(k => { place(k, gen + 1); if (X[k] !== undefined) xs.push(X[k]); });
    X[id] = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : cur++;
  })(root, 0);
  if (nodes.length < 2)
    return `<p style="padding:30px;color:var(--muted)">No descendants are recorded for ${esc(nameOf(root))}.
      Open someone further back &mdash; try ${esc(nameOf(P.colleen ? P.colleen.f : root))} &mdash; or pick a person and use
      <b>Descendants from here</b>.</p>`;
  const maxGen = Math.max(...nodes.map(n => n.gen));
  const pos = {}; nodes.forEach(n => { pos[n.id] = {x: 20 + X[n.id] * GXU, y: 26 + n.gen * GY}; });
  let s = "";
  nodes.forEach(n => {
    (KIDS[n.id] || []).forEach(k => {
      if (!pos[k]) return;
      const a = pos[n.id], b = pos[k], x1 = a.x + NW / 2, y1 = a.y + NH, x2 = b.x + NW / 2, y2 = b.y;
      s += edge(`M${x1} ${y1} V${y1 + (y2 - y1) / 2} H${x2} V${y2}`, P[k].t === "unp");
    });
    const partners = COUPLES[n.id] ? [...COUPLES[n.id]] : [];
    partners.forEach(q => { if (pos[q] && pos[q].y === pos[n.id].y && pos[q].x > pos[n.id].x) {
      const a = pos[n.id], b = pos[q];
      s += `<path class="link" stroke-dasharray="2 3" d="M${a.x + NW} ${a.y + NH / 2} H${b.x}"/>`; } });
  });
  nodes.forEach(n => { s += nodeSVG(n.id, pos[n.id].x, pos[n.id].y, S.sel); });
  const W = 40 + Math.max(cur, 1) * GXU, H = 46 + (maxGen + 1) * GY;
  return wrapSVG(s, W, H, "Descendant tree",
    `Descendants of ${nameOf(root)}: ${nodes.length} people over ${maxGen + 1} generations. Dotted horizontal lines join partners.`);
}

/* 5. CONSTELLATION — focal person centred, rings by relationship distance */
function viewConstellation() {
  const dist = {}; dist[S.sel] = 0; const q = [S.sel]; const order = [S.sel];
  while (q.length) { const c = q.shift(); if (dist[c] >= 3) continue;
    for (const [nb] of neighbours(c)) if (dist[nb] === undefined) { dist[nb] = dist[c] + 1; order.push(nb); q.push(nb); } }
  const rings = {0:[],1:[],2:[],3:[]}; order.forEach(id => rings[dist[id]].push(id));
  const R = [0, 190, 330, 460], cx = 520, cy = 500, pos = {};
  pos[S.sel] = {x: cx, y: cy};
  [1,2,3].forEach(d => { const list = rings[d]; const n = list.length || 1;
    list.forEach((id, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      pos[id] = {x: cx + R[d] * Math.cos(a), y: cy + R[d] * 0.78 * Math.sin(a)}; }); });
  let s = "";
  [1,2,3].forEach(d => { s += `<ellipse cx="${cx}" cy="${cy}" rx="${R[d]}" ry="${R[d]*0.78}" fill="none"
    stroke="#C3B596" stroke-width=".6" stroke-dasharray="2 6"/>`; });
  const drawn = new Set();
  order.forEach(id => { for (const [nb, rel] of neighbours(id)) {
    if (!pos[nb]) continue; const key = [id, nb].sort().join("|"); if (drawn.has(key)) continue; drawn.add(key);
    s += `<path class="link${rel === "partner" ? "" : ""}" d="M${pos[id].x} ${pos[id].y} L${pos[nb].x} ${pos[nb].y}"
      stroke-width="${rel === "partner" ? 1 : 1.3}" ${rel === "partner" ? 'stroke-dasharray="2 3"' : ""}
      stroke="${rel === "partner" ? "#7A7163" : "#2F6B4F"}" opacity=".55"/>`; } });
  order.forEach(id => { const p = pos[id], col = TIERCOL[P[id].t] || TIERCOL.conf, me = id === S.sel;
    s += `<g class="node" data-id="${id}" tabindex="0" role="button" aria-label="${esc(nameOf(id))}">
      <circle cx="${p.x}" cy="${p.y}" r="${me ? 11 : 6}" fill="${me ? "#2F6B4F" : "var(--paper)"}" stroke="${col}" stroke-width="2"/>
      <text x="${p.x}" y="${p.y - (me ? 19 : 14)}" text-anchor="middle" font-family="var(--display)"
        font-size="${me ? 15 : 12.5}" fill="#241F1A">${esc(nameOf(id).length > 22 ? nameOf(id).slice(0,21)+"\u2026" : nameOf(id))}</text></g>`; });
  return wrapSVG(s, 1040, 1010, "Family constellation",
    `${order.length} people within three relationship steps of ${nameOf(S.sel)}. Dashed lines join partners, solid lines join parent and child.`);
}

/* 6. RELATIONSHIP EXPLORER — vertical step chain between two people */
function viewRelationship() {
  const a = S.relA && P[S.relA] ? S.relA : S.sel;
  const b = S.relB && P[S.relB] ? S.relB : (P.colleen ? "colleen" : KEYS[0]);
  const pick = (which, val) => `<label class="ctl" style="display:block;margin:0 0 10px">
    <span style="display:block;margin-bottom:4px">${which === "A" ? "From" : "To"}</span>
    <select data-rel="${which}" style="max-width:100%;width:100%">${
      KEYS.slice().sort((x, y) => nameOf(x).localeCompare(nameOf(y)))
        .map(k => `<option value="${k}"${k === val ? " selected" : ""}>${esc(nameOf(k))}${
          P[k].d ? " \u00b7 " + esc(P[k].d) : ""}</option>`).join("")}</select></label>`;
  const path = shortestPath(a, b);
  let body;
  if (a === b) body = `<p style="color:var(--muted)">Choose two different people.</p>`;
  else if (!path) body = `<div class="warn"><b>No documented connection.</b> There is no chain of recorded
    parent, child or partner links between ${esc(nameOf(a))} and ${esc(nameOf(b))} in this archive. That means the
    records here do not join them &mdash; not that they are unrelated.</div>`;
  else {
    const RELTXT = {father:"father", mother:"mother", child:"child", partner:"partner"};
    body = `<p style="color:var(--muted);font-family:var(--sans);font-size:13px">
      ${path.length - 1} step${path.length === 2 ? "" : "s"} between them.</p><ol style="list-style:none;padding:0;margin:14px 0 0">` +
      path.map((st, i) => {
        const p = P[st.id];
        const lead = i === 0 ? "" : `<div style="display:flex;align-items:center;gap:9px;margin:0 0 6px;padding-left:10px">
          <span style="display:block;width:1px;height:26px;background:var(--rule)"></span>
          <span style="font-family:var(--sans);font-size:11.5px;color:var(--muted);letter-spacing:.04em">
          ${esc(RELTXT[st.rel] || st.rel)} &rarr;</span></div>`;
        return `<li>${lead}<button class="pbtn" data-id="${st.id}" style="border-top:3px solid ${TIERCOL[p.t] || TIERCOL.conf}">
          <b style="font-family:var(--display);font-size:17px">${esc(p.n)}</b><br>
          <span style="font-family:var(--sans);font-size:11.5px;color:var(--muted)">${esc(p.d || "dates unknown")}
          &middot; ${TIERNAME[p.t] || ""}</span></button></li>`;
      }).join("") + `</ol>`;
  }
  return `<div style="padding:20px;max-width:560px">${pick("A", a)}${pick("B", b)}${body}</div>`;
}

/* 7. TIMELINE — vertical, chronological, never falsely time-scaled */
function viewTimeline() {
  const rows = [];
  KEYS.forEach(id => { const p = P[id]; const y = year(p.d); if (y) rows.push({id, y, p}); });
  rows.sort((a, b) => a.y - b.y);
  if (!rows.length) return `<p style="padding:30px;color:var(--muted)">No dated people yet.</p>`;
  let out = `<ol style="list-style:none;margin:0;padding:18px 20px 24px">`;
  let lastDecade = null;
  rows.forEach(r => {
    const dec = Math.floor(r.y / 10) * 10;
    if (dec !== lastDecade) { lastDecade = dec;
      out += `<li style="margin:22px 0 8px"><span class="kicker" style="margin:0">${dec}s</span>
        <hr class="rule" style="margin:4px 0 0"></li>`; }
    const approx = /^(c\.|about|b\. )/i.test(r.p.d || "") || /c\.\d/.test(r.p.d || "");
    out += `<li style="display:flex;gap:14px;align-items:baseline;padding:6px 0">
      <span style="font-family:var(--sans);font-size:12px;width:116px;flex:0 0 116px;
        color:${approx ? "var(--amber)" : "var(--muted)"}">${esc(r.p.d || "")}${approx ? " \u00b7 approx." : ""}</span>
      <button class="pbtn" data-id="${r.id}" style="margin:0;border:0;border-left:3px solid ${TIERCOL[r.p.t] || TIERCOL.conf};
        border-radius:0;padding:4px 0 4px 11px">${esc(r.p.n)}</button></li>`;
  });
  return out + `</ol>`;
}

/* 8. HORIZONTAL PEDIGREE — optional alternate, focal at left */
function viewHorizontal() {
  const nodes = ancestorNodes(S.root, S.depth);
  const {X, span} = tidy(S.root, S.depth);
  const pos = {}; nodes.forEach(n => { pos[n.id] = {x: 16 + n.gen * GXU, y: 22 + X[n.id] * 72}; });
  let s = "";
  nodes.forEach(n => {
    const a = pos[n.id];
    [P[n.id].f, P[n.id].m].forEach(u => { if (!u || !pos[u]) return;
      const b = pos[u], x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2, mx = x1 + (x2 - x1) / 2;
      s += edge(`M${x1} ${y1} H${mx} V${y2} H${x2}`, P[u].t === "unp" || n.p.t === "unp"); });
  });
  nodes.forEach(n => { s += nodeSVG(n.id, pos[n.id].x, pos[n.id].y, S.sel); });
  const maxGen = Math.max(...nodes.map(n => n.gen));
  return wrapSVG(s, 32 + (maxGen + 1) * GXU, 44 + span * 72, "Horizontal pedigree",
    `Ancestors of ${nameOf(S.root)} running left to right.`);
}

/* 9. EYE COLOUR — the vertical pedigree, marked where a record describes the person */
function viewTraits() {
  const nodes = ancestorNodes(S.root, S.depth);
  const {X, span} = tidy(S.root, S.depth);
  const maxGen = Math.max(...nodes.map(n => n.gen));
  const pos = {}; nodes.forEach(n => { pos[n.id] = {x: 20 + X[n.id] * GXU, y: 40 + (maxGen - n.gen) * GY}; });
  let s = "";
  nodes.forEach(n => {
    const a = pos[n.id];
    [P[n.id].f, P[n.id].m].forEach(u => { if (!u || !pos[u]) return;
      const b = pos[u], x1 = a.x + NW / 2, x2 = b.x + NW / 2, y1 = a.y, y2 = b.y + NH, my = y1 - (y1 - y2) / 2;
      s += edge(`M${x1} ${y1} V${my} H${x2} V${y2}`, true); });
  });
  nodes.forEach(n => {
    const p = P[n.id], d = p.desc, x = pos[n.id].x, y = pos[n.id].y;
    const col = d ? (EYECOL[d.eyes] || "#999") : null;
    const nm = p.n.length > 24 ? p.n.slice(0, 23) + "\u2026" : p.n;
    s += `<g class="node${n.id === S.sel ? " sel" : ""}" data-id="${n.id}" tabindex="0" role="button"
      aria-label="${esc(p.n)}. ${d ? d.eyes + " eyes, recorded on his " + d.src : "No physical description on any record"}">
      <rect class="card" x="${x}" y="${y}" width="${NW}" height="${NH}" rx="2"
        ${d ? "" : 'stroke-dasharray="4 4" opacity=".62"'}/>
      ${d ? `<circle cx="${x + 24}" cy="${y + NH / 2}" r="11" fill="${col}"
              stroke="${d.recall ? "#3B5E9A" : "#241F1A"}" stroke-opacity="${d.recall ? ".9" : ".3"}"
              ${d.recall ? 'stroke-dasharray="3 2.4" stroke-width="1.6"' : ""}/>`
          : `<circle cx="${x + 24}" cy="${y + NH / 2}" r="11" fill="none" stroke="#C3B596" stroke-dasharray="3 3"/>`}
      <text class="nm" x="${x + 44}" y="${y + 24}" font-size="13.5">${esc(nm)}</text>
      <text class="dt" x="${x + 44}" y="${y + 41}">${d
        ? esc(d.eyes + " eyes" + (d.hair ? " \u00b7 " + d.hair + " hair" : "") + (d.recall ? " \u00b7 remembered" : ""))
        : "not recorded"}</text></g>`;
  });
  const rec = nodes.filter(n => P[n.id].desc && !P[n.id].desc.recall).length;
  const rem = nodes.filter(n => P[n.id].desc && P[n.id].desc.recall).length;
  s = `<text class="glabel" x="20" y="22">${rec} described on a record \u00b7 ${rem} remembered by the family \u00b7 ${
    nodes.length - rec - rem} with nothing</text>` + s;
  return wrapSVG(s, 40 + span * GXU, 60 + (maxGen + 1) * GY, "Eye colour",
    `Ancestors of ${nameOf(S.root)}. ${known} of ${nodes.length} have a physical description on a surviving record; the rest are shown dashed.`);
}

const RENDERERS = {traits: viewTraits, vertical: viewVertical, fan: viewFan, botanical: viewBotanical, descendant: viewDescendant,
  constellation: viewConstellation, relationship: viewRelationship, timeline: viewTimeline, horizontal: viewHorizontal};

/* ---------------- detail panel ---------------- */
function panelHTML(id) {
  const p = P[id]; if (!p) return "";
  const rel = relationTo(id, S.root);
  const kids = (KIDS[id] || []);
  const partners = COUPLES[id] ? [...COUPLES[id]] : [];
  const stories = STORIES.map((s, i) => ({s, i})).filter(o => o.s.k === id);
  let h = `<p class="kicker">Selected person</p>
    <h3 class="pn">${esc(p.n)}</h3>
    <p class="rel">${esc(p.d || "dates unknown")}${rel ? " &middot; " + esc(rel) : ""}</p>
    <span class="tier ${TIERCLASS[p.t] || "t-conf"}">${TIERNAME[p.t] || "Documented"}</span>`;

  if (p.photo) h += `<figure>
      <img src="${esc(p.photo)}" alt="Photograph of ${esc(p.n)}"
        style="max-width:210px;margin:0 auto;border:1px solid var(--rule)">
      ${p.photocap ? `<figcaption>${esc(p.photocap)}</figcaption>` : ""}
      ${p.photoid ? `<figcaption style="text-align:left;margin-top:7px;color:var(--amber)">
        <b>Identification:</b> ${esc(p.photoid)}</figcaption>` : ""}
      ${p.photorights ? `<figcaption style="text-align:left;margin-top:5px">
        <b>Rights:</b> ${esc(p.photorights)}</figcaption>` : ""}
      ${p.photosrc ? `<figcaption style="text-align:left;margin-top:5px">Source: ${esc(p.photosrc)}</figcaption>` : ""}
    </figure>`;
  else h += `<div style="border:1px dashed var(--rule);padding:13px;margin:15px 0 0;text-align:center;
      font-family:var(--sans);font-size:11.5px;color:var(--muted);line-height:1.5">
      No photograph yet<br><span style="font-size:10.5px">A real picture can go here</span></div>`;

  const album = photosOf(id);
  if (album.length) { h += `<h4>Photographs</h4>`;
    album.forEach(ph => { h += `<figure style="margin:10px 0 0">
      <img src="${esc(ph.file)}" alt="${esc(ph.caption)}" style="border:1px solid var(--rule);background:#fff">
      <figcaption>${esc(ph.title)}${ph.date ? " \u00b7 " + esc(ph.date) : ""}${
        (ph.subjects || []).length > 1 ? `<br>With ${(ph.subjects || []).filter(k => k !== id).map(k => esc(firstName(k))).join(", ")}` : ""
      }</figcaption></figure>`; }); }
  if (p.occ) h += `<div class="fact" style="border-bottom:0;padding-top:12px">
      <img src="img/icons/icon-register.svg" alt="">
      <span class="ft"><span class="fk">Occupation</span><br>${esc(p.occ)}</span></div>`;
  if (p.bio) h += `<h4>About</h4><p style="font-size:15px;margin:0">${esc(p.bio)}</p>`;
  if (p.desc) { const d = p.desc;
    h += `<h4>${d.recall ? "Eyes" : "How he looked"}</h4>
      <p style="font-family:var(--sans);font-size:11px;color:var(--muted);margin:0 0 8px">${d.recall
        ? "Remembered by the family, not taken from any record."
        : "Recorded on his " + esc(d.src) + ". Details like these survive almost only on draft cards, so they exist for men of certain birth years and for no woman in this archive."}</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14.5px">
        <span><span style="display:inline-block;width:13px;height:13px;border-radius:50%;vertical-align:-2px;
          margin-right:6px;background:${EYECOL[d.eyes] || "#999"};border:1px solid rgba(0,0,0,.25)"></span>
          ${esc(d.eyes)} eyes</span>
        ${d.hair ? `<span>${esc(d.hair)} hair</span>` : ""}${d.ht ? `<span>${esc(d.ht)}</span>` : ""}
        ${d.wt ? `<span>${esc(d.wt)}</span>` : ""}${d.comp ? `<span>${esc(d.comp)} complexion</span>` : ""}</div>`; }

  if (p.facts && p.facts.length) {
    h += `<h4>${p.t === "recall" ? "Family-reported facts" : "What the records say"}</h4>`;
    p.facts.forEach(f => { const ic = iconFor(f);
      h += `<div class="fact"><img src="img/icons/icon-${ic}.svg" alt="">
        <span class="ft">${esc(f)}</span></div>`; });
  }

  const fam = [];
  if (p.f && P[p.f]) fam.push(["Father", p.f]);
  if (p.m && P[p.m]) fam.push(["Mother", p.m]);
  partners.forEach(q => fam.push(["Partner", q]));
  kids.forEach(k => fam.push(["Child", k]));
  if (fam.length) { h += `<h4>Family</h4>`;
    fam.forEach(([lab, k]) => { h += `<button class="pbtn" data-id="${k}">
      <span class="fk">${lab}</span><br>${esc(nameOf(k))}</button>`; }); }

  if (stories.length) { h += `<h4>In the storybook</h4>`;
    stories.forEach(o => { h += `<button class="pbtn" data-story="${o.i}">${esc(o.s.t)}</button>`; }); }

  if (p.src && p.src.length) h += `<h4>Sources</h4><ul class="srcs">${p.src.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;

  h += `<h4>Move the tree</h4>
    <button class="pbtn go" data-root="${id}"${id === S.root ? " disabled" : ""}>${
      id === S.root ? "The tree starts here" : "Start the tree from " + esc(firstName(id))}</button>
    <button class="pbtn" data-desc="${id}">Descendants from here</button>
    <button class="pbtn" data-rela="${id}">Relationship from here&hellip;</button>`;
  return h;
}

/* ---------------- pages ---------------- */
const QUICK = [["nancyb","Nancy Burke"],["michael","Michael Gibbons"],["charlotteg","Charlotte Groth"],
  ["jack","Jack Burke"],["sis","Sis Hurley"],["trowser","Charlotte Trowser"],["colleen","Colleen Gibbons"]];

function pageTree() {
  const peopleOpts = KEYS.slice().sort((a, b) => nameOf(a).localeCompare(nameOf(b)))
    .map(k => `<option value="${k}"${k === S.root ? " selected" : ""}>${esc(nameOf(k))}${
      P[k].d ? " \u00b7 " + esc(P[k].d) : ""}${MATERNAL.has(k) ? "  \u2022" : ""}</option>`).join("");
  const vb = VIEWS.map(v => `<button data-view="${v.id}" aria-pressed="${S.view === v.id}">${v.label}</button>`).join("");
  const mb = MOREVIEWS.map(v => `<button data-view="${v.id}">${v.label}</button>`).join("");
  const shown = S.view === "timeline" ? KEYS.filter(k => year(P[k].d)).length
    : S.view === "constellation" ? "" : ancestorNodes(S.root, S.depth).length;
  const geom = S.view === "relationship" || S.view === "timeline";
  const traitsNote = S.view === "traits" ? `<div class="warn" style="margin:14px 0 0">
    <b>Where this comes from.</b> Eye colour, hair, height and weight survive almost only on
    <b>draft registration cards</b> and naturalisation papers. Illinois WWII cards are fully indexed; WWI cards
    are not. That means the men of certain birth years are described and <b>no woman in this family is</b>,
    on any record we have found. A solid ring is a record; a <b>dashed blue ring is family memory</b>, which is
    how every woman here has her eyes. The empty circles are a limit of the archives, not of the research.</div>` : "";
  return `
  <div class="phead">
    <div class="tx"><h1>Family tree</h1>
      <p class="lede">${KEYS.length} people across the Gibbons, Hurley, Burke and Groth branches &mdash;
        and what the records will and will not support.</p></div>
    <div class="banner"><img src="img/hero-banner.svg" alt="" width="1200" height="260"></div>
  </div>
  <hr class="rule">
  <div class="bar" style="margin-bottom:-4px">
    <span class="ctl" style="letter-spacing:.1em;text-transform:uppercase;font-size:10.5px">Jump to</span>
    ${QUICK.filter(q => P[q[0]]).map(q => `<button class="pbtn" data-root="${q[0]}"
      style="width:auto;margin:0;padding:5px 12px;font-size:14px${q[0] === S.root ? ";background:#f1ece1;border-color:var(--ink)" : ""}">${esc(q[1])}</button>`).join("")}
  </div>
  <div class="bar">
    <div class="views">${vb}</div>
    <details class="more"><summary>More views</summary><div class="morebox">${mb}</div></details>
    <label class="ctl">Start from
      <select id="rootsel">${peopleOpts}</select></label>
    ${geom ? "" : `<label class="ctl">Generations
      <select id="depthsel">${[3,4,5,6].map(d => `<option value="${d}"${d === S.depth ? " selected" : ""}>${d}</option>`).join("")}</select></label>
      <span class="zoom"><button data-zoom="-">&minus;</button><button data-zoom="fit">Fit</button><button data-zoom="+">+</button></span>`}
    <span class="count">${shown === "" ? "" : shown + " people shown"}</span>
  </div>
  ${traitsNote}
  <div class="layout">
    <div>
      <div class="chartbox"><div class="scroller" id="scroller">${RENDERERS[S.view]()}</div>
        <div class="legend">
          <span><i></i>Recorded parent link</span>
          <span><i class="dash"></i>Working link &middot; unproven</span>
          <span><b style="background:${TIERCOL.conf}"></b>Documented</span>
          <span><b style="background:${TIERCOL.likely}"></b>Likely</span>
          <span><b style="background:${TIERCOL.recall}"></b>Family recollection</span>
          <span><b style="background:${TIERCOL.unp}"></b>Unproven</span>
          <span>&bull; marks your mother&rsquo;s side</span>
        </div></div>
    </div>
    <aside class="panel" id="panel" aria-live="polite">${panelHTML(S.sel)}</aside>
  </div>
  <h2>From the storybook</h2><hr class="rule">
  <div class="sgrid">${STORIES.map((s, i) => storyCard(s, i)).slice(0, 3).join("")}</div>`;
}

function plateFor(i) { return i < 11 ? `img/stories/${PLATES[i]}` : null; }
const PLATES = ["story-01-the-woman-who-came-alone.png","story-02-a-name-that-came-apart.png",
  "story-03-two-motherless-children.png","story-04-proving-he-existed.png","story-05-the-two-nancy-burkes.png",
  "story-06-buried-with-her-baby.png","story-07-the-stepfather-he-kept.png","story-08-three-daughters-in-april.png",
  "story-09-the-same-ground.png","story-10-irish-in-kentucky.png","story-11-crossing-the-shannon.png"];

function storyCard(s, i) {
  const plate = plateFor(i);
  return `<button class="scard" data-story="${i}">
    ${plate ? `<img src="${plate}" alt="Illustration for ${esc(s.t)}" loading="lazy" width="1600" height="900">`
            : `<span class="ph"><img src="img/ornament-rule.svg" alt=""></span>`}
    <span class="cn">Chapter ${String(i + 1).padStart(2, "0")}</span>
    <span class="ct">${esc(s.t)}</span></button>`;
}

/* ---------------- journey figures (Charlotte pack) ---------------- */
const JDIR = "img/journey/";
/* after = index of the body paragraph the figure follows; pos = layout role */
const JFIG = {
  0: [
    {f:"before-the-sea.svg", after:0, pos:"side",
     cap:"Bochum to Berlin, 439 km. Berlin to Le Havre, 988 km. Distances as supplied with the drawing; the connecting lines are schematic sequence, not a verified route."},
    {f:"map.svg", after:1, pos:"full",
     cap:"Five documented points, plotted from real coordinates on a Mercator projection. Solid line for the sea crossing, dashed for the overland legs, which are schematic."},
    {f:"traveling-alone.svg", after:2, pos:"side",
     cap:"The manifest records her as fifteen. Her birth date of 17 April 1895 and her landing on 9 October 1911 make her sixteen. Both are kept here."},
    {i:"ellis-island.jpg", after:3, pos:"side", w:1024, h:1536,
     cap:"A drawing, not a photograph. No likeness of Charlotte is known, so she is shown from behind and no face is invented."},
    {f:"chicago-destination.svg", after:4, pos:"side",
     cap:"4235 West Harrison Street, on the block between Tripp and Kildare. Present-day street names. The exact building is unverified."},
    {i:"../maps/harrison-1909-sanborn.jpg", after:3, pos:"full", w:1800, h:1238,
     cap:"The 1909 Sanborn fire-insurance sheet for this stretch of West Harrison. The building at the east end of the block is marked \u201cSal.\u201d \u2014 a saloon \u2014 in pink, meaning brick, with stores (\u201cS.\u201d) beside it at 2272 and 2274, and the Metropolitan West Side Elevated\u2019s Garfield Park branch and its station directly behind. So the address she gave was a commercial row beside an elevated railway, not a house. Which building on the row carried the number 2270 is an identification made on this drawing; the numbers legible on the sheet itself are 2272 and 2274."},
    {f:"address-renumbering.svg", after:4, pos:"note",
     cap:"Chicago renumbered its streets in 1909, two years before she arrived. Anything about this building before then is filed under 2270."},
    {f:"ten-calendar-days.svg", after:5, pos:"brk",
     cap:"Sailed Le Havre 30 September, landed 9 October. Ten calendar dates counted inclusively \u2014 not a measured duration, and it says nothing about the overland legs."},
    {f:"distance-comparison.svg", after:6, pos:"brk",
     cap:"The four legs to scale. Distances as supplied with the drawing."},
    {i:"inquest-room.jpg", after:9, pos:"full", w:1400, h:933,
     cap:"A drawing, not a photograph. An inquest was held, and a coroner's jury returned the finding that put four words on her certificate. How many sat on it is not recorded here \u2014 the six chairs are the artist's. The inquest file itself has not been read: it is held at the Illinois Regional Archives Depository and is not online."},
    {i:"../maps/lincoln-1905-sanborn.jpg", after:8, pos:"full", w:1800, h:1238,
     cap:"The 1905 Sanborn sheet for the block of North Lincoln Avenue between Sunnyside and Montrose. Fifteen years before she died there, this stretch was still largely open land. Source: Sanborn Map Co., 1905, Chicago Vol. 17 sheet 96, University of Illinois Map Library."},
    {i:"lincoln-avenue.jpg", after:8, pos:"full", w:1400, h:933,
     cap:"A drawing, not a photograph. Her death certificate gives her trade as hairdresser and the family's address as 4454 North Lincoln Avenue. No photograph of that street or that shop is held here, and the shopfront shown is not identified as one she worked in."}
  ],
  5: [
    {i:"cradle.jpg", after:0, pos:"side", w:1024, h:1536,
     cap:"A drawing, not a photograph. Arthur was baptised on New Year's Day 1915 and died on the fifth, aged ten weeks. Nothing is known of the room he died in."},
    {i:"two-stones.jpg", after:1, pos:"full", w:1400, h:933,
     cap:"A drawing, not a photograph. Arthur was buried at Union Ridge on 8 January 1915 and his mother in the same ground on 21 September 1920. Whether either grave was ever marked is not recorded here, so the two stones are the artist's."}
  ],
  7: [
    {i:"three-sisters.jpg", after:0, pos:"full", w:1400, h:933,
     cap:"A drawing, not a photograph. Pauline, Charlotte and Dolores were four, two and one when their mother died. No photograph of them at those ages is held here, and no face is invented."}
  ],
  14: [
    {i:"five-plates.jpg", after:1, pos:"full", w:1400, h:933,
     cap:"A drawing, not a photograph. Of the household it stands for, only the people are documented \u2014 the room, the table and everything on it are invented."}
  ]
};
function jfigFor(ch, n) {
  const list = (JFIG[ch] || []).filter(x => x.after === n);
  if (!list.length) return "";
  return list.map(x => {
    const inner = x.i
      ? `<img src="${JDIR}${x.i}" alt="${esc(x.cap || "")}" width="${x.w}" height="${x.h}" loading="lazy">`
      : `<div class="jslot" data-svg="${JDIR}${x.f}"></div>`;
    const slug = x.f ? (typeof JASSET !== "undefined" ? JASSET[x.f] || "" : "") : "";
    return `<figure class="jfig ${x.pos}"${slug ? ` data-asset="${slug}"` : ""}>${inner}${
      x.cap ? `<figcaption>${esc(x.cap)}</figcaption>` : ""}</figure>`;
  }).join("");
}
/* Inline the SVGs after render so they inherit the page's CSS custom properties.
   An external <img> cannot see --journey-*, so the graphics would stay at their baked colours. */
function inlineJourneySVGs(root) {
  (root || document).querySelectorAll(".jslot[data-svg]").forEach(slot => {
    const url = slot.getAttribute("data-svg");
    slot.removeAttribute("data-svg");
    fetch(url).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(txt => {
      const svg = new DOMParser().parseFromString(txt, "image/svg+xml").documentElement;
      if (!svg || svg.nodeName.toLowerCase() !== "svg" || svg.querySelector("parsererror")) throw 0;
      /* Namespace every id, so two inlined graphics on one page cannot collide
         on generic ids and steal each other's clip paths, gradients or masks. */
      const tag = "j" + Math.random().toString(36).slice(2, 8) + "-";
      const ids = [];
      svg.querySelectorAll("[id]").forEach(el => { ids.push(el.id); el.id = tag + el.id; });
      if (ids.length) {
        const REF = ["href", "xlink:href", "fill", "stroke", "clip-path", "mask", "filter",
                     "marker-start", "marker-mid", "marker-end", "style"];
        const re = new RegExp("#(" + ids.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b", "g");
        svg.querySelectorAll("*").forEach(el => REF.forEach(a => {
          const v = el.getAttribute(a);
          if (v && v.indexOf("#") !== -1) el.setAttribute(a, v.replace(re, (_, id) => "#" + tag + id));
        }));
        svg.querySelectorAll("style").forEach(st => { st.textContent = st.textContent.replace(re, (_, id) => "#" + tag + id); });
      }
      svg.removeAttribute("width");
      svg.removeAttribute("height");
      svg.setAttribute("role", "img");
      slot.replaceChildren(svg);
    }).catch(() => {
      /* fallback: the graphic still shows, at its baked colours rather than the site's */
      const img = document.createElement("img");
      img.src = url; img.alt = ""; img.loading = "lazy";
      slot.replaceChildren(img);
    });
  });
}

/* ---------------- journey palette ---------------- */
/* "site" (default) leaves the figures on .journey-theme's mapping to the site's own
   tokens. A uniform preset recolours every figure; a mixed recipe gives each figure
   its own preset. The raster Ellis Island illustration cannot be recoloured either way. */
function palRead() { try { return localStorage.getItem("jpal") || "site"; } catch (e) { return "site"; } }
function palSave(v) { try { localStorage.setItem("jpal", v); } catch (e) {} }
function applyPalette(root, choice) {
  if (typeof JPAL === "undefined") return;
  const mix = (typeof JMIX !== "undefined") && JMIX.filter(m => m.id === choice)[0];
  (root || document).querySelectorAll("figure.jfig").forEach(fig => {
    const asset = fig.getAttribute("data-asset") || "";
    let slug = null;
    if (mix) slug = mix.assets[asset] || null;
    else if (choice !== "site" && JPAL[choice]) slug = choice;
    const colors = slug && JPAL[slug] && JPAL[slug].colors;
    /* clear any previous choice before applying the next */
    for (let i = fig.style.length - 1; i >= 0; i--) {
      const prop = fig.style[i];
      if (prop.indexOf("--journey-") === 0) fig.style.removeProperty(prop);
    }
    if (colors) Object.keys(colors).forEach(k => fig.style.setProperty("--" + k, colors[k]));
  });
}
function palPicker() {
  if (typeof JPAL === "undefined") return "";
  const cur = S.pal;
  const uni = Object.keys(JPAL).sort().map(k =>
    `<option value="${k}"${cur === k ? " selected" : ""}>${esc(JPAL[k].name)}</option>`).join("");
  const mix = (typeof JMIX !== "undefined" ? JMIX : []).map(m =>
    `<option value="${m.id}"${cur === m.id ? " selected" : ""}>${esc(m.id + " \u2014 " + m.name)}</option>`).join("");
  return `<div class="palpick"><label for="palsel">Colour of the drawings</label>
    <select id="palsel"><option value="site"${cur === "site" ? " selected" : ""}>Match the site</option>
    <optgroup label="One palette throughout">${uni}</optgroup>
    <optgroup label="Mixed">${mix}</optgroup></select>
    <span class="pnote">Only the drawn graphics change. The photographs and documents are untouched.</span></div>`;
}

function pageBook() {
  if (S.chapter === null) {
    return `<div class="phead"><div class="tx"><h1>Storybook</h1>
      <p class="lede">Twelve chapters drawn from the records. The illustrations are original artwork, not photographs or documents.</p></div>
      <div class="banner"><img src="img/hero-banner.svg" alt="" width="1200" height="260"></div></div>
      <hr class="rule"><div class="sgrid">${STORIES.map((s, i) => storyCard(s, i)).join("")}</div>`;
  }
  const i = S.chapter, s = STORIES[i], plate = plateFor(i);
  const toc = `<nav class="toc" aria-label="Chapters"><p class="kicker">Chapters</p><ol>${
    STORIES.map((x, j) => `<li><button data-story="${j}" aria-current="${j === i}">${esc(x.t)}</button></li>`).join("")}</ol></nav>`;
  const hasFigs = (JFIG[i] || []).length > 0;
  let body = `<article class="chapter journey-theme">${hasFigs ? palPicker() : ""}<p class="kicker">Chapter ${String(i + 1).padStart(2, "0")}</p>
    <h2>${esc(s.t)}</h2>
    ${plate ? `<img class="plate" src="${plate}" alt="Illustration for ${esc(s.t)}" width="1600" height="900">` : ""}
    ${s.b.map((para, n) => `<p${n === 0 ? ' class="first"' : ""}>${esc(para)}</p>` + jfigFor(i, n)).join("")}`;
  if (s.ctx && s.ctx.length) body += `<img class="orn" src="img/ornament-rule.svg" alt="">
    <div class="blk"><h4>What was ordinary then</h4>${s.ctx.map(c => `<p>${esc(c)}</p>`).join("")}</div>`;
  if (s.inf && s.inf.length) body += `<div class="blk inf"><h4>What I think, and cannot prove</h4>${
    s.inf.map(c => `<p>${esc(c)}</p>`).join("")}</div>`;
  if (s.k && P[s.k]) { const p = P[s.k];
    body += `<h3>Who this is about</h3><div class="related"><button data-id="${s.k}">${esc(p.n)}</button>${
      [p.f, p.m].filter(x => x && P[x]).map(x => `<button data-id="${x}">${esc(nameOf(x))}</button>`).join("")}${
      (KIDS[s.k] || []).slice(0, 6).map(x => `<button data-id="${x}">${esc(nameOf(x))}</button>`).join("")}</div>`;
    if (p.src && p.src.length) body += `<h3>Sources</h3><ul class="srcs" style="font-family:var(--sans);font-size:12.5px;
      color:var(--muted);list-style:none;padding:0">${p.src.map(x => `<li>&mdash; ${esc(x)}</li>`).join("")}</ul>`; }
  body += `<div class="chnav">
    <button data-story="${i - 1}"${i === 0 ? " disabled" : ""}>${i === 0 ? "" : "&larr; " + esc(STORIES[i - 1].t)}</button>
    <button data-story="${i + 1}"${i === STORIES.length - 1 ? " disabled" : ""}>${
      i === STORIES.length - 1 ? "" : esc(STORIES[i + 1].t) + " &rarr;"}</button></div></article>`;
  return `<div class="phead"><div class="tx"><p class="kicker">Storybook</p></div></div><div class="reader">${toc}${body}</div>`;
}

const ALBUM = (typeof PHOTOS !== "undefined") ? PHOTOS : [];
function photosOf(id) { return ALBUM.filter(ph => (ph.subjects || []).indexOf(id) !== -1); }

function pagePhotos() {
  if (!ALBUM.length) return `<div class="phead"><div class="tx"><h1>Photographs</h1>
    <p class="lede">Nothing here yet.</p></div></div>`;
  const named = ALBUM.reduce((n, ph) => n + (ph.subjects || []).length, 0);
  const faces = ALBUM.reduce((n, ph) => n + (ph.subjects || []).length + (ph.unnamed || 0), 0);
  return `<div class="phead"><div class="tx"><h1>Photographs</h1>
    <p class="lede">${ALBUM.length} photograph${ALBUM.length === 1 ? "" : "s"} &middot;
      ${faces} faces, ${named} of them named.</p></div>
    <div class="banner"><img src="img/hero-banner.svg" alt="" width="1200" height="260"></div></div>
    <hr class="rule">
    ${ALBUM.map(ph => `<section style="margin:30px 0 0">
      <h2 style="margin-top:0">${esc(ph.title)}</h2>
      <img src="${esc(ph.file)}" alt="${esc(ph.caption)}" loading="lazy"
        style="width:100%;max-width:520px;height:auto;display:block;border:1px solid var(--rule);background:#fff">
      <p style="margin:12px 0 0;max-width:640px">${esc(ph.caption)}</p>
      ${ph.detail ? `<p style="margin:8px 0 0;max-width:640px;font-size:15px;color:var(--muted)">${esc(ph.detail)}</p>` : ""}
      <table style="max-width:660px;margin-top:12px;font-size:13.5px;border-collapse:collapse">
        ${ph.date ? `<tr><td style="padding:6px 12px 6px 0;color:var(--muted);white-space:nowrap;vertical-align:top">Date</td>
          <td style="padding:6px 0">${esc(ph.date)}${ph.datenote ? ` &mdash; <span style="color:var(--muted)">${esc(ph.datenote)}</span>` : ""}</td></tr>` : ""}
        <tr><td style="padding:6px 12px 6px 0;color:var(--muted);white-space:nowrap;vertical-align:top">Who</td>
          <td style="padding:6px 0">${(ph.subjects || []).length
            ? (ph.subjects || []).map(k => `<button class="pbtn" data-id="${k}" style="display:inline-block;width:auto;margin:0 6px 6px 0;padding:4px 10px;font-size:13.5px">${esc(nameOf(k))}</button>`).join("")
            : `<span style="color:var(--amber)">${ph.unnamed || "?"} people, none yet named individually</span>`}</td></tr>
        ${ph.order ? `<tr><td style="padding:6px 12px 6px 0;color:var(--muted);white-space:nowrap;vertical-align:top">Order</td>
          <td style="padding:6px 0">${esc(ph.order)}</td></tr>` : ""}
        <tr><td style="padding:6px 12px 6px 0;color:var(--muted);white-space:nowrap;vertical-align:top">Identification</td>
          <td style="padding:6px 0;color:var(--amber)">${esc(ph.idstatus || "Not established")}</td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:var(--muted);white-space:nowrap;vertical-align:top">Source</td>
          <td style="padding:6px 0">${esc(ph.src || "")}</td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:var(--muted);white-space:nowrap;vertical-align:top">Rights</td>
          <td style="padding:6px 0">${esc(ph.rights || "")}</td></tr>
      </table></section>`).join("")}`;
}

const PLACES_DOC = [
  ["place-westport-mayo.svg", "Westport, County Mayo", "ire",
   "Where Patrick Joseph Gibbons Sr. was born on 16 January 1891. His Irish civil birth registration was located in the Westport district."],
  ["place-derreen-clare.svg", "Derreen, County Clare", "ire",
   "Named outright on Nancy Burke Hurley\u2019s 1965 Cook County death certificate as her birthplace, 26 January 1900. Her brother Nicholas was born in Clare in 1906."],
  ["place-boitzenburg-germany.svg", "Bochum, Germany", "ger",
   "Charlotte Trowser\u2019s birthplace, found on 26 December 2026. The facing page of her 1911 Ellis Island manifest gives her place of birth as Germany / Bochum \u2014 a coal and steel city in the Ruhr. The drawing is a generic German town, not Bochum."],
  ["place-boitzenburg-germany.svg", "Berlin", "ger",
   "Not where she was born, but where she was living when she left. The same manifest gives Berlin as her last permanent residence \u2014 so she had already left home before she left the country."],
  ["place-boitzenburg-germany.svg", "Boitzenburg, Brandenburg", "ger",
   "NO LONGER UNPROVEN. This archive carried Boitzenburg as Wilhelmina Koch\u2019s birthplace and an earlier note here dismissed it. On 26 December 2026 the parish was confirmed as a real, indexed one \u2014 Boitzenburg in Templin, Brandenburg, whose registers appear in the Brandenburg church book duplicates. Her own baptism has not yet been found, and there is a second Boitzenburg in Mecklenburg to be careful of."],
  ["place-chicago-1920.svg", "Kentucky", "ire",
   "William Burke was born there on 26 November 1858 to two Irish-born parents \u2014 given on the 1910 census and on his own death certificate. The town is unknown: asked which, his son answered \u201cDon\u2019t know.\u201d The drawing is of Chicago, not Kentucky."],
  ["place-chicago-1920.svg", "Chicago", "",
   "Where almost all of this family lived, worked, married and is buried \u2014 the South Side above all. Five addresses are now documented: 1137 W. 47th Street, 5252 S. Kenneth Avenue, 4454 N. Lincoln Avenue, 3114 W. 40th Street and 2520 W. 38th Street."]
];
const PLACES_UNDOC = [
  ["place-ballysteen-limerick.svg", "Ballysteen, County Limerick",
   "Ellen Ryan\u2019s 1918 death certificate says only \u201cIreland\u201d and gives no county. Limerick is the designer\u2019s invention and nothing supports it."]
];
function pagePlaces() {
  const CART = "img/library/webp/muted/cartography/";
  return `<div class="phead"><div class="tx"><h1>Places</h1>
    <p class="lede">Seven places the records name, and one they do not.</p></div>
    <div class="banner"><img src="img/hero-banner.svg" alt="" width="1200" height="260"></div></div>
    <hr class="rule">

    <h2>One journey, plotted</h2>
    <figure class="journey">
      <img class="route" src="img/trowser-route.svg"
        alt="Map plotting Charlotte Trowser's journey from Bochum to Berlin, Le Havre, Ellis Island and Chicago"
        loading="lazy">
      <figcaption>
        <img class="compass" src="${CART}compass-rose.webp" alt="" width="349" height="367" loading="lazy">
        <span><b>Charlotte Trowser, 1895 to 1911.</b> Every place and date on this map comes from the
        S.S. <i>Chicago</i> passenger manifest of 9 October 1911. Positions are plotted on a Mercator
        projection from real coordinates; no coastline is drawn. She made the last three legs alone,
        in ten calendar days — aged fifteen by the manifest, sixteen by her own birth date.</span>
      </figcaption>
    </figure>

    <h2>Where Nancy and Michael lived</h2>
    <figure class="journey">
      <img class="route" src="img/maps/chicago-to-lagrange.svg"
        alt="Regional map of three family places: Brighton Park in Chicago, Bolingbrook, and La Grange" loading="lazy">
      <figcaption><span><b>Three places.</b> 3114 West 40th Street in Brighton Park was Michael&rsquo;s
      childhood address, by family recollection and research; the marker is an address-grid approximation,
      not a surveyed property. 614 South Madison Avenue in La Grange is confirmed by the family. In
      Bolingbrook the house number 404 is remembered but the street and the dates are not known, and no
      house pin is invented for it. The dashed arrows show sequence, not a route.</span></figcaption>
    </figure>
    <figure class="journey">
      <img class="route" src="img/maps/brighton-park-schools.svg"
        alt="Schematic street grid of Brighton Park showing 3114 West 40th Street, Thomas Kelly High School and period bus corridors" loading="lazy">
      <figcaption><span><b>Brighton Park, about 1965 to 1969.</b> Thomas Kelly High School at 4136 South
      California Avenue is a candidate from family recollection, not a documented fact. Nancy&rsquo;s
      childhood address and her actual journey to school are both unknown; the coloured corridors are real
      bus and trolleybus services of the period, not a claim about any route she took. The drawing dates the school years
      from her 1951 birth; a yearbook search since suggests she graduated in 1968, which would shift them
      about a year earlier. The grid is a simplified diagram, not a street survey.</span></figcaption>
    </figure>

    <h2>614 South Madison Avenue, La Grange</h2>
    <p class="lede" style="margin-bottom:16px">The house is recorded by the Cook County Assessor as built in
    <b>1937</b>. Directly behind it, 615 South Ashland was built in 1938 &mdash; the two parcels sit back to back,
    their centres about 123 feet apart east to west and four feet apart north to south. Both are two-storey
    masonry boxes on 6,150 square-foot lots, with hip roofs, fireplaces and an attached single-car garage, and
    the two are mirrored: 614 has its garage right and chimney left, 615 the reverse.</p>
    <figure class="journey">
      <img class="route" src="img/lagrange/back-to-back-georgians.jpg"
        alt="614 South Madison and 615 South Ashland compared, with interior photographs of 615 from a 2014 listing" loading="lazy">
      <figcaption><span>Because 615 Ashland was photographed inside for a 2014 sale, its rooms give the nearest
      available idea of how 614 Madison may be laid out &mdash; the stair rises immediately off the entry. It is a
      close architectural relative and nothing more: neither the original plan nor the builder has been identified,
      and it cannot be shown to be the same kit or design. The recorded area of 615 rose from 1,890 square feet to
      2,269 in 2008, which fits the large rear addition visible in the listing. Photographs of 615 Ashland &copy;
      2014 Positive Image, MRED listing 08581149; photograph of 614 Madison supplied by the family.</span></figcaption>
    </figure>
    <figure class="journey">
      <img class="route" src="img/lagrange/614-madison-working-plan.jpg"
        alt="A reconstructed two-floor plan of 614 South Madison Avenue, with family-recalled features marked" loading="lazy">
      <figcaption><span><b>A working reconstruction, not a plan.</b> No original drawing for the house has been found.
      This one is drawn from the family&rsquo;s own recollection and the exterior photograph: the stair in the kitchen
      with the basement stair beneath it, the fireplace on the south wall, the half bath behind the attached garage,
      and the garage&rsquo;s rear doorway into the kitchen later closed off to make a pantry. Room dimensions are
      unknown and the upstairs arrangement is inferred from a period reference, not observed. The county records the
      house as 1,379 square feet, three bedrooms and one and a half baths.</span></figcaption>
    </figure>
    <figure class="journey">
      <img class="route" src="img/lagrange/georgian-candidates.jpg"
        alt="Four other prewar Georgian houses in La Grange offered as architectural comparisons" loading="lazy">
      <figcaption><span>Four more prewar Georgians nearby, drawn from 277 La Grange buildings the assessor dates
      between 1934 and 1942 and sorted for similarity to 614 Madison. They are visible relatives, not confirmed
      copies. Sources: Cook County Assessor 2026 records; listing and street images via Zillow, Redfin and
      Realtor.com.</span></figcaption>
    </figure>

    <h2>Two published houses, and a test that just got weaker</h2>
    <p class="lede" style="margin-bottom:16px">Neither of these is 614 Madison. Both are trade-magazine pages for
    houses of its kind, its region and close to its date, and together they do something more useful than a
    resemblance &mdash; they undercut a test this archive had been treating as decisive.</p>

    <figure class="journey">
      <div class="pagepair">
        <a href="img/lagrange/mcadoo-1939-page.jpg" target="_blank" rel="noopener"><img
          src="img/lagrange/mcadoo-1939-page.jpg" loading="lazy"
          alt="A 1939 magazine page showing the C. E. McAdoo house in La Grange Park, with exterior and living-room photographs, floor plans and a construction outline"></a>
        <a href="img/lagrange/joern-1945-page.jpg" target="_blank" rel="noopener"><img
          src="img/lagrange/joern-1945-page.jpg" loading="lazy"
          alt="A 1945 magazine page showing a six-room house with attached garage built by William Joern and Sons of Chicago, with floor plans"></a>
      </div>
      <figcaption><span><b>Left:</b> house for C. E. McAdoo, La Grange Park, Illinois; William F. Kramer,
      architect. Published October 1939, p.&nbsp;257. Cubage 41,500; cost $14,912. The editors admired the
      plan&rsquo;s efficiency &mdash; a kitchen reachable from both the front and the service door, a stair hall
      with lavatory and closet, outdoor space part screened and part open. <b>Right:</b> &ldquo;Six Rooms and
      Garage&rdquo;, built by William Joern &amp; Sons of Chicago, <i>American Builder</i>, April 1945,
      p.&nbsp;114. Forty by thirty-three feet, three bedrooms, basement recreation room, first-floor lavatory.
      Both pages are reproduced here at full scan resolution; click either to enlarge.</span></figcaption>
    </figure>

    <h3 class="spechead">Construction outline, McAdoo house, 1939</h3>
    <p class="specnote">Transcribed field by field from the page above.</p>
    <dl class="specgrid"><div class="specrow"><dt>Foundations</dt><dd>Walls, 12 in. poured concrete. Cellar floor, 4 in. concrete. Game room, asphalt tile. Waterproofing, 1/8 in. cement plaster.</dd></div><div class="specrow"><dt>Structure</dt><dd>Exterior wall, 8 in. Waylite block (Chicago Waylite Co.), brick veneer, felt paper, furring strip, lath and plaster (U.S. Gypsum Co.). Interior partitions, Pyrobar block and plaster (U.S. Gypsum Co.). <b>Floor construction, poured concrete on Junior I-beams, reinforced with No. 6 wire mesh.</b></dd></div><div class="specrow"><dt>Roof</dt><dd>Rafters covered with tile (Ludowici-Celadon Corp.). Deck covered with built-up asphalt roofing.</dd></div><div class="specrow"><dt>Chimney</dt><dd>Glazed tile. Damper, Colonial Damper Co.</dd></div><div class="specrow"><dt>Sheet metal</dt><dd>Flashing, gutters and leaders, 16 oz. copper. Ducts, galvanised iron.</dd></div><div class="specrow"><dt>Insulation</dt><dd>Outside walls and attic floor, rock wool. Weatherstripping, metal.</dd></div><div class="specrow"><dt>Windows</dt><dd>Sash, double hung and storm. Glass, double strength, quality A (Libbey-Owens-Ford Glass Co.). Screens, bronze mesh.</dd></div><div class="specrow"><dt>Stair</dt><dd>Treads, oak. Risers and stringers, birch.</dd></div><div class="specrow"><dt>Floor coverings</dt><dd>Main rooms, carpet. Kitchen, linoleum. Bathrooms, tile (Olean Tile Co.).</dd></div><div class="specrow"><dt>Woodwork</dt><dd>Doors, Colonial type. Garage doors, overhead (McKee Overhead Door Co.).</dd></div><div class="specrow"><dt>Hardware</dt><dd>Brass.</dd></div><div class="specrow"><dt>Painting</dt><dd>All paints by Pratt &amp; Lambert.</dd></div><div class="specrow"><dt>Electrical</dt><dd>Wiring system, 12-wire Red Seal (Neptune Meter Co.).</dd></div><div class="specrow"><dt>Kitchen</dt><dd>Sink, Standard Sanitary Mfg. Co. Cabinets, built-in.</dd></div><div class="specrow"><dt>Bathrooms</dt><dd>All fixtures by Standard Sanitary Mfg. Co. Cabinets, Morton Mfg. Co.</dd></div><div class="specrow"><dt>Plumbing</dt><dd>Soil pipes, cast iron. Hot and cold water pipes, galvanised iron.</dd></div><div class="specrow"><dt>Heating</dt><dd>Mueller 4-burner gas-fired system, filtered, humidified in winter only (L. J. Mueller Furnace Co.). Kitchen fan, Pryne &amp; Co.</dd></div></dl>

    <p>That bolded line is the problem. The archive asks Nancy whether the underside of the first floor at
    614&nbsp;Madison was poured concrete on steel beams or ordinary wooden joists, on the reasoning that concrete
    on steel would point towards William Joern &amp; Sons, who used it in a 1935 demonstration house in La Grange.
    But the McAdoo house is in La Grange Park, four years later, by a different architect and with no connection
    to Joern at all &mdash; and its floors are poured concrete on Junior I-beams, reinforced with wire mesh.</p>

    <p>Two houses are not a survey, and both are better-quality brick houses of a kind that was published
    precisely because it was not typical. But one independent example is enough to show that the system was not a
    maker&rsquo;s signature in this area in these years. If Nancy remembers a concrete basement ceiling, it no
    longer points at Joern; it only fails to rule them out. The honest version of the question is now the weaker
    one, and the question page has been changed to say so.</p>

    <h2>Who was living there in 1950</h2>
    <p class="lede" style="margin-bottom:16px">The lots are now identified exactly, and the 1950 census names
    the households at both addresses. Neither of them is this family &mdash; which dates the family&rsquo;s own
    arrival more tightly than anything else found so far.</p>

    <figure class="journey">
      <img class="route" src="img/lagrange/country-club-lots-1950.jpg" loading="lazy"
        alt="A diagram of the two adjoining lots in Country Club Addition Block 7, with the 1950 census households named for each address">
      <figcaption><span>614 South Madison is <b>Lot 4</b>, PIN 18-09-114-016-0000, county year built 1937.
      615 South Ashland is <b>Lot 21</b>, PIN 18-09-114-004-0000, 1938. Both sit in Country Club Addition to
      La&nbsp;Grange, Block&nbsp;7, each parcel 6,150 square feet. In the 1950 federal census, enumeration
      district 16-421, Madison Avenue was the home of <b>Curtis and Marion Plass</b> &mdash; he a salesman for a
      steel and wire company, listed in the 1949 village directory as an electrical engineer &mdash; and Ashland
      Avenue of <b>Duke A. and Bertha Lord</b>, he a plant superintendent for the telephone company. The
      enumerator called at Ashland, found nobody home, and came back; the household is recorded on a later
      sheet. These are documented occupants, not established owners. Sources: Cook County Clerk cadastral data
      and 2025 tax map 1809D; 1950 federal census sheets 12, 13 and 74; 1949 La Grange and La Grange Park
      village directory.</span></figcaption>
    </figure>

    <p><b>What that fixes.</b> The family&rsquo;s connection to 614 Madison is confirmed by memory, and the
    county dates the house to 1937. The census now shows another family living in it in April 1950. So the
    house stood for at least thirteen years before this family had anything to do with it, and their own arrival
    has to fall after April 1950. That is the first hard boundary on the date, and it came from a record about
    strangers.</p>

    <h2>Who built it, and why the question keeps receding</h2>
    <figure class="journey">
      <img class="route" src="img/lagrange/1937-builder-evidence.jpg" loading="lazy"
        alt="A 1937 Georgian house by W. C. Tackett compared with 614 Madison and 615 Ashland, with two Schimek and Lindop variant houses below">
      <figcaption><span>Two more candidates, and neither matches. W.&nbsp;C.&nbsp;Tackett, Inc. was building
      Georgians in La&nbsp;Grange Park in February 1937 with the same two-storey mass, hipped roof and attached
      single garage &mdash; but a centred entry, a central chimney and the garage set back, where Madison has
      none of those. In November 1937 the La&nbsp;Grange architect Alfred F. Schimek was drawing more than
      thirty designs for John C. Lindop in Broadview, and the account describes the method plainly: reverse the
      plan, change the facing material, and one design yields many houses. Sources: <i>American Builder</i>,
      February 1937, pp.&nbsp;54&ndash;55 and November 1937, pp.&nbsp;42&ndash;44, via usmodernist.org.</span></figcaption>
    </figure>

    <p>That last point is the useful one, and it cuts against the whole line of enquiry. If local builders
    routinely reversed plans and swapped finishes, then resemblance between two houses is weak evidence of a
    shared builder, and the absence of an exact published match means very little either. The Joern lead, the
    Tackett lead and the basement-ceiling test are all the same kind of reasoning, and this is the period
    describing why it does not hold. Naming the builder of 614&nbsp;Madison would need a permit, a plat or a
    deed &mdash; a record in an office, not online. Short of that, the honest answer is that it is not known,
    and the archive will go on saying so.</p>

    <h2>A block built all at once</h2>
    <figure class="journey">
      <img class="route" src="img/lagrange/construction-cluster-1937.jpg" loading="lazy"
        alt="A plot of every parcel in Country Club Addition coloured by build decade, beside a list of the houses on Ashland and Madison with their recorded years">
      <figcaption><span>Of the seventeen houses the county dates to 1937 or 1938 in the whole of Country Club
      Addition, <b>seven stand on this one block</b>. 601, 611, 615 and 629 Ashland; 614, 618 and 620 Madison.
      Their neighbours are 1927, 1940, 1942, and then a long gap to the 1950s. Thirteen of the seventeen,
      614&nbsp;Madison among them, are classified by the assessor as <b>stock plan</b> rather than architect-designed.
      Source: Cook County Assessor open data, 2026 characteristics and parcel centroids, subdivision 1809D_A;
      361 residential records examined. A centroid plot, not surveyed lot lines.</span></figcaption>
    </figure>

    <p>So the house was not built alone. Someone put up most of a block inside two years, in a village where
    building otherwise came in ones and twos, and the county calls the result a stock plan. That is the shape
    of a speculative builder working from a catalogue &mdash; which is what every lead so far has pointed at
    without ever naming the man.</p>

    <figure class="journey">
      <img class="route" src="img/lagrange/sears-barrington-620.jpg" loading="lazy"
        alt="The 1927 Sears catalogue page for the Barrington beside a 2016 photograph of 620 South Ashland Avenue">
      <figcaption><span>Across Ashland at number 620 stands a house the La&nbsp;Grange Area Historical Society
      identifies as a <b>Sears Barrington</b>, catalogue number C3241, $2,261 already cut and fitted, built with
      the plan reversed &mdash; entry right and chimney left, where the catalogue has them the other way about.
      The society dates it 1928; the assessor says 1929. <b>It is not the design of 614 Madison</b>, and the
      society&rsquo;s guide does not list either subject house. What it does prove is that mail-order houses
      reached this block, so the possibility cannot be dismissed for want of a local precedent. Sources: Sears
      Modern Homes, 1927, p.&nbsp;88 via usmodernist.org; La Grange Area Historical Society, <i>Catalog Homes
      Delivered in LaGrange</i>, p.&nbsp;11; listing photograph MLS 09359735, 2016.</span></figcaption>
    </figure>

    <h2>April 1940: Walter McDowell, seventy dollars a month</h2>
    <figure class="journey">
      <img class="route" src="img/lagrange/neighbourhood-1940.jpg" loading="lazy"
        alt="The seven households of the 1937 to 1938 houses as recorded in the April 1940 census, with occupations and reported rent or home value, beside a 1938 aerial detail">
      <figcaption><span>The 1940 census reached all seven of the new houses. <b>614 South Madison was rented,
      at $70 a month, by Walter McDowell, a retail department-store manager.</b> Next door at 618 Harold Long,
      an agency manager for a savings concern, paid exactly the same. Four of the seven were rented and three
      owner-occupied; 615 Ashland was the home of Daniel J. Bradely, chief clerk for a steam railroad, who
      reported its value as $11,500. Identical rent is a clue about a landlord, not proof of one. Sources: 1940
      federal census, Cook County, La&nbsp;Grange, ED 16-229, sheets 2B and 3A; 1938 aerial via the Field
      Museum.</span></figcaption>
    </figure>

    <p><b>The house now has a tenancy, and the family is not in it.</b> Built 1937. Rented to the McDowells in
    1940. The Plass family living there in 1950. The family&rsquo;s own time at 614&nbsp;Madison begins
    somewhere after that &mdash; thirteen years and at least two households after the first brick. For a place
    remembered as the family&rsquo;s house, that is a long prologue belonging to other people, all of them now
    named.</p>

    <p><b>One correction.</b> This archive has described 614&nbsp;Madison and 615&nbsp;Ashland as a mirrored
    back-to-back pair. They do face away from each other across the lot line, and the garages and chimneys are
    reversed. But the assessor records 614 at 1,379 square feet with three bedrooms and one and a half baths,
    and 615 at <b>2,269</b> square feet with four bedrooms and two full baths. They are neighbours of the same
    moment and manner, not twins, and 615 is half again the size.</p>

    <h2>Photographed from the air, 9 April 1970</h2>
    <p class="lede" style="margin-bottom:16px">Four frames from one flight. These are real photographs of
    the places, not of the family: the date of the flight says nothing about when anybody lived at these
    addresses, and no individual house or roof is identified. Chicago Metropolitan Agency for Planning,
    Historical Imagery Explorer; sheets credited to the Northeastern Illinois Planning Commission and
    Chicago Aerial Survey. Not orthorectified, not survey-grade.</p>
    ${[["01-brighton-park-1970.jpg","Brighton Park, with the approximate block of 3114 West 40th Street and Kelly High School"],
       ["04-la-grange-1970.jpg","La Grange, with the approximate block of 614 South Madison Avenue"],
       ["02-bolingbrook-1970.jpg","Bolingbrook, farmland giving way to new subdivisions"],
       ["03-same-day-city-and-suburb.jpg","Brighton Park and Bolingbrook, photographed the same day at the same scale"]]
      .map(([f,alt]) => `<figure class="journey"><img class="route" src="img/aerials/${f}"
        alt="${esc(alt)}" loading="lazy"></figure>`).join("")}

    <h2>Named in the records</h2>
    <div class="pgrid">${PLACES_DOC.map(([f, t, flag, d]) => `<div class="pcard">
      <img src="img/places/${f}" alt="Illustration of ${esc(t)}" loading="lazy" width="800" height="500">
      <h3>${esc(t)}${flag ? ` <span class="flag ${flag}" aria-hidden="true"></span>` : ""}</h3>
      <p>${esc(d)}</p></div>`).join("")}</div>

    <h2>Not established</h2>
    <div class="warn"><b>This drawing is illustrative only.</b> No record in this archive places the
    family there. It was made as a mood piece for the design and is kept on that footing &mdash; not as a finding.
    Boitzenburg previously sat here too and has been moved above, because the place turned out to be real
    for a different ancestor than the one it was drawn for.</div>
    <div class="pgrid">${PLACES_UNDOC.map(([f, t, why]) => `<div class="pcard">
      <img src="img/places/${f}" alt="Illustration captioned ${esc(t)}; not an identified family place"
        loading="lazy" width="800" height="500" style="opacity:.55">
      <h3>${esc(t)}</h3><p>${esc(why)}</p></div>`).join("")}</div>`;
}

/* ---------------- Exhibition ---------------- */
const XDIR = "img/exhibit/";
function xpalRead(){ try { return localStorage.getItem("xpal") || "jewel"; } catch(e){ return "jewel"; } }
function xpalSave(v){ try { localStorage.setItem("xpal", v); } catch(e){} }
function xasset(rel){ return XDIR + S.xpal + "/" + rel; }
function xitems(c){ return c.pick(ALBUM); }

/* A display case: backing layer clipped to the opening's alpha mask, the original
   surround laid over it at its own aspect ratio. Nothing is stretched. */
/* the case follows the photograph's own shape, so nothing floats in dead space */
/* Frames are chosen by the photograph's own shape, then fixed to it: the same
   picture is always shown in the same frame, so the room does not reshuffle
   itself between visits or when the collection is switched. */
let XPOOL = null;
function xpools() {
  if (XPOOL) return XPOOL;
  XPOOL = { p: [], l: [], s: [] };
  Object.keys(XCASE).sort().forEach(k => {
    const sh = XCASE[k].shape || "l";
    if (XPOOL[sh]) XPOOL[sh].push(k);
  });
  ["p", "l", "s"].forEach(k => { if (!XPOOL[k].length) XPOOL[k] = ["landscape-vitrine"]; });
  return XPOOL;
}
function xhash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0);
}
function xcaseFor(file, fallback) {
  const k = (typeof XSHAPE !== "undefined") && XSHAPE[file];
  const sh = (k === "l" || k === "p" || k === "s") ? k : null;
  if (!sh) return fallback || "landscape-vitrine";
  const pool = xpools()[sh];
  return pool[xhash(file || "") % pool.length];
}
function xcase(caseName, inner, altText) {
  const k = XCASE[caseName]; if (!k) return inner;
  const mask = XDIR + k.mask.replace("{pal}", S.xpal);
  return `<div class="xcase" style="aspect-ratio:${k.w}/${k.h};--m:url('${mask}')">
    <div class="hold"><div class="item" style="left:${k.ax}%;top:${k.ay}%;width:${k.aw}%;height:${k.ah}%">${inner}</div></div>
    <img class="frame" src="${xasset((k.dir || "display-cases") + "/" + caseName + (k.ext || ".webp"))}" alt=""
      width="${k.w}" height="${k.h}" loading="lazy">
  </div>`;
}
function xnophoto(msg) {
  return `<div class="nophoto"><span>${esc(msg || "No image held")}</span></div>`;
}
function xpalToggle() {
  return `<div class="xpal"><span>Collection</span>
    <button data-xpal="jewel" aria-pressed="${S.xpal === "jewel"}">Jewel</button>
    <button data-xpal="muted" aria-pressed="${S.xpal === "muted"}">Heritage</button></div>`;
}

function pageExhibit() {
  /* viewer: one real item */
  if (S.xitem) {
    const ph = ALBUM.filter(p => p.file === S.xitem)[0];
    if (!ph) { S.xitem = null; return pageExhibit(); }
    const coll = XCOLL.filter(c => c.id === S.xcoll)[0] || null;
    const subj = (ph.subjects || []).filter(id => P[id]);
    const rows = [
      ["Date", ph.date && ph.date !== "unknown" ? ph.date : null],
      ["On the date", ph.datenote || null],
      ["Order in the picture", ph.order || null],
      ["Detail", ph.detail || null],
      ["Identification", ph.idstatus || null],
      ["Source", ph.src || null],
      ["Rights", ph.rights || null]
    ].filter(r => r[1]);
    const unnamed = ph.unnamed ? `<p class="xun">${ph.unnamed} ${ph.unnamed === 1 ? "person" : "people"} in this photograph ${
      ph.unnamed === 1 ? "is" : "are"} not identified.</p>` : "";
    return `<div class="phead"><div class="tx"><p class="kicker">Exhibition</p>
      <h1>${esc(ph.title)}</h1></div>${xpalToggle()}</div>
      <nav class="xcrumb"><button data-xhall="1">Exhibition</button>${
        coll ? ` <span>/</span> <button data-xcoll="${coll.id}">${esc(coll.t)}</button>` : ""}</nav>
      <div class="xviewer">
        <div class="xstage">${xcase(xcaseFor(ph.file, coll && coll.case),
          `<img src="${esc(ph.file)}" alt="${esc(ph.caption || ph.title)}" loading="lazy">`)}
          <p class="xopen"><a href="${esc(ph.file)}" target="_blank" rel="noopener">Open the photograph full size</a></p></div>
        <div class="xmeta">
          ${ph.caption ? `<p class="xcap">${esc(ph.caption)}</p>` : ""}
          ${unnamed}
          ${subj.length ? `<h3>Who is in it</h3><div class="related">${
            subj.map(id => `<button data-id="${id}">${esc(nameOf(id))}</button>`).join("")}</div>` : ""}
          ${rows.length ? `<h3>Record</h3><dl class="xdl">${
            rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
        </div>
      </div>`;
  }
  /* one collection */
  if (S.xcoll) {
    const c = XCOLL.filter(x => x.id === S.xcoll)[0];
    if (!c) { S.xcoll = null; return pageExhibit(); }
    const items = xitems(c);
    return `<div class="phead"><div class="tx"><p class="kicker">Exhibition</p>
      <h1>${esc(c.t)}</h1><p class="lede">${esc(c.blurb)}</p></div>${xpalToggle()}</div>
      <nav class="xcrumb"><button data-xhall="1">Exhibition</button></nav>
      ${items.length ? `<div class="xgrid">${items.map(ph => `<button class="xcard" data-xitem="${esc(ph.file)}">
        ${xcase(xcaseFor(ph.file, c.case), `<img src="${esc(ph.file)}" alt="" loading="lazy">`)}
        <span class="xlabel"><b>${esc(ph.title)}</b>${
          ph.date && ph.date !== "unknown" ? `<i>${esc(ph.date)}</i>` : `<i>Undated</i>`}</span></button>`).join("")}</div>`
        : `<div class="xempty">${xcase(c.case, xnophoto("Nothing held yet"))}
           <p>This room has no exhibits. Nothing in the archive belongs in it yet.</p></div>`}`;
  }
  /* the hall */
  const tiles = XCOLL.map(c => {
    const items = xitems(c), n = items.length;
    /* a room with photographs shows one of its own; the pack's emblems stand in only
       where they genuinely fit the subject, or where nothing is held */
    const useEmblem = c.emblem || n === 0;
    const media = useEmblem
      ? `<img class="sym" src="${xasset(XSYM[c.sym])}" alt="" loading="lazy">`
      : `<img class="shot" src="${esc(items[0].file)}" alt="" loading="lazy">`;
    return `<button class="xtile" data-xcoll="${c.id}">
      <span class="xm">${media}</span>
      <span class="xt"><b>${esc(c.t)}</b><i>${n === 0 ? "Nothing held" : n + (n === 1 ? " item" : " items")}</i></span></button>`;
  }).join("");
  return `<div class="phead"><div class="tx"><h1>Exhibition</h1>
    <p class="lede">Rooms made out of what the archive actually holds. Every item shown is a real
    photograph or record already in it; the cases, plinths and emblems are decoration and are not
    anybody's belongings.</p></div>${xpalToggle()}</div>
    <hr class="rule"><div class="xhall">${tiles}</div>`;
}

/* ---------------- Questions ---------------- */
/* Every question here is one the records left open, not one invented to fill a page.
   Where the archive already holds a partial answer, it is stated, so nobody is asked
   to confirm something that is really a guess of ours. */
const ASKS = [
  {h:"Her own mother and grandmother", q:[
    ["Did your mother ever talk about her own mother?",
     "Charlotte Trowser died on 16 September 1920, when Charlotte Groth was two years and five months old. She would not have remembered her."],
    ["What did she tell you about Marie?",
     "Marie Heinen married Walter Groth in September 1923. From then on the paperwork calls her the mother of all three girls \u2014 the 1930 census, the 1940 census, and Dolores\u2019s Social Security application. Only Charlotte\u2019s 1918 birth certificate holds the other name."],
    ["Did she know how her grandmother died?",
     "The certificate is headed Coroner\u2019s Certificate of Death and an inquest was held."]],
  },
  {h:"Her father\u2019s side", q:[
    ["When and where did your parents marry?",
     "Jack Burke and Charlotte Groth\u2019s marriage is not in the Illinois index, the Indiana index, or a nationwide Groth search. Illinois marriage indexes stop at 1969, so a later date would not appear either."],
    ["Did you know Dolores, and do you know why she went to Watseka?",
     "You have said you knew Pauline\u2019s children and grandchildren well. Dolores is the sister we know least about."]],
  },
  {h:"3114 West 40th Street", q:[
    ["Which flat were the Gibbons in, and which were the Skahills?",
     "You have said Gibbons upstairs, Skahills downstairs. Nothing in the records states it."],
    ["Which years was the family in that building?",
     "In the 1950 census, taken 10 April 1950, Edward and Marie Skahill are recorded at house number 3526, not 3114 \u2014 with their one-year-old son and Marie\u2019s father Patrick J. Gibbons, aged 60, born in Ireland. So the 40th Street arrangement may have begun after 1950."],
    ["Does the floor plan match what you remember?",
     "The building is a brick two-flat of about 1914 to 1925. A standard plan of that date is roughly 25 by 61 feet with about 900 square feet a flat; this building is nearer 1,400 a flat, so the usual pattern-book plan may be too small."]],
  },
  {h:"The suburbs", q:[
    ["What street was the Bolingbrook house on?",
     "The number 404 is remembered; the street is not. Bolingbrook\u2019s first model homes were on Rocklyn Court in 1961, and a later wave of subdivisions \u2014 Indian Oaks, Winston Woods, Ivanhoe, Cherrywood, Cinnamon Creek \u2014 began in 1971."],
    ["When did you move to La Grange?",
     "We can now say more about this than before. The county dates the house to 1937. In April 1940 it was rented, for $70 a month, to Walter McDowell, a department-store manager. In April 1950 it was the home of Curtis and Marion Plass. So the family\u2019s arrival has to fall after April 1950, and the house had stood for at least thirteen years and held at least two other households before they came to it. The year they moved in is still not documented, and anything you remember \u2014 a season, a school year, who the family bought or rented it from \u2014 would narrow it further."],
    ["In the Madison Avenue basement, was the underside of the first floor poured concrete on steel beams, or ordinary wooden joists?",
     "An odd question, and a weaker one than it first looked. A 1935 demonstration house in La Grange built by William Joern & Sons used concrete slab on steel beams, so a concrete basement ceiling once seemed as though it would point that way. It no longer does: a 1939 house in La Grange Park by the architect William F. Kramer, with no connection to Joern, was built the same way. The system was not one builder\u2019s signature here. Concrete would now only fail to rule Joern out. Wooden joists would still close the lead off, so the answer is worth having either way."],
    ["Do you remember the layout of the Madison Avenue house?",
     "No plan or builder has been found for it. The house directly behind, 615 South Ashland, was built a year later and is its mirror image outside; its interior was photographed for a sale in 2014, and the stair rises straight off the entry. If that matches your memory it is a good guide to the plan \u2014 and if it does not, that is worth knowing too."],
    ["Did you go to Kelly High School, and was 1968 your year?",
     "Thomas Kelly High School at 4136 South California Avenue is a family recollection, not yet confirmed. A yearbook search suggests she graduated in 1968, which would put her school years at about 1964 to 1968 \u2014 she would have been seventeen. That is a lead from a search, not a record this archive has seen."]],
  },
  {h:"Dates we have only from memory", q:[
    ["Is 2 October 1971 right for your wedding?",
     "That date is yours, and it is recorded here as a recollection rather than a fact. Illinois marriage indexes stop at 1969, so it cannot be checked online."]],
  }
];

function pageAsk() {
  const un = ALBUM.filter(ph => !(ph.subjects || []).length);
  const blocks = ASKS.map(sec => `<section class="askblk"><h2>${esc(sec.h)}</h2>${
    sec.q.map(([q, ctx]) => `<div class="askq"><p class="qq">${esc(q)}</p>
      <p class="qc">${esc(ctx)}</p></div>`).join("")}</section>`).join("");
  return `<div class="phead"><div class="tx"><h1>Questions</h1>
    <p class="lede">Things the records could not settle, and that somebody still living may know.
    Nothing here is a test: a &ldquo;no idea&rdquo; is a useful answer, and so is correcting something
    the archive has got wrong.</p></div></div>
    <hr class="rule">${blocks}
    <section class="askblk"><h2>Photographs with nobody named</h2>
    <p class="qc" style="margin-bottom:18px">${un.length} of the ${ALBUM.length} photographs have no one
    identified in them. Any name at all narrows the rest \u2014 a face, a house, a car, a church hall.</p>
    <div class="askgrid">${un.map(ph => `<button class="askph" data-xitem="${esc(ph.file)}">
      <img src="${esc(ph.file)}" alt="${esc(ph.title)}" loading="lazy">
      <span>${esc(ph.title)}</span></button>`).join("")}</div></section>`;
}

/* ---------------- render + events ---------------- */
const main = document.getElementById("main");
function render() {
  main.innerHTML = S.page === "tree" ? pageTree() : S.page === "book" ? pageBook()
    : S.page === "photos" ? pagePhotos() : S.page === "exhibit" ? pageExhibit() : S.page === "ask" ? pageAsk() : pagePlaces();
  document.querySelectorAll("nav.main button").forEach(b => {
    if (b.dataset.page === S.page) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  if (S.page === "book" && S.chapter !== null) { inlineJourneySVGs(main); applyPalette(main, S.pal); }
  if (S.page === "tree" && S.fitPending) { S.fitPending = false; fit(); }
}
function setPanel() {
  const pn = document.getElementById("panel");
  if (pn) pn.innerHTML = panelHTML(S.sel); else render();
}
function fit() {
  const sc = document.getElementById("scroller"); const svg = sc && sc.querySelector("svg.chart");
  if (!sc || !svg) return;
  const vb = svg.getAttribute("viewBox").split(" ").map(Number);
  const avail = sc.clientWidth - 36;
  S.zoom = Math.min(1.4, Math.max(0.3, avail / vb[2]));
  svg.setAttribute("width", Math.round(vb[2] * S.zoom));
  svg.setAttribute("height", Math.round(vb[3] * S.zoom));
}
function rerenderChart() {
  const sc = document.getElementById("scroller");
  if (!sc) { render(); return; }
  sc.innerHTML = RENDERERS[S.view]();
}

document.addEventListener("click", e => {
  const t = e.target;
  const nav = t.closest("nav.main button");
  if (nav) { S.page = nav.dataset.page; if (S.page === "book") S.chapter = null;
    if (S.page === "exhibit") { S.xcoll = null; S.xitem = null; } render(); window.scrollTo(0, 0); return; }
  if (t.closest("#home")) { e.preventDefault(); S.page = "tree"; render(); window.scrollTo(0, 0); return; }

  const xp = t.closest("[data-xpal]");
  if (xp) { S.xpal = xp.dataset.xpal; xpalSave(S.xpal); render(); return; }
  const xh = t.closest("[data-xhall]");
  if (xh) { S.xcoll = null; S.xitem = null; render(); window.scrollTo(0, 0); return; }
  const xc = t.closest("[data-xcoll]");
  if (xc) { S.page = "exhibit"; S.xcoll = xc.dataset.xcoll; S.xitem = null; render(); window.scrollTo(0, 0); return; }
  const xi = t.closest("[data-xitem]");
  if (xi) { S.page = "exhibit"; S.xitem = xi.dataset.xitem; render(); window.scrollTo(0, 0); return; }

  const vbtn = t.closest("[data-view]");
  if (vbtn) { S.view = vbtn.dataset.view; S.fitPending = true;
    const d = t.closest("details.more"); if (d) d.open = false; render(); return; }

  const story = t.closest("[data-story]");
  if (story && !story.hasAttribute("disabled")) { const i = +story.dataset.story;
    if (i >= 0 && i < STORIES.length) { S.page = "book"; S.chapter = i; render(); window.scrollTo(0, 0); } return; }

  const rootbtn = t.closest("[data-root]");
  if (rootbtn && !rootbtn.hasAttribute("disabled")) { S.root = rootbtn.dataset.root; S.sel = S.root;
    S.fitPending = true; render(); return; }

  const dbtn = t.closest("[data-desc]");
  if (dbtn) { S.descRoot = dbtn.dataset.desc; S.view = "descendant"; S.fitPending = true; render(); return; }

  const rbtn = t.closest("[data-rela]");
  if (rbtn) { S.relA = rbtn.dataset.rela; S.relB = S.relB || (P.colleen ? "colleen" : KEYS[0]);
    S.view = "relationship"; render(); return; }

  const node = t.closest(".node, [data-id]");
  if (node && node.dataset.id && P[node.dataset.id]) {
    S.sel = node.dataset.id;
    if (S.page !== "tree") { S.page = "tree"; S.view = "vertical"; S.fitPending = true; render(); window.scrollTo(0, 0); return; }
    if (S.view === "constellation") { rerenderChart(); setPanel(); return; }
    document.querySelectorAll(".node").forEach(n => n.classList.toggle("sel", n.dataset.id === S.sel));
    setPanel(); return;
  }

  const z = t.closest("[data-zoom]");
  if (z) { const sc = document.getElementById("scroller"), svg = sc && sc.querySelector("svg.chart");
    if (!svg) return;
    if (z.dataset.zoom === "fit") { fit(); return; }
    S.zoom = Math.min(2.2, Math.max(0.25, S.zoom + (z.dataset.zoom === "+" ? 0.18 : -0.18)));
    const vb = svg.getAttribute("viewBox").split(" ").map(Number);
    svg.setAttribute("width", Math.round(vb[2] * S.zoom));
    svg.setAttribute("height", Math.round(vb[3] * S.zoom)); return; }
});

document.addEventListener("change", e => {
  if (e.target.id === "palsel") {
    S.pal = e.target.value; palSave(S.pal); applyPalette(main, S.pal); /* no re-render: keeps scroll position */ }
  if (e.target.id === "rootsel") { S.root = e.target.value; S.sel = S.root; S.fitPending = true; render(); }
  if (e.target.id === "depthsel") { S.depth = +e.target.value; S.fitPending = true; render(); }
  if (e.target.dataset && e.target.dataset.rel) {
    if (e.target.dataset.rel === "A") S.relA = e.target.value; else S.relB = e.target.value;
    rerenderChart(); }
});

document.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const n = e.target.closest && e.target.closest(".node");
  if (n) { e.preventDefault(); n.click(); }
});

window.addEventListener("resize", () => { if (S.page === "tree") fit(); });

S.fitPending = true;
render();

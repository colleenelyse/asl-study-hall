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

/* One obvious way to look, and the rest tucked behind a button. "Pedigree"
   went: most people meet that word on a dog, not a family. */
const VIEWS = [
  {id:"vertical",     label:"Parents above, children below"},
  {id:"arboretum",    label:"The grown tree"},
  {id:"fan",          label:"Ancestors, as a fan"},
  {id:"botanical",    label:"Drawn as a tree"}
];
const MOREVIEWS = [
  {id:"descendant",   label:"Everyone descended from one person"},
  {id:"horizontal",   label:"The same chart, sideways"},
  {id:"timeline",     label:"Everyone on a timeline"},
  {id:"relationship", label:"How two people are related"},
  {id:"constellation",label:"All of them at once, as points"},
  {id:"traits",       label:"Eye colour, and who the records describe"}
];
const EYECOL = {Blue:"#3B5E9A", Brown:"#6B4A2F", Grey:"#7A7163", Gray:"#7A7163",
                Green:"#2F6B4F", Hazel:"#9A6B1F", Black:"#241F1A"};

const S = {
  page: "home",
  pal: palRead(),
  xpal: xpalRead(), xcoll: null, xitem: null,
  view: "vertical",
  arbform: "cathedral",
  /* No season chosen: the tree wears its plain foliage, as it always has. */
  arbseason: null,
  /* Nobody is chosen when the archive opens. It belongs to all of them equally,
     and whoever is reading should pick where to start rather than be placed at
     the centre of it. */
  root: null,
  sel:  null,
  /* Three generations fits the panel at a readable size; four shrinks the names to
     about five pixels. The Generations control raises it whenever more is wanted. */
  depth: 3,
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
/* An emblem for a line of work. The archive holds a fireman, a sailor, a
   patrolman and a hairdresser, and drawn icons for all of them were sitting
   unused. Matched on what the record actually says; anything unmatched keeps
   the plain register mark it had before, so a job this list has not thought
   of is never given the wrong picture. */
const OCCICON = [
  [/\bfire\b|fireman|firefighter|fire department/i, "img/icons/icon-fire-helmet.svg"],
  [/navy|sailor|seaman|gunner/i,                      "img/icons/icon-anchor.svg"],
  [/hairdress|barber/i,                               "img/icons/icon-scissors.svg"],
  [/police|patrol/i,                                  "img/finishing/icons/medal.svg"],
  [/nurse|hospital|health/i,                          "img/finishing/icons/healthcare.svg"],
  [/teacher|school/i,                                 "img/finishing/icons/teacher.svg"],
  [/postal|post office|mail/i,                        "img/finishing/icons/letter.svg"],
  [/railroad|railway|brakeman|conductor/i,            "img/finishing/icons/railroad.svg"],
  [/seamstress|apparel|sew|tailor/i,                  "img/finishing/icons/sewing.svg"],
  [/carpenter|joiner|builder/i,                       "img/finishing/icons/carpenter.svg"],
  [/farm|agricultur/i,                                "img/finishing/icons/agriculture.svg"],
  [/shop|store|retail|grocer|merchant/i,              "img/finishing/icons/shopkeeper.svg"],
  [/keeping house|housewife|housekeep/i,              "img/finishing/icons/residence-key.svg"],
  [/accountant|c\.?p\.?a\.?|bookkeep|timekeep|clerk/i, "img/finishing/icons/evidence-check.svg"],
  [/machine|factory|plant|engineer|can company|mill|operator|switchboard/i, "img/finishing/icons/factory.svg"],
  [/labou?rer/i,                                      "img/finishing/icons/factory.svg"]
];
function occIcon(occ) {
  for (const [re, src] of OCCICON) if (re.test(occ)) return src;
  return "img/icons/icon-register.svg";
}
function neighbours(id) {
  const out = [];
  /* Called with whatever the caller has; an id that is not a person has no
     neighbours rather than throwing. Reachable only if a view runs before
     anybody has been chosen, which no current path allows, but the cost of
     being wrong about that is a blank page. */
  if (!id || !P[id]) return out;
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
  if (!S.sel || !P[S.sel]) return wrapSVG("", 1040, 1010, "Family constellation",
    "Choose somebody first and this view fills in around them.");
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
    `Ancestors of ${nameOf(S.root)}. ${rec} of ${nodes.length} have a physical description on a surviving record, and ${rem} more are described only from family memory; the rest are shown dashed.`);
}

const RENDERERS = {arboretum: viewArboretum, traits: viewTraits, vertical: viewVertical, fan: viewFan, botanical: viewBotanical, descendant: viewDescendant,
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
  /* Only say there is no picture when there really is none. Michael has no portrait
     of his own but appears in twenty photographs, and the panel used to read
     "No photograph yet" directly above the first of them. */
  else if (!photosOf(id).length) h += `<div style="border:1px dashed var(--rule);padding:13px;margin:15px 0 0;
      text-align:center;font-family:var(--sans);font-size:11.5px;color:var(--muted);line-height:1.5">
      No photograph yet<br><span style="font-size:10.5px">A real picture can go here</span></div>`;

  const album = photosOf(id);
  if (album.length) { h += `<h4>Photographs</h4>
    ${p.photo ? "" : `<p style="font-family:var(--sans);font-size:11.5px;color:var(--muted);margin:0 0 4px">
      No portrait of ${esc(firstName(id))} alone; ${album.length === 1 ? "one photograph" : album.length + " photographs"} below.</p>`}`;
    album.forEach(ph => { h += `<figure style="margin:10px 0 0">
      <img src="${esc(ph.file)}" alt="${esc(ph.caption)}" style="border:1px solid var(--rule);background:#fff">
      <figcaption>${esc(ph.title)}${ph.date ? " \u00b7 " + esc(ph.date) : ""}${
        (ph.subjects || []).length > 1 ? `<br>With ${(ph.subjects || []).filter(k => k !== id).map(k => esc(firstName(k))).join(", ")}` : ""
      }</figcaption></figure>`; }); }
  if (p.occ) h += `<div class="fact" style="border-bottom:0;padding-top:12px">
      <img src="${occIcon(p.occ)}" alt="">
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


/* THE FRONT PAGE. Written for someone opening this for the first time, who did
   not build it and should not have to learn it. Plain words, few choices, and
   nobody chosen for them. */

/* WHAT'S NEW. The archive keeps changing as things are found, and relatives
   who look once should be able to see what has happened since. There is no
   server behind this, so there is no form that could write back \u2014 the
   honest alternative is a prefilled email. */
function pageNews() {
  const MON = ["January","February","March","April","May","June","July",
               "August","September","October","November","December"];
  const fmt = d => { const [y,m,dd] = d.split("-").map(Number); return `${dd} ${MON[m-1]} ${y}`; };
  const items = (typeof NEWS !== "undefined" ? NEWS : []).map(n =>
    `<article class="nitem"><p class="ndate">${fmt(n.d)}</p>
      <h2>${esc(n.t)}</h2><p>${esc(n.b)}</p></article>`).join("");
  const subject = encodeURIComponent("Something for the family archive");
  const body = encodeURIComponent(
    "Here is something for the archive:\n\n\n" +
    "(A name, a date, a correction, or who somebody is in a photograph. " +
    "Anything at all is useful, and \"I think\" is fine.)\n");
  return `<div class="phead"><div class="tx"><h1>What&rsquo;s new</h1>
    <p class="lede">This archive is not finished and is not meant to be. Every time something is found, or
    somebody corrects it, it changes. The most recent changes are here, newest first.</p></div></div>
    <hr class="rule">
    <div class="newswrap">
      <div class="newslist">${items}</div>
      <aside class="newsaside">
        <h3>Found a mistake? Know a face?</h3>
        <p>Corrections are the most useful thing anybody can send. Several things on this site were wrong
        until somebody said so, and were put right the same day.</p>
        <p><a class="mailbtn" href="mailto:?subject=${subject}&body=${body}">Write it down and send it</a></p>
        <p class="tiny">That opens a blank email in whatever you normally use, with a prompt already in it.
        Put the family address in the To line.</p>
        <h3>Following along</h3>
        <p>There is a plain feed at <a href="feed.xml">feed.xml</a> for anyone who uses a reader. Otherwise
        this page is the place to check.</p>
        ${signup("news")}
      </aside>
    </div>`;
}

/* Where "add me to the list" messages go. Put the family address between the
   quotes and the sign-up boxes start working; leave it empty and they still
   work, but the person has to fill in the To line of their own email. */
const CONTACT = "";

/* A sign-up that needs no server. The archive is a set of files on a web host
   with nothing behind it to receive a form, so anything typed into a box here
   would go nowhere if the page pretended to save it. Instead the box builds a
   message in whatever email program the person already uses, and they press
   send. Nothing is stored on the site, and there is no list to look after
   except the one in Colleen's inbox. */
function signup(where) {
  const to = encodeURIComponent(CONTACT);
  return `<div class="signup" data-signup="${where}">
    <h3>Be told when something is added</h3>
    <p>Put in an email address, a mobile number, or both, and press the button. Your own
    email program will open with the message already written. Press send in there and you
    are on the list.</p>
    <label>Email address<input type="email" autocomplete="email" data-su="email"
      placeholder="you@example.com"></label>
    <label>Mobile number<input type="tel" autocomplete="tel" data-su="phone"
      placeholder="optional"></label>
    <p><a class="mailbtn" href="mailto:${to}" data-susend="${where}">Put me on the list</a></p>
    <p class="tiny">${CONTACT ? "Nothing is saved on this website. The message goes straight to the family."
      : "Nothing is saved on this website. The family address is not filled in yet, so put it in the To line of the email that opens."}</p>
  </div>`;
}

function pageHome() {
  const nPeople = KEYS.length;
  const nPhotos = ALBUM.length;
  const nStories = (typeof STORIES !== "undefined" ? STORIES.length : 0);
  /* Each door carries a small drawn emblem. They are decoration and are not
     anybody's belongings; the photographs in the strip above them are real. */
  const DOORICON = { photos:"photo-placeholder", tree:"family-relationship", book:"bookmark",
    places:"residence-key", exhibit:"open-case", news:"newspaper", ask:"question" };
  /* Six real photographs across the top, oldest first, so the first thing on the
     page is the family rather than a menu. */
  const HERO = ["three-on-the-mercury-wagon","three-boys-christmas-tree","coleman-wedding",
    "graduation-three","the-band","two-by-a-sapling"]
    .map(stem => ALBUM.filter(p => p.file.indexOf("/" + stem + ".") > -1)[0]).filter(Boolean);
  const doors = [
    ["photos", "The photographs",
     `${nPhotos} pictures the family has kept, with everyone in them named as far as anyone can.`],
    ["tree", "The people",
     `${nPeople} people, and how they are related. Nobody is chosen to begin with \u2014 pick a name and the chart is drawn around them.`],
    ["book", "The stories",
     `${nStories} chapters on the things the records turned up, written to be read straight through.`],
    ["places", "The houses and streets",
     "Where they lived, with the maps, census pages and plans that place them there."],
    ["exhibit", "The picture rooms",
     "The same photographs again, hung in frames and grouped by subject, for looking rather than searching."],
    ["news", "What’s new",
     "What has been found or corrected lately, and how to send something in. The archive is still changing."],
    ["ask", "What we still don’t know",
     "What the records could not settle, and the faces still without names. This is the part you can answer."]
  ];
  return `<div class="homewrap">
    <div class="homehead">
      <p class="kicker">A family archive</p>
      <h1>The Gibbons &amp; Burke families</h1>
      <p class="homelede">Everything here was found in records that anyone can look at, or supplied by the
      family. Where something is certain it says so; where it is a guess, or somebody&rsquo;s memory, it says
      that too. Nothing has been tidied up to look neater than it is.</p>
      <p class="homelede">There is no right place to start. Pick whichever of these sounds most like what you
      feel like doing.</p>
    </div>
    ${HERO.length ? `<div class="homehero" aria-label="Six photographs from the archive, oldest first">
      ${HERO.map((p, i) => `<figure class="hp hp${i % 6}">
        <button class="hpbtn" data-xitem="${esc(p.file)}">
          <img src="${esc(p.file)}" alt="${esc(p.caption || p.title)}" loading="lazy">
        </button>
        <figcaption>${esc(p.date && p.date !== "unknown" ? p.date : "Undated")}</figcaption>
      </figure>`).join("")}
    </div>` : ""}
    <div class="doors">${doors.map(([pg, t, d]) =>
      `<button class="door" data-page="${pg}">
        <img class="dicon" src="img/finishing/icons/${DOORICON[pg] || "bookmark"}.svg" alt="" width="34" height="34" loading="lazy">
        <span class="dt">${esc(t)}</span>
        <span class="dd">${esc(d)}</span></button>`).join("")}</div>
    <div class="homefoot">
      ${signup("home")}
      <h2>If you get lost</h2>
      <p>The row of buttons at the top of every page goes anywhere, and the first one brings you back here.
      Nothing you click can break anything or change what is stored.</p>
      <h2>What is in it altogether</h2>
      <ul class="tally">
        <li><b>${nPeople}</b> people, across the Gibbons, Hurley, Burke and Groth families</li>
        <li><b>${nPhotos}</b> photographs, every one with at least one person named</li>
        <li><b>${nStories}</b> written chapters</li>
        <li><b>${VIEWS.length + MOREVIEWS.length}</b> different ways of drawing the family, on the people page</li>
        <li>Census pages, maps, plans and property records, each with a typed version beside it</li>
      </ul>
    </div>
  </div>`;
}


/* The people page before anyone is picked: a plain alphabetical list of
   everyone, with the surnames gathered, and nothing drawn yet. */

/* ---------------------------------------------------------------
   THE GROWN TREE
   Assembled from the arboretum artwork, not drawn. Each limb is placed
   by matching its own "base" port to the point it grows from, and the
   name sits at its "tip" port. The geometry comes from the pack's
   manifest, so nothing is stretched or guessed; a right-hand limb is
   the same artwork mirrored. Empty cradles are ancestors the records
   have not produced, and they are left empty on purpose.
   --------------------------------------------------------------- */
const ARBFORMS = ["cathedral", "ancient", "cascade", "twisted"];
const ARBLIMBS = ["limb-sweep", "limb-arched", "limb-rising", "limb-bough",
                  "limb-meander", "limb-crooked", "limb-drooping"];

function arbAsset(form, part) {
  return `img/arboretum/${S.xpal === "jewel" ? "jewel" : "muted"}/${form}/${part}.svg`;
}
function arbSeasonAsset(season, species) {
  return `img/arboretum/${S.xpal === "jewel" ? "jewel" : "muted"}/seasons/${season}/${season}-${species}-spray.svg`;
}
function arbPick(list, seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
  return list[(h >>> 0) % list.length];
}

function viewArboretum() {
  if (typeof ARBOR === "undefined") return `<p class="warn">The arboretum artwork is not loaded.</p>`;
  const form = S.arbform && ARBOR[S.arbform] ? S.arbform : "cathedral";
  const G = ARBOR[form];
  const GEN = 5;
  const W = 2560, H = 1380;
  const rowH = 250, baseY = H - 150;

  /* 1. Work out where every one of the thirty-one places sits, before any
        artwork is touched. Generation g has 2^(g-1) places, spread evenly. */
  const slot = {};                       // "g:i" -> {x,y,id}
  slot["1:0"] = {x: W / 2, y: baseY, id: S.root};
  for (let g = 2; g <= GEN; g++) {
    const n = Math.pow(2, g - 1), y = baseY - (g - 1) * rowH;
    const inset = W * (g === 2 ? 0.26 : g === 3 ? 0.15 : g === 4 ? 0.075 : 0.03);
    for (let i = 0; i < n; i++) {
      const parent = slot[(g - 1) + ":" + Math.floor(i / 2)];
      const pid = parent && parent.id ? (i % 2 === 0 ? P[parent.id].f : P[parent.id].m) : null;
      slot[g + ":" + i] = {x: inset + (W - 2 * inset) * (n === 1 ? .5 : i / (n - 1)), y, id: pid || null};
    }
  }

  let art = "", plaques = "";

  /* 2. The trunk, standing under the first person. */
  const tr = G["trunk-and-roots"], trH = 300, trW = trH * (tr.w / tr.h);
  art += `<image href="${arbAsset(form,"trunk-and-roots")}" x="${W/2 - trW/2}" y="${baseY - 10}"
            width="${trW}" height="${trH}"/>`;

  /* 3. A limb for every parent link, mapped by its own base and tip ports:
        translate the base onto the child, then rotate and scale so the tip
        lands exactly on the parent. Nothing is stretched out of proportion —
        the limb keeps its aspect and is simply sized to the span. */
  function limb(from, to, gen, key) {
    const part = arbPick(ARBLIMBS, key);
    const lg = G[part] || G["limb-sweep"];
    const bp = lg.ports.base || [0.89, 0.79], tp = lg.ports.tip || [0.11, 0.21];
    const mirror = to.x > from.x;                       // artwork sweeps up-left
    const bx = mirror ? 1 - bp[0] : bp[0], tx = mirror ? 1 - tp[0] : tp[0];
    const vx = tx - bx, vy = tp[1] - bp[1];             // base->tip, in box fractions
    const dx = to.x - from.x, dy = to.y - from.y;
    const aspect = lg.h / lg.w;
    /* solve for the box width that makes the base->tip vector span (dx,dy) */
    const span = Math.hypot(vx, vy * aspect);
    const need = Math.hypot(dx, dy);
    const lw = need / (span || 1), lh = lw * aspect;
    const ang = Math.atan2(dy, dx) - Math.atan2(vy * aspect, vx);
    const ox = from.x - bx * lw, oy = from.y - bp[1] * lh;
    const deg = ang * 180 / Math.PI;
    const inner = `<image href="${arbAsset(form, part)}" x="${ox}" y="${oy}"
                     width="${lw}" height="${lh}"/>`;
    const flip = mirror ? `<g transform="translate(${2*(ox+lw/2)},0) scale(-1,1)">${inner}</g>` : inner;
    return `<g transform="rotate(${deg.toFixed(2)} ${from.x} ${from.y})" opacity="${gen >= 5 ? .82 : 1}">${flip}</g>`;
  }

  for (let g = 1; g < GEN; g++) {
    const n = Math.pow(2, g - 1);
    for (let i = 0; i < n; i++) {
      const child = slot[g + ":" + i];
      if (!child) continue;
      [0, 1].forEach(side => {
        const par = slot[(g + 1) + ":" + (i * 2 + side)];
        if (!par) return;
        art += limb(child, par, g + 1, (child.id || "x") + g + i + side);
      });
    }
  }

  /* 4. Foliage at the outermost places, and the crown over the first person. */
  const fg = G["foliage-spray"];
  const season = (typeof SEASONS !== "undefined" && S.arbseason && SEASONS[S.arbseason]) ? S.arbseason : null;
  const species = season ? Object.keys(SEASONS[season]) : null;
  for (let i = 0; i < Math.pow(2, GEN - 1); i++) {
    const sl = slot[GEN + ":" + i]; if (!sl) continue;
    const fw = 118;
    /* The species is chosen from the place, not at random, so the same tree
       comes back the same way every time and only the leaves change. */
    const sp = season ? arbPick(species, form + ":" + GEN + ":" + i) : null;
    const leaf = sp ? SEASONS[season][sp] : fg;
    const href = sp ? arbSeasonAsset(season, sp) : arbAsset(form, "foliage-spray");
    art += `<image href="${href}" x="${sl.x - fw/2}" y="${sl.y - fw*(leaf.h/leaf.w) + 24}"
              width="${fw}" height="${fw*(leaf.h/leaf.w)}" opacity=".88"/>`;
  }

  /* 5. The names last, so nothing is drawn over them. */
  function plaque(sl, scale) {
    const w = 190 * scale, h = 58 * scale, cx = sl.x, cy = sl.y;
    const x = cx - w/2, y = cy - h/2;
    if (!sl.id) return `<g class="arbempty"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>
      <text x="${cx}" y="${cy + 5*scale}" font-size="${12*scale}">not known</text></g>`;
    const pp = P[sl.id];
    const nm = pp.n.length > 24 ? pp.n.slice(0,23) + "\u2026" : pp.n;
    return `<g class="arbp${sl.id === S.sel ? " sel" : ""}" data-id="${sl.id}" tabindex="0" role="button"
        aria-label="${esc(pp.n)}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>
      <text class="an" x="${cx}" y="${cy - 3*scale}" font-size="${14*scale}">${esc(nm)}</text>
      <text class="ad" x="${cx}" y="${cy + 14*scale}" font-size="${10.5*scale}">${esc(pp.d || "")}</text>
      <circle cx="${x + 8*scale}" cy="${y + 8*scale}" r="${3.6*scale}" fill="${TIERCOL[pp.t] || "#2F6B4F"}"/></g>`;
  }
  for (let g = 1; g <= GEN; g++) {
    const sc = g <= 2 ? 1 : g === 3 ? .92 : g === 4 ? .8 : .66;
    for (let i = 0; i < Math.pow(2, g - 1); i++) {
      const sl = slot[g + ":" + i]; if (sl) plaques += plaque(sl, sc);
    }
  }

  const filled = Object.keys(slot).filter(k => slot[k].id).length;
  const picker = `<div class="arbbar"><span>Tree</span>${ARBFORMS.map(f =>
    `<button data-arbform="${f}" aria-pressed="${f === form}">${f[0].toUpperCase()+f.slice(1)}</button>`).join("")}</div>`
    + (typeof SEASONS === "undefined" ? "" :
      `<div class="arbbar"><span>Through the year</span>`
      + `<button data-arbseason="" aria-pressed="${!season}">As it is</button>`
      + SEASONORDER.map(sn =>
          `<button data-arbseason="${sn}" aria-pressed="${sn === season}">${sn[0].toUpperCase()+sn.slice(1)}</button>`
        ).join("") + `</div>`);

  return picker + wrapSVG(art + plaques, W, H, "The grown tree",
    `Five generations above ${nameOf(S.root)}: ${filled} of the thirty-one places are filled. Each limb is the
     pack's own artwork, placed by matching its base and tip anchors to the two people it joins. An empty
     place is an ancestor the records have not produced.`);
}

function pageChoose() {
  const byFamily = {};
  KEYS.forEach(k => {
    const n = nameOf(k);
    const sur = (P[k].sur || n.split(" ").slice(-1)[0] || "\u2014").replace(/[\u201c\u201d"]/g, "");
    (byFamily[sur] = byFamily[sur] || []).push(k);
  });
  const fams = Object.keys(byFamily).sort((a, b) => b.length - a.length || a.localeCompare(b));
  const main = ["Gibbons", "Hurley", "Burke", "Groth"].filter(f => byFamily[f]);
  const rest = fams.filter(f => main.indexOf(f) < 0).sort();
  const grp = f => `<div class="famgrp"><h3>${esc(f)}
    <span class="fcount">${byFamily[f].length}</span></h3><div class="famlist">${
    byFamily[f].slice().sort((a, b) => nameOf(a).localeCompare(nameOf(b)))
      .map(k => `<button data-root="${k}">${esc(nameOf(k))}${
        P[k].d ? `<span class="fd">${esc(P[k].d)}</span>` : ""}</button>`).join("")}</div></div>`;
  return `<div class="phead"><div class="tx"><h1>The people</h1>
    <p class="lede">${KEYS.length} people. Nobody is chosen \u2014 pick a name and the family will be drawn
    around them, parents going up and children going down. You can change to anyone else at any point, and
    there is no wrong choice.</p></div></div>
    <hr class="rule">
    <div class="choose">
      ${main.map(grp).join("")}
    </div>
    ${rest.length ? `<div class="famgrp famrest"><h3>Everyone else
      <span class="fcount">${rest.map(f => byFamily[f]).flat().length} people</span></h3>
      <div class="famlist famcols">${
        rest.map(f => byFamily[f]).flat()
          .sort((a, b) => nameOf(a).localeCompare(nameOf(b)))
          .map(k => `<button data-root="${k}">${esc(nameOf(k))}${
            P[k].d ? `<span class="fd">${esc(P[k].d)}</span>` : ""}</button>`).join("")}</div></div>` : ""}`;
}

function pageTree() {
  /* Nobody is chosen until somebody chooses. The chart needs a root to draw at
     all, so instead of defaulting to a person we ask. */
  if (!S.root || !P[S.root]) return pageChoose();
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
        and what the records will and will not support.</p>
      <p class="whole">A full five-generation pedigree has thirty-one places in it: one person, two parents,
        four grandparents, eight great-grandparents, sixteen beyond them. From Colleen, this archive fills
        <b>twenty-nine</b>. All eight great-grandparents are named and documented. The two empty places are the
        same couple &mdash; the parents of <b>William Burke</b>, born in Kentucky in 1858 to two Irish-born
        parents whose names appear on no record anyone has found. Everything else in five generations is here.</p></div>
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
    <details class="more"><summary>Other ways to draw this</summary><div class="morebox">${mb}</div></details>
    <label class="ctl">Show
      <select id="rootsel">${peopleOpts}</select></label>
    ${geom ? "" : `<label class="ctl">Generations
      <select id="depthsel">${[3,4,5,6].map(d => `<option value="${d}"${d === S.depth ? " selected" : ""}>${d}</option>`).join("")}</select></label>
      <span class="zoom"><button data-zoom="-">&minus;</button><button data-zoom="fit">Fit</button><button data-zoom="+">+</button></span>`}
    <span class="count">${shown === "" ? "" : shown + " people shown"}</span>
  </div>
  ${traitsNote}
  <div class="layout">
    <div>
      <p class="dragnote">Drag the chart sideways to see the rest of it.</p>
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

/* Illustrations are keyed to the chapter they were drawn for, by title, not by
   position in the list. They used to be keyed by index, so adding a chapter at
   the front moved every picture onto the wrong story; two of them were on the
   wrong story even before that. A chapter with no plate simply has none. */
const PLATES = {
  "Charlotte Trowser, 1895\u20131920":                        "story-01-the-woman-who-came-alone.png",
  "A name that came apart":                                 "story-02-a-name-that-came-apart.png",
  "Two motherless children whose children married":         "story-03-two-motherless-children.png",
  "He had to prove he existed before he could enlist":      "story-04-proving-he-existed.png",
  "He married a Nancy Burke. His grandmother was a Nancy Burke.": "story-05-the-two-nancy-burkes.png",
  "Buried with her baby":                                   "story-06-buried-with-her-baby.png",
  "The stepfather he kept":                                 "story-07-the-stepfather-he-kept.png",
  "Three daughters, all born in the same week of April":    "story-08-three-daughters-in-april.png",
  "The two sides were already in the same ground":          "story-09-the-same-ground.png",
  "Don't Remember":                                        "story-10-irish-in-kentucky.png",
  "The Burkes crossed the Shannon":                         "story-11-crossing-the-shannon.png"
};
function plateFor(s) { const f = PLATES[s.t]; return f ? "img/stories/" + f : null; }

/* Chapters with no drawn plate get an emblem rather than an empty dashed box. */
const CHAPTERMARK = {
  "What they did all day":             "img/finishing/icons/factory.svg",
  "Twenty-eight years":                "img/finishing/icons/compare.svg",
  "Thirty-eight years":                "img/finishing/icons/compare.svg",
  "Everyone is called the same thing": "img/finishing/icons/family-relationship.svg",
  "Section AM":                        "img/icons/icon-headstone.svg",
  "The mother she was given":          "img/finishing/icons/birth-leaf.svg",
  "Two blue-eyed parents":             "img/finishing/icons/evidence-check.svg"
};
function markFor(s) { return CHAPTERMARK[s.t] || "img/ornament-rule.svg"; }

function storyCard(s, i) {
  const plate = plateFor(s);
  return `<button class="scard" data-story="${i}">
    ${plate ? `<img src="${plate}" alt="Illustration for ${esc(s.t)}" loading="lazy" width="1600" height="900">`
            : `<span class="ph"><img src="${markFor(s)}" alt=""></span>`}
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
/* JFIG is keyed by the chapter's position in the original running order. Chapters
   have since been added at the front, so look the set up by title instead; keying
   by position silently moved Charlotte Trowser's emigration maps onto another
   chapter the moment a new one was inserted. */
const JFIGTITLE = {
  "Charlotte Trowser, 1895\u20131920":                   0,
  "Buried with her baby":                               5,
  "Three daughters, all born in the same week of April": 7,
  "The mother she was given":                           14
};
function figsFor(s) { const k = s && JFIGTITLE[s.t]; return k === undefined ? [] : (JFIG[k] || []); }
function jfigFor(ch, n) {
  const list = figsFor(STORIES[ch]).filter(x => x.after === n);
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
    return `<div class="phead"><div class="tx"><h1>The stories</h1>
      <p class="lede">${STORIES.length} chapters drawn from the records. Where a chapter has a picture it is original artwork, not a photograph or a document.</p></div>
      <div class="banner"><img src="img/hero-banner.svg" alt="" width="1200" height="260"></div></div>
      <hr class="rule"><div class="sgrid">${STORIES.map((s, i) => storyCard(s, i)).join("")}</div>`;
  }
  const i = S.chapter, s = STORIES[i], plate = plateFor(s);
  const toc = `<nav class="toc" aria-label="Chapters"><p class="kicker">Chapters</p><ol>${
    STORIES.map((x, j) => `<li><button data-story="${j}" aria-current="${j === i}">${esc(x.t)}</button></li>`).join("")}</ol></nav>`;
  const hasFigs = figsFor(s).length > 0;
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
  const row = (k, v, cls) => v ? `<div class="prow"><dt>${k}</dt><dd${cls ? ` class="${cls}"` : ""}>${v}</dd></div>` : "";
  /* A contact sheet first, so the whole album can be taken in at a glance and any
     one picture reached without scrolling past fifty-seven others. */
  const sheet = `<div class="contact">${ALBUM.map((ph, n) =>
    `<a class="cthumb" href="#ph${n}"><img src="${esc(ph.file)}" alt="${esc(ph.title)}" loading="lazy">
     <span>${esc(ph.title)}</span></a>`).join("")}</div>`;
  return `<div class="phead"><div class="tx"><h1>Photographs</h1>
    <p class="lede">${ALBUM.length} photograph${ALBUM.length === 1 ? "" : "s"} &middot;
      ${faces} faces, ${named} of them named. Every one is below with what is known about it;
      the sheet here is a way in.</p></div>
    <div class="banner"><img src="img/hero-banner.svg" alt="" width="1200" height="260"></div></div>
    ${sheet}
    <hr class="rule">
    ${ALBUM.map((ph, n) => `<section class="phrec" id="ph${n}">
      <h2>${esc(ph.title)}</h2>
      <div class="phpair">
        <div class="phimg">
          <img src="${esc(ph.file)}" alt="${esc(ph.caption)}" loading="lazy">
          ${ph.restored ? `<img class="phrest" src="${esc(ph.restored)}" alt="${esc(ph.title)}, contrast rebuilt" loading="lazy">
            <p class="phrestnote">Below: the same photograph with the contrast rebuilt.</p>` : ""}
        </div>
        <div class="phbody">
          <p class="phcap">${esc(ph.caption)}</p>
          ${ph.detail ? `<p class="phdet">${esc(ph.detail)}</p>` : ""}
          <dl class="ptable">
            ${row("Date", ph.date ? esc(ph.date) + (ph.datenote ? ` &mdash; <span class="pmuted">${esc(ph.datenote)}</span>` : "") : "")}
            ${row("Who", (ph.subjects || []).length
              ? (ph.subjects || []).map(k => `<button class="pbtn inlinebtn" data-id="${k}">${esc(nameOf(k))}</button>`).join("")
              : `<span class="pamber">${ph.unnamed || "?"} people, none yet named individually</span>`)}
            ${row("Order", ph.order ? esc(ph.order) : "")}
            ${row("Identification", esc(ph.idstatus || "Not established"), "pamber")}
            ${row("Source", esc(ph.src || ""))}
            ${row("Rights", esc(ph.rights || ""))}
          </dl>
        </div>
      </div>
    </section>`).join("")}`;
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
  return `<div class="phead"><div class="tx"><h1>Houses and streets</h1>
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
      Bolingbrook it is <b>404 Blair Lane</b> &mdash; Nancy gave the street to Colleen on 28 December 2026,
      and the house number was already remembered. The years there are still not known, and no house pin is
      invented for it. The dashed arrows show sequence, not a route.</span></figcaption>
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

    <h2>Two households, April 1950</h2>
    <p class="lede" style="margin-bottom:16px">Both sheets are full, unaltered scans from the National
    Archives, and both are transcribed below them. Between them they place the family in Chicago five years
    before the address everybody remembers.</p>

    <figure class="journey">
      <img class="route" src="img/records/1950-skahill-artesian-s16.jpg" loading="lazy"
        alt="A page of the 1950 United States census showing the Skahill household and Patrick Gibbons Senior">
      <figcaption><span>Enumeration district 103-1314, sheet 16, lines 20&ndash;23, dwelling 174, enumerated
      7 April 1950. The house number on the sheet is <b>3526</b>, and the previous sheet supplies the street:
      <b>South Artesian Avenue</b>. This settles something the archive has carried as a loose end &mdash; the
      number that did not match 40th Street. It is a different house altogether, and a documented address for
      the family before West 40th Street.</span></figcaption>
    </figure>
    <h3 class="spechead">Transcription &mdash; 3526 South Artesian Avenue</h3>
    <p class="specnote">Every person recorded in the household, as written.</p>
    <dl class="specgrid"><div class="specrow"><dt>Edward J. Skahill</dt><dd>Head, 30, born Pennsylvania. Postal clerk at the post office, 40 hours.</dd></div><div class="specrow"><dt>Marie A. Skahill</dt><dd>Wife, 30, born Illinois. Keeping house.</dd></div><div class="specrow"><dt>Edward J. Skahill</dt><dd>Son, 1, born Illinois. Not to be taken for Tom without further evidence.</dd></div><div class="specrow"><dt>Patrick J. Gibbons</dt><dd>Father-in-law, 60, widowed, born Ireland, naturalised. Stock clerk, 40 hours; the industry entry concerns the manufacture of motors or electrical equipment, exact wording uncertain.</dd></div></dl>

    <figure class="journey">
      <img class="route" src="img/records/1950-hurley-38th-s73.jpg" loading="lazy"
        alt="A page of the 1950 United States census showing the Hurley household on West 38th Street">
      <figcaption><span>Enumeration district 103-1316, sheet 73, lines 18&ndash;22, dwelling 104, <b>2520 West
      38th Street</b>, enumerated 4 April 1950. Sis&rsquo;s parents, her younger sister, her father&rsquo;s
      stepfather and a lodger. The enumerator called first on sheet 10, found nobody home, and wrote a
      cross-reference to this later sheet.</span></figcaption>
    </figure>
    <h3 class="spechead">Transcription &mdash; 2520 West 38th Street</h3>
    <p class="specnote">Every person recorded in the household, as written.</p>
    <dl class="specgrid"><div class="specrow"><dt>Timothy J. Hurley</dt><dd>Head, 46, born Ohio. Timekeeper, mining machinery, 40 hours.</dd></div><div class="specrow"><dt>Nancy Hurley</dt><dd>Wife, 50, born Ireland, naturalised. Switchboard operator at a hotel; the hours were revised on the form and are not wholly clear.</dd></div><div class="specrow"><dt>Margaret F. Hurley</dt><dd>Daughter, 19, born Illinois. Bookkeeper, women’s apparel retail store, 48 hours.</dd></div><div class="specrow"><dt>William Frost</dt><dd>Stepfather, widowed, born New York. The age carries a correction, so none is asserted here.</dd></div><div class="specrow"><dt>John J. Sheehan</dt><dd>Roomer, 23, born Ireland, not naturalised. Cooking-machine operator in chemical or paint manufacturing, as read.</dd></div></dl>

    <p><b>And 3114 West 40th Street is not in the 1950 census as a family address.</b> The sheet covering it
    records other occupants. The two-flat that holds the whole of the family&rsquo;s memory of itself &mdash;
    Gibbons upstairs, Skahills down &mdash; was somebody else&rsquo;s house in April 1950. Like Madison Avenue
    in La&nbsp;Grange, it is a place they moved into rather than one they began in. Nancy Burke Gibbons had
    not yet been born; Michael was eleven months old, and the census has not yet given up his household.</p>

    <p><b>And the two flats are settled:</b> the Gibbons were upstairs, the Skahills down. Nancy, 28 December
    2026. The arrangement the family has always described is now recorded rather than assumed, and it puts
    Marie Skahill and her brother Patrick Jr. under one roof with a floor between them.</p>

    <p><b>Nancy has since said why.</b> On 28 December 2026 she told Colleen the family bought 40th Street
    <b>a few years after 1949</b>. That is the answer to the question this page had been asking: they were not
    there in April 1950 because they had not bought it yet. The census and the family&rsquo;s own memory were
    never in conflict &mdash; the archive had simply been reading an absence as a puzzle. It also narrows the
    purchase to roughly 1951&ndash;1955, which is the window to search a deed index in.</p>

    <h2>614 South Madison Avenue, La Grange</h2>
    <p class="lede" style="margin-bottom:16px">The house is recorded by the Cook County Assessor as built in
    <b>1937</b>. Directly behind it, 615 South Ashland was built in 1938 &mdash; the two parcels sit back to back,
    their centres about 123 feet apart east to west and four feet apart north to south. Both are two-storey
    masonry boxes on 6,150 square-foot lots, with hip roofs, fireplaces and an attached single-car garage, and
    the two are mirrored: 614 has its garage right and chimney left, 615 the reverse.</p>
    <figure class="journey housefig">
      <img class="route" src="img/lagrange/614-madison-photo.jpg"
        alt="614 South Madison Avenue, La Grange: a two-storey brick house with green shutters, a white door hood and an attached single-car garage on the right"
        width="1150" height="827" loading="lazy">
      <figcaption><span>614 South Madison Avenue. Everything described on this page &mdash; the hip roof, the
      chimney on the left, the garage on the right, the single-car door &mdash; is in this one photograph. It had
      been held in the archive only inside the comparison below, at a fraction of this size. Supplied by the
      family.</span></figcaption>
    </figure>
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
      and the garage&rsquo;s rear doorway into the kitchen later closed off to make a pantry. A family room was
      later built onto the back of the dining room; it is not drawn here, and the county&rsquo;s 1,379 square
      feet includes it, so the house as first built was smaller than that. Room dimensions are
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

    <h3 class="spechead">Room schedule, the Joern house, 1945</h3>
    <p class="specnote">Every dimension printed on the three plans above, transcribed.</p>
    <dl class="specgrid"><div class="specrow"><dt>First floor, overall</dt><dd>40 ft 0 in. wide by 33 ft 0 in. deep</dd></div><div class="specrow"><dt>Living room</dt><dd>12 ft 5 in. × 20 ft 8 in.</dd></div><div class="specrow"><dt>Dining room</dt><dd>12 ft 5 in. × 11 ft 0 in.</dd></div><div class="specrow"><dt>Kitchen</dt><dd>12 ft 0 in. × 9 ft 9 in., with a breakfast nook</dd></div><div class="specrow"><dt>Also on the first floor</dt><dd>Entrance porch across the front, a closet, a lavatory, the stair down and up, and the attached garage at the right</dd></div><div class="specrow"><dt>Bedroom 1</dt><dd>14 ft 5 in. × 11 ft 5 in.</dd></div><div class="specrow"><dt>Bedroom 2</dt><dd>11 ft 0 in. × 11 ft 5 in.</dd></div><div class="specrow"><dt>Bedroom 3</dt><dd>10 ft 5 in. × 10 ft 0 in.</dd></div><div class="specrow"><dt>Also on the second floor</dt><dd>Three closets, a dressing area and the bathroom, all grouped at the stair</dd></div><div class="specrow"><dt>Basement — recreation room</dt><dd>12 ft 5 in. × 20 ft 8 in.</dd></div><div class="specrow"><dt>Basement — utilities</dt><dd>24 ft 0 in. × 10 ft 0 in.</dd></div><div class="specrow"><dt>Basement — stores</dt><dd>8 ft 0 in. × 11 ft 0 in.</dd></div><div class="specrow"><dt>Basement — remainder</dt><dd>Unexcavated, under the garage and porch</dd></div></dl>
    <p class="specnote" style="margin-bottom:22px">The accompanying text credits the house to William Joern &amp;
    Sons of Chicago and lists its selling points: six rooms and an attached garage in one arrangement, a
    basement recreation room, a kitchen nook, a first-floor lavatory, storage, and a terrace at the rear.</p>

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
    maker&rsquo;s signature in this area in these years. If Nancy remembered a concrete basement ceiling, it would
    no longer point at Joern; it would only fail to rule them out.</p>

    <p class="answered"><b>Nancy answered it on 28 December 2026, and the answer runs the other way.</b> The
    basement at 614&nbsp;South Madison has <b>concrete walls and ordinary wooden joists carrying the first
    floor</b> &mdash; not poured concrete, not steel. So the house is not built the way the Joern house of 1945
    was built, and not the way the McAdoo house of 1939 was built either. The two published houses on this page
    both used poured concrete on Junior I-beams; 614&nbsp;Madison does not.</p>

    <p>That is worth being careful about in both directions. It does not prove William Joern &amp; Sons had no
    hand in 614&nbsp;Madison: a builder can frame one house in timber and another in concrete, and the published
    houses were show houses chosen for being unusual. What it does do is remove the only physical test this
    archive had. The Joern attribution was always a thread rather than a finding &mdash; a 1935 demonstration
    house in La Grange, a construction system, and a hope that the basement would match. The basement does not
    match. Wooden joists on concrete walls is what the ordinary speculative builder of 1937 did, which is also
    what the Cook County Assessor says 614 is: one of thirteen houses in this subdivision classified
    <b>Stock Plan</b>. The plain reading is now the likeliest one.</p>

    <h2>The two sheets that make the others readable</h2>
    <p class="lede" style="margin-bottom:16px">Neither of these names anybody in the family. They are here
    because without them the two household sheets could not be read at all.</p>
    <figure class="journey">
      <div class="pagepair">
        <a href="img/records/1950-artesian-context-s15.jpg" target="_blank" rel="noopener"><img
          src="img/records/1950-artesian-context-s15.jpg" loading="lazy"
          alt="The preceding sheet of the 1950 census for this enumeration district, which carries the street name"></a>
        <a href="img/records/1950-hurley-xref-s10.jpg" target="_blank" rel="noopener"><img
          src="img/records/1950-hurley-xref-s10.jpg" loading="lazy"
          alt="The sheet recording the enumerator's first visit, with a cross-reference to the later return"></a>
      </div>
      <figcaption><span>Full, unaltered scans from the National Archives, as the household sheets are.</span></figcaption>
    </figure>
    <h3 class="spechead">What each one supplies</h3>
    <p class="specnote">Transcribed.</p>
    <dl class="specgrid">
      <div class="specrow"><dt>Left &mdash; ED 103-1314, sheet 15</dt><dd>The sheet immediately before the
        Skahill household. Census takers wrote a street name once and then left the column blank down the page,
        so the house number 3526 on sheet 16 means nothing on its own. This sheet carries the name:
        <b>South Artesian Avenue</b>. It is the whole reason the address is known.</dd></div>
      <div class="specrow"><dt>Right &mdash; ED 103-1316, sheet 10, line 24</dt><dd>The enumerator called at
        2520 West 38th Street, found <b>nobody at home</b>, and wrote a cross-reference forward to sheet 73,
        line 18, where the household was eventually recorded. Without it the Hurleys would appear to have been
        missed by the census.</dd></div>
    </dl>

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

    <p><b>A correction, and then a correction to it.</b> The assessor records 614&nbsp;Madison at 1,379 square
    feet with three bedrooms, and 615&nbsp;Ashland at 2,269 with four &mdash; which looked like proof that the
    two were never the matched pair this archive had called them. Colleen says otherwise, and she is right to:
    <b>615 has been significantly renovated, and 614 had a family room built onto the back of the dining
    room.</b> Neither figure describes the house that was finished in 1937 or 1938. The original 614 was
    smaller than 1,379 square feet, and how much of 615&rsquo;s extra space is original is unknown.</p>

    <p>So the square footage settles nothing in either direction, and the inference drawn from it &mdash; that
    they are not twins &mdash; was unsound. What stands is what can be seen: two houses of the same moment and
    manner, back to back across the lot line, with their garages and chimneys reversed. Whether they began as
    the same plan is still open. <span class="tier t-recall">Family recollection</span> &mdash; the alterations
    are recalled, not documented; no permit or plan for either has been found.</p>

    <h2>St. Agnes</h2>
    <figure class="journey">
      <img class="route" src="img/places/st-agnes-church-1913.jpg" loading="lazy"
        alt="St. Agnes church in Brighton Park, photographed in 1913: a brick church with a tall campanile and a stone front of arches and columns, on an unpaved corner">
      <figcaption><span>St. Agnes, Brighton Park, in 1913 &mdash; the corner still unpaved, a single figure on
      the footpath, and a Fels-Naptha sign on the building at the right. More of this family passed through
      this parish than through any other building in the archive. Sis was remembered at the school by a
      classmate. Michael was there too, in the class of 1963, and the archive holds his school portraits for
      1957&ndash;58, 1958&ndash;59, 1959&ndash;60 and the 1960&ndash;61 class composite. His cousins Ed and
      Tom Skahill went to St.&nbsp;Agnes before De&nbsp;La&nbsp;Salle. And when Colleen was asked where her
      parents married in 1971, St.&nbsp;Agnes is the parish she named &mdash; tentatively, and it has not been
      confirmed. The photograph is dated 1913, which is a generation before any of them: this is the building
      their parents would have known.</span></figcaption>
    </figure>
    <p class="specnote" style="margin-bottom:26px">Supplied by Colleen, 26 December 2026. The photograph is
    dated 1913 and its photographer and holder are not recorded here; a picture of that age is almost
    certainly out of copyright, but the provenance is unestablished and is noted as such rather than
    assumed.</p>

    <h2>Getting about Brighton Park</h2>
    <p>Three photographs were found for this part of the story and <b>none of them is shown here</b>. All
    three are other people&rsquo;s work, still in copyright and held by named collections, and nobody has
    given permission to republish them on a web page. They are described instead, with links, so that anyone
    who wants to see them can go to the source that holds them.</p>
    <ul class="srclist">
      <li><b>A trolley coach on Kedzie at 51st Street.</b> CTA vehicle 9509, southbound. Route 52 ran electric
      trolley buses along Kedzie from 4 December 1955 to 15 March 1969 &mdash; the whole of the family&rsquo;s
      school years in Brighton Park. The photograph is undated within that span, and nothing establishes that
      anyone in this family rode that route. Charles E. Keevil photograph, William Shapotkin Collection, via
      <a href="https://thetrolleydodger.com/2019/12/24/a-tribute-to-john-f-bromley/pic608/" target="_blank" rel="noopener">The Trolley Dodger</a>.</li>
      <li><b>47th Street at Archer Avenue, April 1963.</b> Trolley coach 9532. A dated street scene a short
      way from the 40th Street flat, at the start of the children&rsquo;s teenage years. William Shapotkin
      Collection, via <a href="https://thetrolleydodger.com/2020/02/05/progress/" target="_blank" rel="noopener">The Trolley Dodger</a>.</li>
      <li><b>A dance at Kelly Park, 1966.</b> Chicago Park District Records: Photographs, Special Collections,
      Chicago Public Library, box 49, folder 13. Shown in the library&rsquo;s
      <a href="https://www.chipublib.org/news/exhibit-memories-in-bloom-exploring-chicagos-proms/" target="_blank" rel="noopener">Memories in Bloom</a>
      exhibit. <b>No one in it is identified, and it is not a Kelly High School prom.</b> It is a social dance
      at a park a few streets from where the family lived, in a year when they were the age for it. That is
      the whole of the connection.</li>
    </ul>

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
    const transcript = (ph.transcript && ph.transcript.length) ? `
      <h3 class="spechead">Transcription</h3>
      <p class="specnote">${esc(ph.transcriptnote || "Transcribed field by field from the document.")}</p>
      <dl class="specgrid">${ph.transcript.map(([k, v]) =>
        `<div class="specrow"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : "";
    return `<div class="phead"><div class="tx"><p class="kicker">Picture rooms</p>
      <h1>${esc(ph.title)}</h1></div>${xpalToggle()}</div>
      <nav class="xcrumb"><button data-xhall="1">Picture rooms</button>${
        coll ? ` <span>/</span> <button data-xcoll="${coll.id}">${esc(coll.t)}</button>` : ""}</nav>
      <div class="xviewer">
        <div class="xstage">${xcase(xcaseFor(ph.file, coll && coll.case),
          `<img src="${esc(ph.file)}" alt="${esc(ph.caption || ph.title)}" loading="lazy">`)}
          <p class="xopen"><a href="${esc(ph.file)}" target="_blank" rel="noopener">Open the photograph full size</a></p>
          ${ph.restored ? `<figure class="restored">
            <img src="${esc(ph.restored)}" alt="${esc(ph.title)}, with the contrast rebuilt" loading="lazy">
            <figcaption>${esc(ph.restorednote || "The same photograph with the contrast rebuilt.")}</figcaption>
          </figure>` : ""}</div>
        <div class="xmeta">
          ${ph.caption ? `<p class="xcap">${esc(ph.caption)}</p>` : ""}
          ${unnamed}
          ${subj.length ? `<h3>Who is in it</h3><div class="related">${
            subj.map(id => `<button data-id="${id}">${esc(nameOf(id))}</button>`).join("")}</div>` : ""}
          ${rows.length ? `<h3>Record</h3><dl class="xdl">${
            rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
          ${transcript}
        </div>
      </div>`;
  }
  /* one collection */
  if (S.xcoll) {
    const c = XCOLL.filter(x => x.id === S.xcoll)[0];
    if (!c) { S.xcoll = null; return pageExhibit(); }
    const items = xitems(c);
    return `<div class="phead"><div class="tx"><p class="kicker">Picture rooms</p>
      <h1>${esc(c.t)}</h1><p class="lede">${esc(c.blurb)}</p></div>${xpalToggle()}</div>
      <nav class="xcrumb"><button data-xhall="1">Picture rooms</button></nav>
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
    /* An empty room should say why it is empty. One of them is empty because every
       photograph now has somebody named in it, which is the opposite of a fault. */
    const EMPTYNOTE = {
      unknown:  "Empty, because every photograph now has someone named in it",
      crossing: "No photograph shows the journey itself; it is told in the stories"
    };
    const foot = n === 0 ? (EMPTYNOTE[c.id] || "Nothing held yet") : n + (n === 1 ? " item" : " items");
    return `<button class="xtile${n === 0 ? " xtile-empty" : ""}" data-xcoll="${c.id}">
      <span class="xm">${media}</span>
      <span class="xt"><b>${esc(c.t)}</b><i>${esc(foot)}</i></span></button>`;
  }).join("");
  return `<div class="phead"><div class="tx"><h1>The picture rooms</h1>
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
  {h:"Two faces at Pat and Debbie's wedding", q:[
    ["Is the man in the heavy spectacles Timothy Hurley \u2014 Lorie's brother?",
     "Not the Timothy Hurley of your grandmother's generation, who died in 1977, and not Timothy Jr. either, who died in 1981. The one left is Lorie's brother, still living, son of Timothy Jr. and Loretta. He would be about the right age in 1986."],
    ["And is the woman beside him Patricia?",
     "You said Pat Hurley, then Pat Shields, then asked that it not be counted, and it has not been. But Lorie's 2010 obituary names her surviving brother as \u2018Timothy (Patricia) Hurley\u2019. So there is a real Patricia Hurley married to the man who best fits the face next to hers. That is a record, not a memory, and it arrived after you withdrew the name \u2014 so it is worth another look rather than a decision made at one in the morning."]],
  },
  {h:"What people did for a living", q:[
    ["What did you do, and for how long?",
     "Nancy\u2019s occupation is not recorded anywhere in this archive either. Her grandmother Nancy Burke worked a hotel switchboard and her aunt Margaret kept books before training as a nurse."],
    ["What did Margie do?",
     "Pat III owned a commercial cleaning company in Streator and has since sold it; Dan ran the technical side of the theatre at Curie High School. Margie is the one still missing."]],
  },
  {h:"Her own mother and grandmother", q:[
    ["Where in Florida, and roughly what year?",
     "Your mother\u2019s account of how her parents met checks out on both sides \u2014 Jack really was a Chicago fireman and Charlotte\u2019s father really was a Chicago patrolman. What it cannot give us yet is a place or a date. A city or county would let us search the Florida marriage index, which is free and covers 1927 onwards, and that matters because their marriage has never been found in Illinois or Indiana despite a lot of looking. Does she know which part of Florida, what year, or the name of either chief?"],
    ["Did they marry in Florida?",
     "Straightforward version of the same question. The marriage record is one of the biggest holes in this archive. Every search so far has assumed Chicago or a Crown Point elopement. If they met in Florida they may have married there too. Does your mother know where her parents were married, or ever see a certificate?"],
    ["Who was Marie married to before Walter Groth?",
     "You said she was married before and lost a baby in infancy. Nothing in the records here had hinted at either, and the search comes up empty for a plain reason: she is an unmarried granddaughter in the January 1920 census and married Walter in September 1923, so the first marriage falls in 1920\u20131923 \u2014 exactly the gap where the free Chicago marriage index stops and the county\u2019s own records have not yet begun. A surname would open it immediately. Does your mother know it, or the baby\u2019s name?"],
    ["Who was Grandma Marge, and when did Patrick Sr. marry her?",
     "Colleen says he remarried and that the family called her Grandma Marge. The date given was before 1969, but he died in August 1963, and the 1950 census has him widowed \u2014 so the marriage falls between 1950 and 1963. A surname, or roughly when she died, or whether she is buried with him at Mount Olivet, would each be enough to find her."],
    ["Did your mother ever talk about her own mother?",
     "Charlotte Trowser died on 16 September 1920, when Charlotte Groth was two years and five months old. She would not have remembered her."],
    ["What did she tell you about Marie?",
     "Marie Heinen married Walter Groth in September 1923. From then on the paperwork calls her the mother of all three girls \u2014 the 1930 census, the 1940 census, and Dolores\u2019s Social Security application. Only Charlotte\u2019s 1918 birth certificate holds the other name."],
    ["Did she know how her grandmother died?",
     "The certificate is headed Coroner\u2019s Certificate of Death and an inquest was held."]],
  },
  {h:"Her father\u2019s side", q:[
    ["Did the family put a notice in the paper every year on the anniversary, as well as when he died?",
     "You have said his death was in the paper, which means there is a death notice to find in the June 1965 editions. But the Illinois newspaper index has a row reading Nancy Burke, Chicago, dated 4 June 1971 \u2014 six years to the day after he died. A 1965 death notice does not explain a 1971 one. An annual in memoriam would."],
    ["Anything at all that would date your parents\u2019 wedding?",
     "You think it was in Chicago but do not know when. Jack was still unmarried in February 1942 \u2014 his draft card names his sister as next of kin \u2014 and Illinois marriage records after 1942 are not in the free indexes, so a year, a season, a church or who stood up with them would each be enough to go looking."],
    ],
  },
  {h:"3114 West 40th Street", q:[
    ["When did the family leave 40th Street?",
     "You have said they bought it a few years after 1949, which explains why they are not on the April 1950 census sheet and narrows the purchase to about 1951 to 1955. The other end is still open: when did they move out, and where did they go next \u2014 straight to Bolingbrook, or somewhere in between?"],
    ["Does the floor plan match what you remember?",
     "The building is a brick two-flat of about 1914 to 1925. A standard plan of that date is roughly 25 by 61 feet with about 900 square feet a flat; this building is nearer 1,400 a flat, so the usual pattern-book plan may be too small."]],
  },
  {h:"The suburbs", q:[
    ["When did you move to La Grange?",
     "We can now say more about this than before. The county dates the house to 1937. In April 1940 it was rented, for $70 a month, to Walter McDowell, a department-store manager. In April 1950 it was the home of Curtis and Marion Plass. So the family\u2019s arrival has to fall after April 1950, and the house had stood for at least thirteen years and held at least two other households before they came to it. The year they moved in is still not documented, and anything you remember \u2014 a season, a school year, who the family bought or rented it from \u2014 would narrow it further."],
    ["Do you remember the layout of the Madison Avenue house?",
     "No plan or builder has been found for it. The house directly behind, 615 South Ashland, was built a year later and is its mirror image outside; its interior was photographed for a sale in 2014, and the stair rises straight off the entry. If that matches your memory it is a good guide to the plan \u2014 and if it does not, that is worth knowing too."],],
  },
];

/* Statements resting on Colleen's testimony rather than on a record. Kept
   separate so that what the family knows is never mistaken for what a document
   says. Dates are the date she said it, not the date of the event. */
const SAID = [
  ["26 December 2026", "The two La Grange houses have both been altered",
   "615 South Ashland has been significantly renovated, and 614 South Madison had a family room built onto the back of the dining room. This is why the county's present square footages cannot be used to compare the houses as first built."],
  ["26 December 2026", "Lorie Hurley's father was Tim",
   "Said in response to the 2010 obituary, which named Lorie as daughter of the late Timothy and Loretta. Colleen confirmed the relationship and added that Nancy Romcoe, Tim and Pat Hurley were closely related to Candy and Sandy."],
  ["26 December 2026", "Candy and Sandy were sisters",
   "\u201cCandy's parents were Sandy's parents\u201d \u2014 which placed both of them a generation below where the archive had them, as Nancy Romcoe's children."],
  ["26 December 2026", "The man in the 1990s group photograph is Tom, not Ken",
   "Colleen first offered Ken for Susan's former fianc\u00e9, then corrected it to Tom. She also said Brian is not in the picture, and that she was about seven when it was taken, which would put it around 1992. Her guess that the occasion was Ed and Marie's fiftieth wedding anniversary is a guess and is recorded as one."],
  ["26 December 2026", "Tom Skahill is very tall",
   "Offered as a way of telling him apart in group photographs, and used in this archive only for that."],
  ["26 December 2026", "The 40th Street boys stand in the same order in both photographs",
   "Colleen noticed that the five appear in the same arrangement as children and as grown men. The names in the indoor photograph are transferred from the steps photograph on that basis, not read from the faces."],
  ["26 December 2026", "The wedding photograph was taken on 2 October 1971",
   "Given from memory. No certificate or newspaper notice has been found to confirm the date."],
  ["2009 / supplied 26 December 2026", "The funeral scans show a single child",
   "Among the photographs Colleen scanned for her father's funeral in 2009, any lone child is Michael. Many identifications in this archive rest on that rule and on nothing else."],
  ["Standing", "614 South Madison was the family's house",
   "The family's connection to the address is remembered, not documented. No deed, lease or directory entry naming the family there has been found; the census records other households in 1940 and 1950."]
];

function pageDocs() {
  if (typeof DOCUMENTS === "undefined" || !DOCUMENTS.length)
    return `<div class="phead"><div class="tx"><h1>The documents</h1><p class="lede">Nothing here yet.</p></div></div>`;
  const rows = DOCUMENTS.reduce((n, d) => n + d.rows.length, 0);
  const sheet = `<div class="docjump">${DOCUMENTS.map(d =>
    `<a href="#${d.id}">${esc(d.title)}</a>`).join("")}</div>`;
  return `<div class="phead"><div class="tx"><h1>The documents</h1>
    <p class="lede">${DOCUMENTS.length} documents, with every field typed out beneath them &mdash;
    ${rows} lines in all. Nobody should have to read handwriting off a scan to use this archive.
    Each one says what it is, where it came from, and what it actually shows.</p></div>
    <div class="banner"><img src="img/hero-banner.svg" alt="" width="1200" height="260"></div></div>
    ${sheet}
    ${DOCUMENTS.map(d => `<section class="docrec" id="${esc(d.id)}">
      <h2>${esc(d.title)}</h2>
      <p class="dockind">${esc(d.kind)}${d.date ? " &middot; " + esc(d.date) : ""}</p>
      <div class="docpair">
        <figure class="docimg">
          <a href="${esc(d.file)}" target="_blank" rel="noopener">
            <img src="${esc(d.file)}" alt="${esc(d.title)}" loading="lazy"></a>
          <figcaption>Open full size to read the original</figcaption>
        </figure>
        <div class="docbody">
          ${d.shows.map(p => `<p>${esc(p)}</p>`).join("")}
          ${d.rows.length ? `<h3 class="spechead">Transcription</h3>
            <dl class="specgrid">${d.rows.map(([k, v]) =>
              `<div class="specrow"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
            : `<p class="docnone">This sheet carries no fields of its own to transcribe &mdash; it is
               here for what it proves about another one.</p>`}
          <p class="docsrc"><b>Source.</b> ${esc(d.src)}</p>
        </div>
      </div>
    </section>`).join("")}`;
}

function pageAsk() {
  const un = ALBUM.filter(ph => !(ph.subjects || []).length);
  /* A drawn mark for each run of questions, from the research-tools set. Matched on
     what the section is about; anything unmatched gets the magnifying glass. */
  const ASKMARK = [
    [/living|occupation|work/i,        "img/finishing/icons/factory.svg"],
    [/wedding|marriage|face/i,         "img/finishing/icons/photo-placeholder.svg"],
    [/mother|grandmother|child|born/i, "img/finishing/icons/birth-leaf.svg"],
    [/school|yearbook/i,               "img/finishing/icons/bookmark.svg"],
    [/house|street|address|lived/i,    "img/finishing/icons/residence-key.svg"],
    [/died|death|grave|buried/i,       "img/icons/icon-headstone.svg"],
    [/ireland|germany|came|crossed/i,  "img/finishing/icons/travel-trunk.svg"]
  ];
  const askMark = h => (ASKMARK.find(([re]) => re.test(h)) || [, "img/finishing/icons/search.svg"])[1];
  const blocks = ASKS.map(sec => `<section class="askblk">
    <h2><img src="${askMark(sec.h)}" alt="">${esc(sec.h)}</h2>${
    sec.q.map(([q, ctx]) => `<div class="askq"><p class="qq">${esc(q)}</p>
      <p class="qc">${esc(ctx)}</p></div>`).join("")}</section>`).join("");
  return `<div class="phead"><div class="tx"><h1>What we still don’t know</h1>
    <p class="lede asklede">Things the records could not settle, and that somebody still living may know.
    Nothing here is a test: a &ldquo;no idea&rdquo; is a useful answer, and so is correcting something
    the archive has got wrong.</p></div></div>
    <hr class="rule">${blocks}
    <section class="askblk"><h2>Photographs with nobody named</h2>
    <p class="qc" style="margin-bottom:18px">${un.length ? `${un.length} of the ${ALBUM.length} photographs have
    no one identified in them. Any name at all narrows the rest \u2014 a face, a house, a car, a church hall.`
    : `None. On 26 December 2026 the last of the ${ALBUM.length} photographs was named, and every one of them now
    has at least one person identified in it. Individual faces are still open inside the group pictures, and those
    are marked on each photograph's own page.`}</p>
    <div class="askgrid">${un.map(ph => `<button class="askph" data-xitem="${esc(ph.file)}">
      <img src="${esc(ph.file)}" alt="${esc(ph.title)}" loading="lazy">
      <span>${esc(ph.title)}</span></button>`).join("")}</div></section>
    ${provenance()}`;
}

/* A register of where everything came from, and of what rests on one person's
   word. Built from the photograph records themselves, so it cannot drift. */
function provenance() {
  const byRule = {};
  ALBUM.forEach(ph => { const k = ph.src || "Source not recorded";
    (byRule[k] = byRule[k] || []).push(ph); });
  const srcRows = Object.keys(byRule).sort().map(k =>
    `<div class="provrow"><dt>${esc(k)}</dt><dd>${byRule[k].length} photograph${
      byRule[k].length === 1 ? "" : "s"}</dd></div>`).join("");

  const named = ALBUM.filter(ph => (ph.subjects || []).length);
  const open = ALBUM.length - named.length;
  const tentative = ALBUM.filter(ph => /tentative|guess|not yet|unconfirmed|probable|awaiting/i.test(ph.idstatus || ""));

  const saidRows = SAID.map(([when, what, note]) =>
    `<div class="saidrow"><p class="saidh">${esc(what)}
      <span class="saidw">${esc(when)}</span></p>
      <p class="qc">${esc(note)}</p></div>`).join("");

  return `<section class="askblk provblk"><h2>Where this comes from</h2>
    <p class="qc" style="margin-bottom:16px">Every photograph in the archive, grouped by how it reached it.
    None was found online; all of them are family-held.</p>
    <dl class="provgrid">${srcRows}</dl>
    <p class="qc"><b>${named.length}</b> of the ${ALBUM.length} photographs have at least one person named;
    <b>${open}</b> have nobody. <b>${tentative.length}</b> carry an identification that is partial, probable
    or explicitly tentative, and each says so on its own page.</p>

    <h3 class="spechead">What rests on Colleen&rsquo;s word</h3>
    <p class="specnote">Said in conversation, not read from a record. Listed so that it can be checked,
    corrected, or one day confirmed.</p>
    ${saidRows}</section>`;
}

/* ---------------- render + events ---------------- */
const main = document.getElementById("main");
function render() {
  main.innerHTML = S.page === "news" ? pageNews() : S.page === "home" ? pageHome() : S.page === "tree" ? pageTree() : S.page === "book" ? pageBook()
    : S.page === "docs" ? pageDocs()
    : S.page === "photos" ? pagePhotos() : S.page === "exhibit" ? pageExhibit() : S.page === "ask" ? pageAsk() : pagePlaces();
  document.querySelectorAll("nav.main button").forEach(b => {
    if (b.dataset.page === S.page) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  if (S.page === "book" && S.chapter !== null) { inlineJourneySVGs(main); applyPalette(main, S.pal); }
  if (S.page === "tree" && S.fitPending) { S.fitPending = false; fit(); }
  if (S.page === "tree") centreChart();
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
  centreChart();
}
/* A pedigree is drawn with the chosen person in the middle. On a narrow screen the
   chart is wider than the window and scrolls, so without this it opens showing the
   far left and the person you actually picked is off the right-hand edge. */
function centreChart() {
  const sc = document.getElementById("scroller");
  if (!sc) return;
  const over = sc.scrollWidth - sc.clientWidth;
  if (over > 2) sc.scrollLeft = Math.round(over / 2);
}

document.addEventListener("click", e => {
  const t = e.target;
  const nav = t.closest("nav.main button") || t.closest("button.door");
  if (nav) { S.page = nav.dataset.page; if (S.page === "book") S.chapter = null;
    if (S.page === "exhibit") { S.xcoll = null; S.xitem = null; } render(); window.scrollTo(0, 0); return; }
  if (t.closest("#home")) { e.preventDefault(); S.page = "home"; render(); window.scrollTo(0, 0); return; }

  const af = t.closest("[data-arbform]");
  if (af) { S.arbform = af.dataset.arbform; render(); return; }
  const as = t.closest("[data-arbseason]");
  if (as) { S.arbseason = as.dataset.arbseason || null; render(); return; }
  /* The sign-up button: gather what was typed and hand it to the person's own
     email program. Nothing leaves the page except through their mail client. */
  const su = t.closest("[data-susend]");
  if (su) {
    const box = su.closest("[data-signup]");
    const val = sel => { const n = box && box.querySelector(`[data-su="${sel}"]`); return n ? n.value.trim() : ""; };
    const email = val("email"), phone = val("phone");
    if (!email && !phone) {
      e.preventDefault();
      const first = box && box.querySelector("[data-su]");
      if (first) first.focus();
      return;
    }
    const lines = ["Please add me to the list for the family archive.", ""];
    if (email) lines.push("Email: " + email);
    if (phone) lines.push("Mobile: " + phone);
    lines.push("", "(Sent from the archive's What's new page.)");
    su.setAttribute("href", "mailto:" + encodeURIComponent(CONTACT)
      + "?subject=" + encodeURIComponent("Please add me to the family archive list")
      + "&body=" + encodeURIComponent(lines.join("\n")));
    return;
  }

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

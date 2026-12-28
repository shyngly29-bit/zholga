// Маршрут прямо на телефоне: дороги области лежат в data/roads.json, сторонний сервис не нужен.
const R = Math.PI / 180;
export const metres = (a, b) => 6371000 * Math.hypot((b.lat - a.lat) * R, (b.lon - a.lon) * R * Math.cos((a.lat + b.lat) / 2 * R));
export function project(p, a, b) { // ближайшая точка отрезка: [метры, доля]
  const c = Math.cos(p.lat * R), ax = (a.lon - p.lon) * c, ay = a.lat - p.lat, dx = (b.lon - a.lon) * c, dy = b.lat - a.lat, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L)) : 0; return [Math.hypot(ax + t * dx, ay + t * dy) * 111320, t];
}
export const bearing = (a, b) => (Math.atan2((b.lon - a.lon) * Math.cos(a.lat * R), b.lat - a.lat) / R + 360) % 360;
class Heap { constructor() { this.a = [] } push(k, v) { const a = this.a; let i = a.length; a.push([k, v]); while (i) { const p = (i - 1) >> 1; if (a[p][0] <= k) break; a[i] = a[p]; i = p } a[i] = [k, v] }
  pop() { const a = this.a, r = a[0], x = a.pop(); if (a.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[c][0] >= x[0]) break; a[i] = a[c]; i = c } a[i] = x } return r } get size() { return this.a.length } }
export class Graph {
  constructor(d) {
    this.names = d.names; this.n = []; let la = 0, lo = 0; for (let i = 0; i < d.nodes.length; i += 2) { la += d.nodes[i]; lo += d.nodes[i + 1]; this.n.push({ lat: la / 1e5, lon: lo / 1e5 }) }
    this.e = d.edges; this.adj = this.n.map(() => []); this.grid = new Map(); this.e.forEach((e, i) => { this.adj[e[0]].push(i); if (!e[4]) this.adj[e[1]].push(i);
      const g = this.geo(i), seen = new Set(); for (let j = 1; j < g.length; j++) { const n = Math.ceil(metres(g[j - 1], g[j]) / 700) || 1; for (let k = 0; k <= n; k++) { const c = this.cell(g[j - 1].lat + (g[j].lat - g[j - 1].lat) * k / n, g[j - 1].lon + (g[j].lon - g[j - 1].lon) * k / n); if (!seen.has(c)) { seen.add(c); this.grid.has(c) ? this.grid.get(c).push(i) : this.grid.set(c, [i]) } } } });
  }
  cell(la, lo) { return Math.floor(la * 100) * 100000 + Math.floor(lo * 100) }
  geo(i) { const e = this.e[i], r = [this.n[e[0]]]; let { lat, lon } = r[0], a = Math.round(lat * 1e5), o = Math.round(lon * 1e5); for (let j = 0; j < e[6].length; j += 2) { a += e[6][j]; o += e[6][j + 1]; r.push({ lat: a / 1e5, lon: o / 1e5 }) } r.push(this.n[e[1]]); return r }
  snap(p) { // ближайшая дорога: участок и доля пути по нему
    let best = null; for (const w of [1, 3, 8]) { const seen = new Set(); for (let y = -w; y <= w; y++) for (let x = -w; x <= w; x++) for (const i of this.grid.get(this.cell(p.lat + y / 100, p.lon + x / 100)) || []) { if (seen.has(i)) continue; seen.add(i); const g = this.geo(i); let run = 0; const seg = []; for (let j = 1; j < g.length; j++) seg.push(metres(g[j - 1], g[j])); const tot = seg.reduce((a, b) => a + b, 0) || 1; for (let j = 1; j < g.length; j++) { const [d, t] = project(p, g[j - 1], g[j]); if (!best || d < best.d) best = { d, i, j, f: (run + seg[j - 1] * t) / tot, pt: { lat: g[j - 1].lat + (g[j].lat - g[j - 1].lat) * t, lon: g[j - 1].lon + (g[j].lon - g[j - 1].lon) * t } }; run += seg[j - 1] } } if (best) return best } return null;
  }
  cost(e) { return e[2] / (e[3] / 3.6) }
  run(s, goal) {
    const D = new Float64Array(this.n.length).fill(Infinity), P = new Int32Array(this.n.length).fill(-1), h = new Heap(), e = this.e[s.i], c = this.cost(e);
    const est = i => goal ? metres(this.n[i], goal.pt) / 27.8 : 0, put = (n, d, p) => { if (d < D[n]) { D[n] = d; P[n] = p; h.push(d + est(n), n) } };
    put(e[1], c * (1 - s.f), s.i); if (!e[4]) put(e[0], c * s.f, s.i);
    const ge = goal && this.e[goal.i], gc = goal && this.cost(ge); let best = Infinity, end = -1; const done = new Uint8Array(this.n.length);
    while (h.size) { const [k, n] = h.pop(); if (k >= best) break; if (done[n]) continue; done[n] = 1;
      if (goal) { if (n === ge[0]) { const x = D[n] + gc * goal.f; if (x < best) { best = x; end = n } } if (n === ge[1] && !ge[4]) { const x = D[n] + gc * (1 - goal.f); if (x < best) { best = x; end = n } } }
      for (const i of this.adj[n]) { const x = this.e[i], m = x[0] === n ? x[1] : x[0]; put(m, D[n] + this.cost(x), i) } }
    return { D, P, best, end };
  }
  all(p) { const s = this.snap(p), { P, D } = this.run(s), km = new Float64Array(this.n.length).fill(Infinity), e = this.e[s.i];
    [...D.keys()].filter(i => D[i] < Infinity).sort((a, b) => D[a] - D[b]).forEach(i => { const x = this.e[P[i]], q = x[0] === i ? x[1] : x[0]; km[i] = P[i] === s.i ? x[2] * (i === e[1] ? 1 - s.f : s.f) : km[q] + x[2] }); return km }
  kmFrom(km, p) { const g = this.snap(p); if (!g || g.d > 6000) return Infinity; const e = this.e[g.i]; return Math.min(km[e[0]] + e[2] * g.f, km[e[1]] + e[2] * (1 - g.f)) / 1000 }
  route(a, b) { // {pts, m, s, turns:[{at, type, name}]}
    const s = this.snap(a), g = this.snap(b); if (!s || !g || s.d > 15000 || g.d > 15000) return null; const cut = (i, f0, f1) => { let G = this.geo(i), rev = f0 > f1; if (rev) { G = G.reverse(); f0 = 1 - f0; f1 = 1 - f1 } const seg = G.slice(1).map((p, j) => metres(G[j], p)), tot = seg.reduce((x, y) => x + y, 0) || 1, at = f => { let r = f * tot; for (let j = 0; j < seg.length; j++) { if (r <= seg[j] || j === seg.length - 1) { const t = seg[j] ? Math.min(1, r / seg[j]) : 0; return [j, { lat: G[j].lat + (G[j + 1].lat - G[j].lat) * t, lon: G[j].lon + (G[j + 1].lon - G[j].lon) * t }] } r -= seg[j] } }; const [j0, p0] = at(f0), [j1, p1] = at(f1); return [p0, ...G.slice(j0 + 1, j1 + 1), p1] };
    let parts; if (s.i === g.i && (!this.e[s.i][4] || g.f >= s.f)) { const e = this.e[s.i], d = Math.abs(g.f - s.f); parts = [{ i: s.i, p: cut(s.i, s.f, g.f), m: e[2] * d, s: this.cost(e) * d }] }
    else { const { P, best, end } = this.run(s, g); if (end < 0) return null; const e1 = this.e[g.i], last = end === e1[0], f = last ? g.f : 1 - g.f; parts = [{ i: g.i, p: cut(g.i, last ? 0 : 1, g.f), m: e1[2] * f, s: this.cost(e1) * f }]; let n = end, guard = 0;
      while (guard++ < 1e5) { const i = P[n], e = this.e[i], fw = e[1] === n; if (i === s.i) { const d = fw ? 1 - s.f : s.f; parts.unshift({ i, p: cut(i, s.f, fw ? 1 : 0), m: e[2] * d, s: this.cost(e) * d }); break } parts.unshift({ i, p: cut(i, fw ? 0 : 1, fw ? 1 : 0), m: e[2], s: this.cost(e) }); n = fw ? e[0] : e[1] } }
    const pts = [], turns = []; let m = 0, sec = 0; parts.forEach((x, k) => { if (k) { const a = parts[k - 1].p, b = x.p, A = this.dir(a, true), B = this.dir(b, false); if (A !== null && B !== null) { const d = ((B - A + 540) % 360) - 180, fork = this.adj[this.common(parts[k - 1].i, x.i)]?.length > 2; if (Math.abs(d) > 38 && fork) turns.push({ at: m, type: Math.abs(d) > 150 ? 'u' : d > 0 ? 'r' : 'l', name: this.names[this.e[x.i][5]] }) } } x.p.forEach((p, j) => { if (!k || j) pts.push(p) }); m += x.m; sec += x.s });
    return { pts, m, s: sec, turns, off: s.d };
  }
  common(i, j) { const a = this.e[i], b = this.e[j]; return a[0] === b[0] || a[0] === b[1] ? a[0] : a[1] }
  dir(p, end) { const l = end ? p.slice().reverse() : p; for (let i = 1; i < l.length; i++) if (metres(l[0], l[i]) > 12 || i === l.length - 1) { if (metres(l[0], l[i]) < 1) return null; return end ? bearing(l[i], l[0]) : bearing(l[0], l[i]) } return null }
}
let g; export const graph = () => g ??= fetch(new URL('../data/roads.json', import.meta.url)).then(r => { if (!r.ok) throw 0; return r.json() }).then(d => new Graph(d)).catch(e => { g = null; throw new Error('net') });
// Где машина на маршруте: пройдено, осталось, следующий поворот, насколько съехал.
export function progress(r, p) { let best = 1e9, at = 0, run = 0, pt = r.pts[0], hd = 0; for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], L = metres(a, b), [d, t] = project(p, a, b); if (d < best) { best = d; at = run + L * t; pt = { lat: a.lat + (b.lat - a.lat) * t, lon: a.lon + (b.lon - a.lon) * t }; hd = bearing(a, b) } run += L } const k = r.m / (run || 1), left = Math.max(0, r.m - at * k), turn = r.turns.find(x => x.at > at * k + 8); return { off: best, left, sec: r.s * left / (r.m || 1), pt, hd, turn, toTurn: turn ? turn.at - at * k : left } }

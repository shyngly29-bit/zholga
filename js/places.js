// Поиск адреса: посёлок → улица → дом. Дома из OpenStreetMap, своей базы и решения акима района (номера без точки); точку один раз ставит пассажир.
import { HOME, SPOTS, TOWNS, loadTowns, latin } from './data.js'; import { $, esc, t, nm, ic, on, overlay, rpc, guard, toast, geo, lang } from './core.js'; import { metres, project } from './route.js';
const cache = new Map(); export const forget = id => cache.delete(id);
export const norm = s => s.toLowerCase().replace(/[әғқңөұүһіё]/g, c => ({ ә: 'а', ғ: 'г', қ: 'к', ң: 'н', ө: 'о', ұ: 'у', ү: 'у', һ: 'х', і: 'и', ё: 'е' }[c])).replace(/ы/g, 'и').replace(/(^|\s)(улица|ул\.?|кошеси|к-си|проспект|пр\.?|дангили|переулок|микрорайон|мкр\.?|икшамаудани)(?=\s|$)/g, ' ').replace(/[.,«»"]/g, ' ').replace(/\s+/g, ' ').trim();
// Сравнение без учёта окончаний и раскладки: «Абилкайыр хана», «Әбілқайыр хан», «Abilkaiyr khan» — одна улица
const skel = s => latin(norm(s.replace(/-/g, ' '))).toLowerCase().replace(/\b(street|st|avenue|ave)\b/g, '').replace(/kh/g, 'h').replace(/zh/g, 'j').replace(/q/g, 'k').replace(/y/g, 'i').replace(/i+/g, 'i').trim();
export const like = (name, q) => { const K = skel(name).split(/\s+/).filter(Boolean); return skel(q).split(/\s+/).filter(Boolean).every(w => K.some(k => k.includes(w) || k.length > 2 && w.length - k.length < 3 && w.startsWith(k))) };
export function streets(tw) {
  if (!cache.has(tw.id)) cache.set(tw.id, Promise.all([tw.f ? fetch(new URL(`../data/addr/${tw.id}.json`, import.meta.url)).then(r => r.json()) : [], rpc('taxi_addr', { town: tw.id }).catch(() => [])]).then(([l, own]) => {
    const S = l.map(s => ({ n: s.k && lang === 'kk' ? s.k : s.k && lang === 'en' ? latin(s.n.replace(/^улица /, '')) : s.n, c: s.n, all: [s.n, s.k, ...(s.o || [])].filter(Boolean), k: norm(s.n), h: [...s.h.map(([n, a, o]) => ({ n, lat: tw.lat + a / 1e5, lon: tw.lon + o / 1e5 })), ...(s.r || []).map(n => ({ n }))], g: s.g.map(g => g.map(([a, o]) => ({ lat: tw.lat + a / 1e5, lon: tw.lon + o / 1e5 }))) }));
    for (const [st, n, lat, lon, id] of own) { let s = S.find(x => x.n === st || x.c === st) || S.find(x => x.all.some(a => norm(a) === norm(st))); if (!s) S.push(s = { n: st, c: st, all: [st], k: norm(st), h: [], g: [] }); const was = s.h.find(h => h.n === n); if (!was) s.h.push({ n, lat, lon, id }); else if (was.lat == null) Object.assign(was, { lat, lon, id }) }
    S.forEach(s => s.h.sort((a, b) => parseInt(a.n) - parseInt(b.n) || a.n.localeCompare(b.n, 'ru', { numeric: true }))); return S.sort((a, b) => a.n.localeCompare(b.n)) }).catch(e => { cache.delete(tw.id); throw e }));
  return cache.get(tw.id);
}
const mid = s => { const g = s.g.slice().sort((a, b) => b.length - a.length)[0]; const l = s.h.filter(x => x.lat != null); return g?.length === 2 ? { lat: (g[0].lat + g[1].lat) / 2, lon: (g[0].lon + g[1].lon) / 2 } : g ? g[g.length >> 1] : l[l.length >> 1] };
// где примерно искать дом: между соседними известными номерами вдоль улицы, иначе середина улицы
const onLine = (s, p) => { let b = [300, p]; for (const g of s.g) for (let i = 1; i < g.length; i++) { const [d, q] = [project(p, g[i - 1], g[i])[0], foot(p, g[i - 1], g[i])]; if (d < b[0]) b = [d, q] } return b[1] };
const foot = (p, a, b) => { const c = Math.cos(p.lat * Math.PI / 180), x = (b.lon - a.lon) * c, y = b.lat - a.lat, k = Math.max(0, Math.min(1, ((p.lon - a.lon) * c * x + (p.lat - a.lat) * y) / (x * x + y * y || 1))); return { lat: a.lat + y * k, lon: a.lon + (b.lon - a.lon) * k } };
export const hint = (s, n) => {
  const k = parseInt(n), all = []; for (const h of s.h) if (h.lat != null && !all.some(x => x.k === parseInt(h.n))) all.push({ k: parseInt(h.n), lat: h.lat, lon: h.lon }); all.sort((a, b) => a.k - b.k);
  const side = all.filter(x => (x.k - k) % 2 === 0), l = side.length > 1 ? side : all; // чётные и нечётные номера идут по разным сторонам
  const same = l.find(x => x.k === k); if (same) return same; if (!l.length) return mid(s);
  if (l.length < 2) return Math.abs(l[0].k - k) <= 4 ? l[0] : mid(s);
  const i = l.findIndex(x => x.k > k), [a, b] = i > 0 ? [l[i - 1], l[i]] : [l[0], l.at(-1)], r = (k - a.k) / (b.k - a.k), out = Math.max(a.k - k, k - b.k); if (out > Math.max(6, b.k - a.k)) return mid(s);
  return onLine(s, { lat: a.lat + (b.lat - a.lat) * r, lon: a.lon + (b.lon - a.lon) * r });
};
const item = (s, x) => x.lat != null ? { addr: s.n + ', ' + x.n, lat: x.lat, lon: x.lon } : { ask: true, pin: hint(s, x.n), street: s.n, house: x.n };
export const townAt = p => TOWNS.reduce((b, x) => { const d = metres(p, x); return d < b[0] ? [d, x] : b }, [12000, HOME])[1];
export function describe(S, p, tw) {
  let h = [30], s = [90], k = [60]; for (const x of S) { for (const y of x.h) if (y.lat != null) { const d = metres(p, y); if (d < h[0]) h = [d, x, y] } for (const g of x.g) for (let i = 1; i < g.length; i++) { const d = project(p, g[i - 1], g[i])[0]; if (d < s[0]) s = [d, x] } }
  if (tw.id === HOME.id) for (const x of SPOTS) { const d = metres(p, x); if (d < k[0]) k = [d, x] }
  return { street: (h[1] || s[1])?.n || '', house: h[2]?.n || '', spot: k[1] ? nm(k[1]) : '' };
}
const HOUSE = /^(.*?)[\s,]+(\d{1,4}\s?[a-zа-яәіңғүұқөһ]?(?:\/\d{1,3}[a-zа-я]?)?)$/i, okHouse = h => /^\d{1,4}\s?[a-zа-яәіңғүұқөһ]?(\/\d{1,3}[a-zа-я]?)?$/i.test(h);

/* Экран выбора. opt: {title, town, map, shops, whole, any}; done({town, addr, lat, lon, learn}) */
export async function pickPlace(opt, done) {
  await loadTowns().catch(() => {}); let tw = opt.town || null, S = [];
  const o = overlay(esc(opt.title), '<div class="find"></div><div class="list"></div>'), F = $('.find', o), R = $('.list', o), fin = p => { o.shut(); done(p) };
  const row = (a, i, b, s = '') => `<button data-act="${a}" data-i="${i}"><b>${esc(b)}</b>${s ? `<small>${s}</small>` : ''}</button>`;
  let L = [];
  function townStage() {
    F.innerHTML = `<input class="in" id="q" placeholder="${t('searchV')}" aria-label="${t('searchV')}" autocomplete="off">`;
    const all = [HOME, ...TOWNS.filter(x => x.own && x.id !== HOME.id).sort((a, b) => a.km - b.km), ...TOWNS.filter(x => !x.own).sort((a, b) => b.pop - a.pop)], base = opt.big ? [HOME, ...all.filter(x => !x.own && x.pop > 5000), ...all.filter(x => x.own && x.id !== HOME.id)] : [...all.filter(x => x.own), ...all.filter(x => !x.own && x.pop > 5000)];
    const draw = () => { const q = norm($('#q', o).value); L = (q ? all.filter(x => like(x.kk + ' ' + x.ru + ' ' + x.en, q)) : base).slice(0, 80); R.innerHTML = L.map((x, i) => row('town', i, nm(x), x.km ? x.km + ' ' + t('km') : '')).join('') || `<p class="empty">${t('empty')}</p>` };
    $('#q', o).oninput = draw; draw();
  }
  async function addrStage() {
    F.innerHTML = `<button class="townbar" data-act="retown"><span><small>${t('town')}</small><b>${esc(nm(tw))}</b></span><em>${t('change')}</em></button><input class="in" id="q" placeholder="${t('typeHouse')}" aria-label="${t('typeHouse')}" autocomplete="off"><div class="row"><button class="btn soft" data-act="onmap">${ic('pin')}${t('onMap')}</button><button class="btn soft" data-act="gps">${ic('gps')}${t('here')}</button></div>`;
    const spots = tw.id === HOME.id ? SPOTS.slice().sort((a, b) => opt.shops ? (b.shop || 0) - (a.shop || 0) : 0) : [];
    const draw = () => {
      const q = $('#q', o).value.trim(), m = q.match(HOUSE), hn = m ? m[2].toLowerCase().replace(/\s/g, '') : '', f = norm(m ? m[1] : q); let h = ''; L = []; const add = (x, b, s) => { L.push(x); h += row('sel', L.length - 1, b, s) };
      if (!q) { if (opt.any) add({ addr: t('anyShop') }, t('anyShop')); if (opt.whole) add({ addr: '', lat: tw.lat, lon: tw.lon }, nm(tw), t('noAddr')) }
      if (!m) spots.filter(x => !f || like(x.kk + ' ' + x.ru + ' ' + x.en, f)).slice(0, q ? 8 : 30).forEach(x => add({ addr: nm(x), lat: x.lat, lon: x.lon }, nm(x)));
      const st = S.filter(s => f && s.all.some(a => like(a, f)) || !q).sort((a, b) => f ? (a.k.indexOf(f) + 1 || 99) - (b.k.indexOf(f) + 1 || 99) : 0).slice(0, m ? 6 : 60);
      for (const s of st) { if (m) { const hit = s.h.filter(x => x.n.toLowerCase().replace(/\s/g, '').startsWith(hn)).slice(0, 6); hit.forEach(x => add(item(s, x), s.n + ', ' + x.n)); if (!hit.some(x => x.n.toLowerCase().replace(/\s/g, '') === hn)) add({ ask: true, pin: hint(s, m[2]), street: s.n, house: m[2] }, s.n + ', ' + m[2], t('pinHouse')) }
        else { L.push({ st: s }); h += row('street', L.length - 1, s.n, s.h.length ? t('houses', { n: s.h.length }) : '') } }
      if (q) add({ addr: q }, q, t('useText')); R.innerHTML = h;
    };
    $('#q', o).oninput = draw; draw(); try { S = await streets(tw); if (o.isConnected && $('.townbar', o)) draw() } catch {}
  }
  const pin = (at, x = {}) => pinMode(opt.map, tw, S, at, x, p => fin({ town: tw, ...p }));
  on(o, { town: b => { tw = L[b.dataset.i]; S = []; addrStage() }, retown: () => townStage(), street: b => { const q = $('#q', o); q.value = L[b.dataset.i].st.n + ' '; q.focus(); const s = L[b.dataset.i].st; L = []; R.scrollTop = 0; R.innerHTML = s.h.length ? `<div class="nums">${s.h.map((x, i) => { L.push(item(s, x)); return `<button data-act="sel" data-i="${i}" aria-label="${esc(s.n + ', ' + x.n)}">${esc(x.n)}</button>` }).join('')}</div>` : `<p class="empty">${t('typeHouse')}</p>`; L.length || (L = []) },
    sel: b => { const x = L[b.dataset.i]; x.ask ? pin(x.pin || tw, x) : fin({ town: tw, addr: x.addr, lat: x.lat, lon: x.lon }) }, onmap: () => pin(tw),
    gps: b => guard(b, async () => { const p = await geo(); if (!p) return toast(t('geoFail')); tw = townAt(p); S = await streets(tw).catch(() => []); pin(p) }) });
  tw ? addrStage() : townStage();
}
export function pinMode(map, tw, S, at, x, done) {
  const o = overlay(null, `<div class="cross">${ic('pin')}</div><div class="pinbar"><p class="mut">${t(x.ask ? 'pinOnce' : 'movePin')}</p><div class="line"><b id="lab"></b><input class="in" id="hn" maxlength="9" placeholder="${t('house')}" aria-label="${t('house')}" value="${esc(x.house || '')}"></div><div class="row">${x.ask ? `<button class="btn soft" data-act="skip">${t('noMap')}</button>` : `<button class="btn ghost" data-act="shut">${t('close')}</button>`}<button class="btn" data-act="ok">${t('confirmPoint')}</button></div></div>`, { cls: 'clear', end: () => { document.body.classList.remove('picking'); map.off('moveend', mv); map.off('dragstart', drag); map.invalidateSize(); map.fire('unpick') } });
  document.body.classList.add('picking'); map.invalidateSize(); map.setView([at.lat, at.lon], x.ask && !x.pin ? 15 : 18, { animate: false }); let moved = false; const drag = () => { moved = true }; map.on('dragstart', drag);
  // без точки: адрес словами, для цены и маршрута хватает середины улицы
  const skip = () => { const h = $('#hn', o).value.trim(); o.shut(); done({ addr: x.street + (h ? ', ' + h : '') + (x.pin ? ' (' + t('approx') + ')' : ''), ...(x.pin ? { lat: +x.pin.lat.toFixed(5), lon: +x.pin.lon.toFixed(5) } : {}) }) };
  let d = {}, typed = !!x.house; $('#hn', o).oninput = () => { typed = true };
  const mv = () => { const c = map.getCenter(); d = describe(S, { lat: c.lat, lon: c.lng }, tw); if (x.street) d.street = x.street; $('#lab', o).textContent = d.street || d.spot || t('point'); if (!typed) $('#hn', o).value = d.house }; map.on('moveend', mv); mv();
  on(o, { skip, ok: () => { if (x.ask && !moved) return x.pin ? skip() : toast(t('pinOnce')); const c = map.getCenter(), h = $('#hn', o).value.trim(), good = d.street && okHouse(h), known = good && S.some(s => s.n === d.street && s.h.some(y => y.lat != null && y.n.toLowerCase() === h.toLowerCase())); const p = { lat: +c.lat.toFixed(5), lon: +c.lng.toFixed(5), addr: d.street ? d.street + (h ? ', ' + h : d.spot ? ' (' + d.spot + ')' : '') : d.spot ? t('near', { n: d.spot }) : t('point') + (h ? ', ' + h : ''), street: d.street, house: h }; if (good && !known) p.learn = { town: tw.id, street: S.find(s => s.n === d.street)?.c || d.street, house: h.toUpperCase().replace(/\s/g, '') }; o.shut(); done(p) } });
}

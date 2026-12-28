import { carText, COLORS } from './cars.js'; import { HOME, TOWNS, loadTowns } from './data.js'; import { $, esc, t, tg, store, rpc, login, toast, guard, poll, money, nm, when, localISO, ic, callRow, route, langBtn, brand, setBack, start, on, ask, buzz, requestPhone, showPhone, loc, overlay, closeAll, notice, chat, receipt, geo, seatRow, is, glass } from './core.js';
import { pickPlace, forget } from './places.js'; import { makeMap, Live } from './live.js'; import { graph } from './route.js';

const map = makeMap('map'), live = new Live(map), sheet = $('#sheet');
const blank = () => ({ svc: 'taxi', area: 'village', from: null, to: null, price: 500, touched: false, seats: 1, later: false, at: '', shared: false, note: '', sub: 'trips', items: '', budget: 5000, phone: '', more: false });
let F = blank(); try { Object.assign(F, JSON.parse(store.get('draft') || '{}')) } catch {} F.at = ''; F.later = false;
let S = null, cfg = { village_price: 500, per_km: 80, base_km: 3, seat_share: .25, shop_price: 700, dispatcher: '' }, trips = [], way = null, view = 'menu', drawn = '', last = '', snap = null, first = true, refresh = () => {}, dir = '', ckey = null, stars = {};
const kind = () => F.svc === 'taxi' ? F.area : F.svc, act = () => S?.orders || [], books = () => S?.bookings || [];

/* ---------- форма ---------- */
const txt = p => { if (!p) return ''; const big = p.town.id !== HOME.id || ['district', 'city'].includes(kind()); return big ? nm(p.town) + (p.addr ? ', ' + p.addr : '') : p.addr };
async function measure() { // настоящая длина дороги, а не прямая
  way = null; const { from: a, to: b } = F; if (!a?.lat || !b?.lat) return; const g = await graph().catch(() => null), r = g?.route(a, b); if (F.from === a && F.to === b) { way = r ? { r, km: r.m / 1000, min: Math.max(1, Math.round(r.s / 60)) } : null; set() }
}
function suggest() {
  const base = F.svc === 'shop' ? +cfg.shop_price : +cfg.village_price, k = way?.km ?? (F.from && F.to && F.from.town.id !== F.to.town.id ? Math.abs((F.from.town.km || 0) - (F.to.town.km || 0)) : 0);
  const full = base + Math.max(0, k - cfg.base_km) * cfg.per_km, part = F.shared && ['district', 'city'].includes(kind()) ? cfg.seat_share * F.seats : 1; return Math.max(base, Math.ceil(full * part / 50) * 50);
}
const reprice = () => { if (!F.touched) F.price = suggest() }, step = () => F.price >= 3000 ? 500 : 50;
const save = () => store.set('draft', JSON.stringify(F));
const seg = (a, cur, list) => `<div class="seg" role="group">${list.map(([k, l]) => `<button data-act="${a}" data-v="${k}" aria-pressed="${k === cur}">${l}</button>`).join('')}</div>`;
const place = (k, l) => `<button class="place ${k === 'from' ? 'a' : 'b'}" data-act="pick" data-v="${k}"><small>${l}</small><b class="${F[k] ? '' : 'mut'}">${F[k] ? esc(txt(F[k])) : t('pick')}</b></button>`;
const stepper = (a, v, x = '') => `<div class="step"><button data-act="${a}" data-d="-1" ${x} aria-label="−">−</button><output>${v}</output><button data-act="${a}" data-d="1" ${x} aria-label="+">+</button></div>`;
const cash = (id, l, v, hint = '') => `<div class="pricebox"><label for="${id}">${l}<small>${hint}</small></label><div class="step big"><button data-act="cash" data-k="${id}" data-d="-1" aria-label="−">−</button><input id="${id}" inputmode="numeric" value="${v}" maxlength="6"><button data-act="cash" data-k="${id}" data-d="1" aria-label="+">+</button></div></div>`;
const SVC = [['taxi', 'taxi', 'svcTaxi'], ['city', 'route', 'svcCity'], ['delivery', 'box', 'svcDelivery'], ['shop', 'cart', 'svcShop']];
const top = x => `<header class="top0">${x}<span>${langBtn()}<button class="round" data-act="profile" aria-label="${t('profile')}">${ic('user')}${S?.support ? '<b class="dot"></b>' : ''}</button></span></header>`;
const mine = () => { const n = act().length + books().length; return n ? `<button class="mine" data-act="mine">${t('myOrders')} <b>${n}</b></button>` : '' };
// меню: сначала человек выбирает, что ему нужно, форма открывается следующим экраном
const menuHTML = () => top(`<div>${brand}<small>${esc(nm(HOME))}<br>${S?.online ? t('onlineN', { n: S.online }) : t('online0')}</small></div>`) + mine() + `<h2 class="ask0">${t('whatNeed')}</h2><nav class="cats">${SVC.map(([v, i, l]) => `<button class="lg" data-act="svc" data-v="${v}">${ic(i)}<span><b>${t(l)}</b><small>${t(l + 'H')}</small></span></button>`).join('')}</nav>`;
function formHTML() {
  const k = kind(), road = k === 'district' || k === 'city';
  let h = top(`<button class="round" data-act="menu" aria-label="${t('back')}">${ic('back')}</button><h1>${t(SVC.find(x => x[0] === F.svc)[2])}</h1>`) + mine();
  if (F.svc === 'taxi') h += seg('area', F.area, [['village', t('village')], ['district', t('inDistrict')]]);
  if (F.svc === 'city') { h += seg('sub', F.sub, [['trips', t('shared')], ['own', t('own')]]); if (F.sub === 'trips') return h + tripsHTML() }
  h += `<div class="places">${place('from', t(k === 'shop' ? 'fromShop' : k === 'delivery' ? 'pickFrom' : 'from'))}${place('to', t(k === 'shop' || k === 'delivery' ? 'toHome' : 'to'))}${k === 'shop' ? '' : `<button class="swap" data-act="swap" aria-label="⇅">${ic('swap')}</button>`}</div>`;
  if (way) h += `<small class="way">${t('aboutWay', { k: way.km.toFixed(way.km < 10 ? 1 : 0).replace('.', ','), m: way.min })}</small>`;
  if (k === 'shop' || k === 'delivery') h += `<label class="fld">${t(k === 'shop' ? 'list' : 'what')}<textarea class="in" id="items" maxlength="800" rows="${k === 'shop' ? 3 : 2}" placeholder="${t(k === 'shop' ? 'listPh' : 'whatPh')}">${esc(F.items)}</textarea></label>`;
  if (k === 'shop') h += cash('budget', t('budget'), F.budget);
  if (road) h += seg('mode', F.shared ? '1' : '', [['', t('whole')], ['1', t('seat')]]);
  if (k === 'shop') h += `<p class="note"><b>${t('upTo', { p: money(+F.budget + +F.price) })}.</b> ${t('shopHow')}</p>`;
  h += F.more ? `<div class="chips"><button data-act="time" data-v="" aria-pressed="${!F.later}">${t('now')}</button><button data-act="time" data-v="1" aria-pressed="${F.later}">${t('later')}</button></div>${F.later ? `<input class="in" type="datetime-local" id="at" aria-label="${t('later')}" value="${F.at}" min="${localISO(new Date())}">` : ''}
    ${k === 'shop' || k === 'delivery' ? '' : `<div class="line"><span>${t('seats')}</span>${stepper('seats', F.seats)}</div>`}${k === 'delivery' ? `<input class="in" id="phone" type="tel" placeholder="${t('toPhone')}" aria-label="${t('toPhone')}" value="${esc(F.phone)}">` : ''}<input class="in" id="note" maxlength="200" placeholder="${t('note')}" aria-label="${t('note')}" value="${esc(F.note)}">`
    : `<button class="det" data-act="more">${ic('back')}<b>${t('details')}</b><small>${F.seats > 1 || F.note ? [F.seats > 1 && F.seats, esc(F.note)].filter(Boolean).join(' · ') : t('more')}</small></button>`;
  const goods = k === 'shop' || k === 'delivery', no = !F.to ? 'to' : !F.from ? 'from' : '';
  return h + `<div class="bar"><div class="fare"><label for="price">${t(goods ? 'fee' : 'price')}<small>${t('usual')} ${money(suggest())}</small></label><div class="step"><button data-act="cash" data-k="price" data-d="-1" aria-label="−">−</button><input id="price" inputmode="numeric" value="${F.price}" maxlength="6"><button data-act="cash" data-k="price" data-d="1" aria-label="+">+</button></div></div><small>${t('tariff', { b: money(k === 'shop' ? cfg.shop_price : cfg.village_price), n: cfg.base_km, p: cfg.per_km })}</small>${no ? `<button class="btn main" data-act="pick" data-v="${no}">${t(no === 'to' ? (goods ? 'askHome' : 'askTo') : 'askFrom')}</button>` : `<button class="btn main" data-act="order">${t(k === 'shop' ? 'orderShop' : k === 'delivery' ? 'orderDelivery' : 'order')}</button>`}</div>`;
}
const drv = (d, x) => `<div class="drv"><i>${esc(d.name[0])}</i><div><b>${esc(d.name)}</b><small>${d.rating ? '★ ' + d.rating + ' · ' : ''}${carText(d)}</small></div>${x || `<span class="plate">${esc(d.plate)}</span>`}</div>`;
function tripsHTML() {
  const ways = [...new Set(trips.map(r => r.from_text + '|' + r.to_text))], show = trips.filter(r => !dir || r.from_text + '|' + r.to_text === dir);
  if (!trips.length) return `<p class="empty">${t('noTrips')}</p><button class="btn soft" data-act="sub" data-v="own">${t('own')}</button>`;
  return (ways.length > 1 ? `<div class="chips"><button data-act="dir" data-v="" aria-pressed="${!dir}">${t('allWays')}</button>${ways.map(w => `<button data-act="dir" data-v="${esc(w)}" aria-pressed="${w === dir}">${w.split('|').map(x => esc(loc(x))).join(' → ')}</button>`).join('')}</div>` : '') +
    show.map(r => `<article class="card"><div class="top"><b class="cost">${money(r.price)} <small>${t('perSeat')}</small></b><span class="tag">${when(r.depart)}</span></div>${route(r)}${seatRow(r.seats, r.left)}${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}${drv(r.driver)}${r.left > 0 ? `<button class="btn main" data-act="book" data-id="${r.id}">${t('book')}</button>` : ''}</article>`).join('');
}
function bookBox(id) {
  const r = trips.find(x => x.id === id); let n = 1, at = null; const tw = TOWNS.find(x => is(x, r.from_text)) || HOME, o = overlay(t('book'), '<div class="body"></div>');
  const draw = () => { const to = $('#ba', o)?.value || ''; $('.body', o).innerHTML = `<div class="top"><b class="cost">${money(r.price)} <small>${t('perSeat')}</small></b><span class="tag">${when(r.depart)}</span></div>${route(r)}<div class="line"><b>${t('howMany')}</b>${stepper('n', n)}</div>${seatRow(r.seats, r.left - n, n)}
    <div class="places"><button class="place a" data-act="at"><small>${t('pickMe')}</small><b class="${at ? '' : 'mut'}">${at ? esc(at.addr) : t('pick')}</b></button></div><label class="fld">${t('dropMe')}<input class="in" id="ba" maxlength="120" value="${esc(to)}"></label>${drv(r.driver)}<button class="btn main" data-act="go">${t('bookN', { p: money(r.price * n) })}</button>` };
  draw(); on(o, { n: b => { n = Math.min(r.left, Math.max(1, n + +b.dataset.d)); draw() }, at: () => pickPlace({ title: t('pickMe'), town: tw, map }, p => { at = p; draw() }),
    go: b => { if (!at?.addr) return toast(t('needAddr')); need(() => guard(b, async () => { await rpc('p_book', { trip: r.id, seats: n, addr: at.addr, lat: at.lat, lon: at.lon, to_addr: $('#ba', o).value }, 'passenger'); closeAll(); view = 'orders'; await load(); notice('road', t('booked'), when(r.depart)) })) } });
}

/* ---------- мои заказы ---------- */
const title = o => o.status === 'open' ? 'searching' : o.kind === 'shop' ? (o.status === 'arrived' ? (o.spent ? 'shopBought' : 'shopArrived') : o.status === 'riding' ? 'shopRiding' : o.status === 'done' ? 'shopDone' : o.ride_at ? 'acceptedLater' : 'accepted') : o.kind === 'delivery' ? ({ arrived: 'delArrived', riding: 'delRiding', done: 'shopDone' }[o.status] || (o.ride_at ? 'acceptedLater' : 'accepted')) : o.status === 'accepted' && o.ride_at ? 'acceptedLater' : o.status;
const prog = o => { const i = ['accepted', 'arrived', 'riding', 'done'].indexOf(o.status); return `<div class="prog" aria-hidden="true">${[0, 1, 2, 3].map(x => `<i class="${x <= i ? 'on' : ''}"></i>`).join('')}</div>` };
// знак такси: горящий плафон, по нему бегут шашечки
const sign = k => `<svg viewBox="0 0 96 72" aria-hidden="true"><defs><clipPath id="lamp"><path d="M21 12h54a6 6 0 0 1 5.800 4.500L88 50H8l7.200-33.500A6 6 0 0 1 21 12z"/></clipPath></defs><path class="lamp" d="M21 12h54a6 6 0 0 1 5.800 4.500L88 50H8l7.200-33.500A6 6 0 0 1 21 12z"/>${k ? '' : `<g clip-path="url(#lamp)"><path class="chk" d="${[...Array(12)].map((_, i) => `M${i * 20 - 40} 21h10v10h-10zM${i * 20 - 30} 31h10v10h-10z`).join('')}"/></g>`}<rect class="base" x="3" y="50" width="90" height="10" rx="5"/></svg>${k ? ic(k) : ''}`;
const since = x => { const s = Math.max(0, Math.round((Date.now() - new Date(x)) / 1000)); return s < 3600 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : '> ' + Math.floor(s / 3600) + ' ' + t('hour') };
setInterval(() => document.querySelectorAll('[data-since]').forEach(x => { x.textContent = since(x.dataset.since) }), 1000);
const seek = o => { const k = o.kind === 'shop' ? 'cart' : o.kind === 'delivery' ? 'box' : ''; return `<div class="seek"><div class="sign">${sign(k)}</div><div><h2>${t(k ? 'seekCourier' : 'seekTaxi')}</h2><p class="mut"><b data-since="${o.created}" aria-hidden="true"></b><span>${S.online ? t('onlineN', { n: S.online }) : t('online0')}</span></p></div></div>` };
function orderHTML(o) {
  const goods = o.items ? `<p class="note">${esc(o.items)}</p>` : '', sum = o.kind === 'shop' ? `<div class="sum"><span>${t(o.spent ? 'receipt' : 'budget')}</span><b>${money(o.spent || o.budget)}</b><span>${t('fee')}</span><b>${money(o.price)}</b><span>${t('total')}</span><b>${o.spent ? '' : '≤ '}${money((o.spent || o.budget) + o.price)}</b></div>` : '';
  const top = `<div class="top"><b class="cost">${money(o.price)}</b><span class="tag">${o.ride_at ? when(o.ride_at) : t(o.kind)}</span></div>${route(o)}${goods}${sum}`, rc = o.spent ? `<button class="btn soft" data-act="receipt" data-id="${o.id}">${t('showReceipt')}</button>` : '';
  const more = o.kind === 'shop' && !o.spent && o.status !== 'riding' ? `<button class="btn soft" data-act="budget" data-id="${o.id}">${t('raiseLimit')} +${money(1000)}</button>` : '';
  if (o.status === 'open') return `<article class="card">${seek(o)}${o.offers.length ? `<h3>${t('offers')}</h3>` + o.offers.map(f => `<div class="offer"><div class="top"><b class="cost">${money(f.price)}</b><b>~${f.eta} ${t('min')}</b></div>${drv(f.driver)}<button class="btn" data-act="choose" data-id="${f.id}">${t('choose')}</button></div>`).join('') : `<p class="mut">${t('searchHint')}</p>`}${top}
    <div class="row"><button class="btn ghost" data-act="cancel" data-id="${o.id}">${t('cancel')}</button><button class="btn soft" data-act="raise" data-id="${o.id}">${t('raise')}<br>+${money(o.price < 3000 ? 100 : 500)}</button>${more}</div></article>`;
  if (o.status === 'done') return `<article class="card"><h2>${t(title(o))}</h2>${top}${rc}<b>${t('rate')}: ${esc(o.driver.name)}</b><div class="stars" role="group">${[1, 2, 3, 4, 5].map(n => `<button data-act="star" data-id="${o.id}" data-n="${n}" aria-label="${n}" aria-pressed="${n <= (stars[o.id] || 0)}">★</button>`).join('')}</div>${stars[o.id] ? `<textarea class="in" id="rev" rows="2" maxlength="300" placeholder="${t('review')}" aria-label="${t('review')}"></textarea><button class="btn main" data-act="rate" data-id="${o.id}">${t('sendReview')}</button>` : ''}<button class="btn ghost" data-act="skip" data-id="${o.id}">${t('skip')}</button></article>`;
  const code = o.code && o.status === 'riding' ? `<div class="code"><small>${t('code')}</small><b>${o.code}</b><small>${t('codeHint')}</small></div>` : '';
  return `<article class="card trk"><h2 class="${o.status}">${t(title(o))}</h2>${prog(o)}<p class="eta" data-eta="${o.id}">${etaText[o.id] || (o.status === 'accepted' && !o.ride_at ? `~${o.eta} ${t('min')}` : '')}</p>${code}${drv(o.driver)}${callRow(o.driver.phone, `data-ord="${o.id}"`, o.unread)}${top}${rc}${more}
    ${o.status !== 'riding' && !o.spent ? `<button class="btn ghost" data-act="cancel" data-id="${o.id}">${t('cancel')}</button>` : ''}</article>`;
}
const bookHTML = b => { const ok = b.status !== 'cancelled'; return `<article class="card"><h2 class="${ok ? 'accepted' : 'bad'}">${t(b.status === 'open' ? 'booked' : ok ? 'going' : 'tripCancelled')}</h2><p class="eta" data-eta="${b.id}">${etaText[b.id] || ''}</p><div class="top"><b class="cost">${money(b.price * b.mine)}</b><span class="tag">${when(b.depart)}</span></div>${route(b)}<small>${t('pickMe')}: ${esc(b.addr)}</small>${ok ? seatRow(b.seats, b.left, b.mine) : ''}${drv(b.driver)}${ok ? callRow(b.driver.phone, `data-book="${b.id}"`, b.unread) : ''}<button class="btn ghost" data-act="unbook" data-id="${b.id}" data-s="${b.status}">${t(ok ? 'cancel' : 'close')}</button></article>` };

/* ---------- живая карта ---------- */
const etaText = {}; let fitted = '', shown = '';
async function track() {
  const o = view === 'orders' && act().find(o => o.status !== 'done') || (view === 'orders' && books().find(b => b.status === 'going')); live.others(o && o.status === 'open' ? S.cars : []); if (!o) return;
  const a = { lat: o.from_lat, lon: o.from_lon }, b = o.addr !== undefined ? null : { lat: o.to_lat, lon: o.to_lon }, ride = o.status === 'riding', k = o.id + o.status;
  if (k !== shown) { shown = k; formKey = ''; fitted = ''; live.points(ride ? null : a, ride || o.status === 'open' ? b : null, o.status === 'open'); live.key = ''; delete etaText[o.id] }
  const d = o.driver, goal = ride ? b : a, pad = { paddingTopLeft: [40, 70], paddingBottomRight: [40, sheet.offsetHeight + 24] }; let line = '';
  if (d?.lat) { const p = { lat: d.lat, lon: d.lon }, age = Math.round((Date.now() - new Date(d.seen)) / 6e4); sheet.ownerDocument.documentElement.style.setProperty('--car', COLORS[d.color] || '#963b2a'); live.move(p);
    if (goal?.lat && ['accepted', 'riding', 'going'].includes(o.status)) { const g = await live.track(p, goal).catch(() => null); if (g) line = t(ride ? 'toGoal' : 'carAway', { k: (g.left / 1000).toFixed(1).replace('.', ','), m: Math.max(1, Math.round(g.sec / 60)) }) }
    if (age >= 2) line += (line ? ' · ' : '') + t('oldPos', { n: age }); const z = 'c' + Math.round((sheet.offsetHeight) / 60); if (fitted !== z) { fitted = z; live.fit([p, goal].filter(x => x?.lat), pad) }
  } else { if (d && !o.ride_at) line = t('noPos'); if (fitted !== 'n') { fitted = 'n'; const l = [a, o.status === 'open' ? b : null].filter(x => x?.lat); live.fit(l.length ? l : [HOME], pad) } }
  etaText[o.id] = line; const el = $(`[data-eta="${o.id}"]`); if (el && (line || o.status !== 'accepted')) el.textContent = line;
}
// карта на экране заказа: точки, дорога между ними и свободные машины
const onForm = () => view === 'form' && !(F.svc === 'city' && F.sub === 'trips'); let formKey = '';
function formMap() {
  const has = p => p?.lat != null ? p : null, a = has(F.from), b = has(F.to), k = JSON.stringify([a?.lat, a?.lon, b?.lat, b?.lon, !!way, innerHeight]); live.others(S?.cars || []); if (k === formKey) return;
  formKey = k; shown = ''; map.invalidateSize(); live.points(a, b); if (way?.r && a && b) live.draw(way.r); const l = way?.r && a && b ? way.r.pts : [a, b].filter(Boolean);
  live.fit(l.length ? l : [HOME], { paddingTopLeft: [40, 84], paddingBottomRight: [40, sheet.offsetHeight + 28] });
}
map.on('unpick', () => { formKey = ''; shown = ''; render(true) });
function render(force) {
  const n = act().length + books().length; if (!n && view === 'orders') view = 'menu'; if (view !== drawn) force = true;
  document.body.classList.toggle('home', view !== 'orders'); document.body.classList.toggle('menu', view === 'menu'); document.body.classList.toggle('mapped', onForm()); const typing = sheet.contains(document.activeElement?.closest('input,textarea'));
  const html = view === 'orders' ? `<button class="mapback" data-act="new">${ic('back')}${t('newOrder')}</button>` + act().map(orderHTML).join('') + books().map(bookHTML).join('') : view === 'menu' ? menuHTML() : formHTML();
  if (force || (html !== last && !typing)) { const y = sheet.scrollTop; sheet.innerHTML = html; last = html; if (view === 'menu') { sheet.querySelectorAll('.top0 .pill,.top0 .round').forEach(x => x.classList.add('lg')); glass(sheet) } sheet.querySelectorAll('[data-since]').forEach(x => { x.textContent = since(x.dataset.since) }); sheet.scrollTop = view === drawn ? y : 0 }
  if (view !== drawn) { drawn = view; setBack(view === 'menu' ? null : toMenu); try { tg?.setHeaderColor(view === 'menu' ? '#17264f' : '#f4f1e4') } catch {} sheet.classList.remove('enter'); void sheet.offsetWidth; sheet.classList.add('enter') }
  if (view === 'orders') { map.invalidateSize(); track() } else if (onForm()) formMap()
}
const toMenu = () => { view = 'menu'; render(true) };
const set = () => { reprice(); save(); render(true) };

/* ---------- профиль ---------- */
let contact = null;
function regForm(after) {
  contact = null; const o = overlay(t(S ? 'profile' : 'whoAreYou'), `<form class="body"><p class="mut">${t('whyPhone')}</p><label>${t('name')}<input class="in" id="rn" maxlength="40" autocomplete="given-name" value="${esc(S?.me.name || tg?.initDataUnsafe?.user?.first_name || '')}"></label>${tg ? `<button type="button" class="btn soft" data-act="share">${ic('phone')}${t('sharePhone')}</button>` : ''}<label>${t('phone')}<input class="in" id="rp" type="tel" autocomplete="tel" placeholder="8 7XX XXX XX XX" value="${S ? showPhone(S.me.phone) : ''}"></label><button class="btn main">${t(S ? 'save' : 'next')}</button></form>`);
  on(o, { share: b => guard(b, async () => { contact = await requestPhone(); if (contact) { $('#rp').closest('label').hidden = true; b.innerHTML = '✓ ' + t('phoneOk') } }) });
  $('form', o).onsubmit = e => { e.preventDefault(); guard($('.main', o), async () => { const r = await rpc('p_register', { name: $('#rn').value, phone: $('#rp').value, contact, init: tg?.initData }, 'passenger'); store.set('passenger', r.token); try { tg?.requestWriteAccess() } catch {} o.shut(); await load(); if (after) await after() }) };
}
function profile() {
  const h = S?.history || [], o = overlay(t('profile'), `<div class="body">${S ? `<button class="card" data-act="edit"><b>${esc(S.me.name)}</b><small>${showPhone(S.me.phone)}${S.me.verified ? ' ✓' : ''}</small></button>` : ''}
   <button class="btn soft" data-act="support">${ic('help')}${t('support')}${S?.support ? `<b class="dot">${S.support}</b>` : ''}</button>${cfg.dispatcher ? `<a class="btn soft" href="tel:+${esc(cfg.dispatcher)}">${ic('phone')}${t('dispatcher')}</a>` : ''}
   <h2>${t('history')}</h2>${h.length ? h.map(x => `<div class="hist"><div><b>${esc(loc(x.from_text))} → ${esc(loc(x.to_text))}</b><small>${when(x.created)} · ${t(x.status)}</small></div><span>${money(x.price + (x.spent || 0))}</span></div>`).join('') : `<p class="empty">${t('empty')}</p>`}
   <div class="row foot"><a class="btn soft" href="driver.html">${t('beDriver')}</a><a class="btn ghost" href="admin.html">${t('admin')}</a></div></div>`);
  on(o, { edit: () => { o.shut(); regForm() }, support: () => need(() => { o.shut(); help() }) });
}
const help = () => chat('p', {}, t('support'));

/* ---------- действия ---------- */
const need = f => store.get('passenger') ? f() : regForm(f), go = async (fn, d) => { await rpc(fn, d, 'passenger'); await load(); render(true) }, find = id => act().find(x => x.id === id);
sheet.addEventListener('input', e => { const { id, value } = e.target; if (id === 'price' || id === 'budget') { e.target.value = value.replace(/\D/g, ''); F[id] = +e.target.value; if (id === 'price') F.touched = true } else if (['note', 'at', 'items', 'phone'].includes(id)) F[id] = value; save() });
sheet.addEventListener('change', e => { if (e.target.id === 'price' || e.target.id === 'budget') render(true) });
on(sheet, {
  profile, menu: toMenu, svc: b => { const v = b.dataset.v; view = 'form'; if (v === F.svc) return render(true); F.svc = v; F.touched = false; F.items = ''; F.shared = v === 'city'; F.from = v === 'city' ? { town: HOME, addr: '', lat: HOME.lat, lon: HOME.lon } : v === 'shop' ? { town: HOME, addr: t('anyShop') } : null; F.to = null; way = null; set(); refresh() },
  area: b => { F.area = b.dataset.v; F.touched = false; F.from = F.area === 'district' ? { town: HOME, addr: '', lat: HOME.lat, lon: HOME.lon } : null; F.to = null; way = null; F.shared = false; set() },
  sub: b => { F.sub = b.dataset.v; set() }, mode: b => { F.shared = !!b.dataset.v; F.touched = false; set() }, dir: b => { dir = b.dataset.v; render(true) }, more: () => { F.more = true; render(true) },
  pick: b => { const k = b.dataset.v, kd = kind(), road = kd === 'district' || kd === 'city', other = F[k === 'from' ? 'to' : 'from'], cur = F[k]; pickPlace({ title: t(k === 'from' ? (kd === 'shop' ? 'fromShop' : kd === 'delivery' ? 'pickFrom' : 'from') : kd === 'shop' || kd === 'delivery' ? 'toHome' : 'to'), town: road ? (k === 'from' || cur ? cur?.town || HOME : null) : cur?.town || other?.town || HOME, map, big: kd === 'city', whole: road, shops: kd === 'shop' && k === 'from', any: kd === 'shop' && k === 'from' }, p => { F[k] = p; F.touched = false; set(); measure() }) },
  swap: () => { [F.from, F.to] = [F.to, F.from]; set(); measure() },
  cash: b => { const k = b.dataset.k, s = k === 'price' ? step() : 500; F[k] = Math.min(k === 'price' ? 500000 : 200000, Math.max(k === 'price' ? 100 : 500, +F[k] + b.dataset.d * s)); if (k === 'price') F.touched = true; save(); render(true) },
  seats: b => { F.seats = Math.min(8, Math.max(1, F.seats + +b.dataset.d)); set() }, time: b => { F.later = !!b.dataset.v; if (F.later && !F.at) F.at = localISO(new Date(Date.now() + 36e5)); set() },
  mine: () => { view = 'orders'; shown = ''; render(true); sheet.scrollTop = 0 }, new: toMenu,
  order: b => { const kd = kind(); if (!F.from || !F.to) return toast(t('fillPlaces')); if (txt(F.from) === txt(F.to) && F.from.lat === F.to.lat) return toast(t('samePlace')); if ((kd === 'shop' || kd === 'delivery') && !F.items.trim()) return toast(t('fillList')); if (F.later && !F.at) return toast(t('later'));
    need(() => guard($('[data-act=order]') || b, async () => { ckey ??= crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
      const d = { kind: kd, ckey, from_text: txt(F.from), from_lat: F.from.lat, from_lon: F.from.lon, to_text: txt(F.to), to_lat: F.to.lat, to_lon: F.to.lon, km: way ? +way.km.toFixed(way.km < 10 ? 1 : 0) : null, price: +F.price, seats: F.seats, shared: ['district', 'city'].includes(kd) && F.shared, note: F.note, items: ['shop', 'delivery'].includes(kd) ? F.items : '', budget: kd === 'shop' ? +F.budget : null, to_phone: kd === 'delivery' ? F.phone : '', learn: { from: F.from.learn, to: F.to.learn }, ride_at: F.later ? new Date(F.at).toISOString() : null };
      try { await rpc('p_order', d, 'passenger') } catch (e) { if (e.message !== 'net') { ckey = null; throw e } toast(t('checking')); await new Promise(r => setTimeout(r, 2500)); await rpc('p_order', d, 'passenger') } // тот же ключ: второго заказа не будет
      ckey = null; const { svc, area, from } = F; F = { ...blank(), svc, area, from: from?.learn ? { ...from, learn: undefined } : from, shared: svc === 'city' }; way = null; reprice(); save(); view = 'orders'; shown = ''; buzz(); await load(); render(true); sheet.scrollTop = 0 })) },
  choose: b => guard(b, () => go('p_pick', { offer: b.dataset.id })), raise: b => { const o = find(b.dataset.id); guard(b, () => go('p_raise', { id: o.id, price: o.price + (o.price < 3000 ? 100 : 500) })) }, budget: b => guard(b, () => go('p_budget', { id: b.dataset.id, budget: find(b.dataset.id).budget + 1000 })),
  star: b => { stars[b.dataset.id] = +b.dataset.n; render(true) }, rate: b => guard(b, async () => { await go('p_rate', { id: b.dataset.id, stars: stars[b.dataset.id], review: $('#rev').value }); toast(t('thanks')) }), skip: b => guard(b, () => go('p_rate', { id: b.dataset.id, stars: 0 })),
  cancel: async b => { if (await ask(t('cancelQ'))) guard(b, () => go('p_cancel', { id: b.dataset.id })) }, unbook: async b => { if (b.dataset.s === 'cancelled' || await ask(t('unbookQ'))) guard(b, () => go('p_unbook', { id: b.dataset.id })) },
  book: b => bookBox(b.dataset.id), receipt: b => guard(b, () => receipt('p', b.dataset.id)), chat: b => chat('p', b.dataset.ord ? { ord: b.dataset.ord } : { book: b.dataset.book }, [...act(), ...books()].find(x => x.id === (b.dataset.ord || b.dataset.book)).driver.name, ['q1', 'q2', 'q3'])
});
// события, о которых надо сказать сразу — плашка сверху, звук, вибрация
function events() {
  const now = {}; for (const o of act()) now[o.id] = { s: o.status, f: o.offers.length, p: o.spent, u: o.unread, o }; for (const b of books()) now[b.id] = { s: b.status, u: b.unread, b }; const show = () => { closeAll(); view = 'orders'; render(true); sheet.scrollTop = 0 };
  if (snap) for (const k in now) { const a = snap[k], n = now[k]; if (!a) continue; const x = n.o || n.b;
    if (n.o && n.s === 'open' && a.s !== 'open') notice('car', t('away'), '', show); else if (n.o && n.f > a.f) notice('car', t('newOffer'), money(n.o.offers.at(-1).price), show);
    else if (n.o && (n.s !== a.s || n.p !== a.p)) notice(n.o.kind === 'shop' ? 'cart' : n.o.kind === 'delivery' ? 'box' : 'car', t(title(n.o)), `${n.o.driver.car} · ${n.o.driver.plate}`, show); else if (n.b && n.s !== a.s) notice('road', t(n.s === 'going' ? 'going' : 'tripCancelled'), when(n.b.depart), show); else if (n.u > a.u && !$('.chat')) notice('chat', t('newMsg'), x.driver.name, show) }
  snap = now;
}
async function load() {
  if (store.get('passenger')) { try { S = await rpc('p_state', {}, 'passenger') } catch (e) { if (!e.message.includes('no_session')) throw e; S = null } }
  if (F.svc === 'city') trips = await rpc('taxi_trips'); events();
  if (first) { first = false; if (act().length || books().length) view = 'orders' } render();
}
$('#net').textContent = t('offline'); start(); reprice(); render(true); loadTowns().then(() => render()).catch(() => {}); if (F.from && F.to) measure();
await login(); rpc('taxi_config').then(c => { cfg = { ...cfg, ...c }; set() }).catch(() => {}); refresh = poll(load, 4000);

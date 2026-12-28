import { API } from './config.js'; import { TOWNS, SPOTS } from './data.js'; import { MORE, ERR } from './text.js'; import { EN, ERR_EN } from './en.js';
export const $ = (s, r = document) => r.querySelector(s);
export const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = {};
export const store = { get(k) { try { return localStorage.getItem('zh_' + k) } catch { return mem[k] ?? null } },
  set(k, v) { try { v == null ? localStorage.removeItem('zh_' + k) : localStorage.setItem('zh_' + k, v) } catch { mem[k] = v } } };

/* ---------- язык ---------- */
const LANGS = ['kk', 'ru', 'en'], tgLang = window.Telegram?.WebApp?.initDataUnsafe?.user?.language_code;
export const lang = [store.get('lang'), tgLang].find(x => LANGS.includes(x)) || 'kk'; const li = LANGS.indexOf(lang);
export const setLang = l => { store.set('lang', l); location.reload(); };
const T = {
  village: ['Ауыл іші', 'По селу'], district: ['Аудан', 'Район'], city: ['Қалааралық', 'Межгород'],
  from: ['Қайдан', 'Откуда'], to: ['Қайда', 'Куда'], pick: ['Таңдаңыз', 'Выберите'], price: ['Сіздің бағаңыз', 'Ваша цена'],
  usual: ['Шамамен', 'Ориентир'], now: ['Қазір', 'Сейчас'], later: ['Уақытқа', 'Ко времени'], seats: ['Адам саны', 'Пассажиров'],
  whole: ['Бүкіл көлік', 'Вся машина'], seat: ['Орын ғана', 'Только место'], parcel: ['Сәлемдеме', 'Посылка'],
  note: ['Жүргізушіге түсініктеме', 'Комментарий водителю'], order: ['Такси шақыру', 'Заказать такси'],
  online0: ['Желіде жүргізуші жоқ', 'Нет водителей на линии'], onlineN: ['Желіде: {n}', 'На линии: {n}'],
  searching: ['Жүргізуші іздеудеміз', 'Ищем водителя'], searchHint: ['Жүргізушілер бағаңызды көріп тұр. Қосымшаны жаба берсеңіз болады.', 'Водители видят вашу цену. Приложение можно закрыть.'],
  offers: ['Жүргізушілердің ұсынысы', 'Предложения водителей'], choose: ['Таңдау', 'Выбрать'], raise: ['Бағаны көтеру', 'Поднять цену'],
  cancel: ['Бас тарту', 'Отменить'], cancelQ: ['Тапсырыстан бас тартасыз ба?', 'Отменить заказ?'], call: ['Қоңырау шалу', 'Позвонить'], wa: ['WhatsApp', 'WhatsApp'],
  accepted: ['Жүргізуші жолда', 'Водитель едет к вам'], acceptedLater: ['Жүргізуші бекітілді', 'Водитель назначен'], arrived: ['Көлік келді', 'Машина на месте'], riding: ['Жолдасыз', 'Вы в пути'],
  done: ['Сапар аяқталды', 'Поездка завершена'], cancelled: ['Бас тартылды', 'Отменён'], expired: ['Жүргізуші табылмады', 'Водитель не нашёлся'], open: ['Іздеуде', 'Поиск'],
  rate: ['Жүргізушіні бағалаңыз', 'Оцените водителя'], skip: ['Өткізіп жіберу', 'Пропустить'], newOrder: ['Жаңа тапсырыс', 'Новый заказ'], myOrders: ['Тапсырыстарым', 'Мои заказы'],
  min: ['мин', 'мин'], km: ['км', 'км'], shared: ['Жолай көліктер', 'Попутки'], own: ['Өз өтінімім', 'Своя заявка'],
  noTrips: ['Әзірге жолай көлік жоқ. Өз өтініміңізді қалдырыңыз, жүргізушілер көреді.', 'Попуток пока нет. Оставьте свою заявку, водители её увидят.'],
  left: ['Бос орын: {n}', 'Свободно мест: {n}'], full: ['Орын жоқ', 'Мест нет'], book: ['Орын алу', 'Забронировать'], perSeat: ['бір орын', 'за место'], booked: ['Орын алынды', 'Место забронировано'],
  unbookQ: ['Орыннан бас тартасыз ба?', 'Отменить бронь?'], tripCancelled: ['Жүргізуші сапардан бас тартты', 'Водитель отменил поездку'],
  onMap: ['Картадан көрсету', 'Указать на карте'], here: ['Мен тұрған жер', 'Где я сейчас'], search: ['Көше, үй немесе орын', 'Улица, дом или место'], searchV: ['Ауыл немесе қала', 'Село или город'],
  useText: ['Осы мекенжай', 'Использовать адрес'], confirmPoint: ['Осы жер', 'Подтвердить точку'], near: ['{n} жанында', 'Рядом: {n}'], point: ['Картадағы нүкте', 'Точка на карте'],
  whoAreYou: ['Танысайық', 'Давайте познакомимся'], whyPhone: ['Нөміріңізді тек сізді алып жүретін жүргізуші көреді.', 'Ваш номер увидит только водитель, который вас повезёт.'],
  name: ['Атыңыз', 'Ваше имя'], phone: ['Телефон', 'Телефон'], sharePhone: ['Telegram нөмірін беру', 'Передать номер из Telegram'], phoneOk: ['Нөмір расталды', 'Номер подтверждён'], save: ['Сақтау', 'Сохранить'], next: ['Жалғастыру', 'Продолжить'],
  profile: ['Профиль', 'Профиль'], history: ['Тарих', 'История'], empty: ['Әзірге бос', 'Пока пусто'], beDriver: ['Жүргізушілерге', 'Для водителей'], passengerApp: ['Жолаушы беті', 'Экран пассажира'], admin: ['Әкімші', 'Админ'], close: ['Жабу', 'Закрыть'], dispatcher: ['Диспетчер', 'Диспетчер'],
  drvTitle: ['Жүргізуші болып тіркелу', 'Регистрация водителя'], drvHint: ['Өтінімді әкімші тексереді, содан кейін тапсырыстар ашылады.', 'Заявку проверит админ, после этого откроются заказы.'],
  car: ['Көлік', 'Машина'], plate: ['Мемлекеттік нөмірі', 'Госномер'], carSeats: ['Жолаушы орны', 'Мест для пассажиров'], send: ['Өтінім жіберу', 'Отправить заявку'],
  pending: ['Өтінім тексерілуде', 'Заявка на проверке'], pendingHint: ['Әкімші растаған соң бот хабарлама жібереді.', 'Когда админ подтвердит, бот пришлёт сообщение.'], blockedD: ['Қолжетімділік жабылған', 'Доступ закрыт'], blockedHint: ['Әкімшіге хабарласыңыз.', 'Свяжитесь с админом.'],
  goOnline: ['Желіге шығу', 'Выйти на линию'], goOffline: ['Желіден шығу', 'Уйти с линии'], isOnline: ['Сіз желідесіз', 'Вы на линии'], isOffline: ['Сіз желіде емессіз', 'Вы не на линии'], today: ['Бүгін', 'Сегодня'],
  tabOrders: ['Тапсырыстар', 'Заказы'], tabMine: ['Сапарым', 'Поездки'], tabTrips: ['Рейстер', 'Рейсы'], offHint: ['Тапсырыстарды көру үшін желіге шығыңыз.', 'Выйдите на линию, чтобы видеть заказы.'], noOrders: ['Жаңа тапсырыс жоқ. Түскенде бот хабарлайды.', 'Новых заказов нет. Когда появится, бот пришлёт сообщение.'],
  take: ['{p} қабылдау', 'Взять за {p}'], ownPrice: ['Өз бағам', 'Своя цена'], offerSent: ['Ұсындыңыз: {p}', 'Вы предложили {p}'], sendOffer: ['Ұсыну', 'Предложить'], eta: ['Қанша минутта жетесіз', 'Через сколько минут подъедете'], fromYou: ['сізден {n} км', '{n} км от вас'],
  sArrived: ['Мен келдім', 'Я на месте'], sRiding: ['Сапарды бастау', 'Начать поездку'], sDone: ['Аяқтау, {p} алынды', 'Завершить, {p} получено'], release: ['Бас тарту', 'Отказаться'], releaseQ: ['Тапсырыстан бас тартасыз ба? Ол басқа жүргізушілерге қайтады.', 'Отказаться от заказа? Он вернётся другим водителям.'], doneQ: ['Сапарды аяқтайсыз ба?', 'Завершить поездку?'], navi: ['Жол көрсету', 'Маршрут'], noMine: ['Белсенді сапар жоқ', 'Активных поездок нет'],
  addTrip: ['Рейс қосу', 'Добавить рейс'], tripHint: ['Қалаға шықсаңыз, уақыты мен бос орындарды жазыңыз. Жолаушылар өздері орын алады.', 'Едете в город? Укажите время и свободные места. Пассажиры забронируют сами.'], when: ['Шығу уақыты', 'Время выезда'], seatPrice: ['Бір орын бағасы', 'Цена за место'], publish: ['Жариялау', 'Опубликовать'], tripDone: ['Аяқталды', 'Завершён'], tripCancelQ: ['Рейстен бас тартасыз ба? Жолаушыларға хабарланады.', 'Отменить рейс? Пассажиры получат уведомление.'], noPeople: ['Әзірге ешкім жазылмады', 'Пока никто не записался'],
  offline: ['Байланыс жоқ. Қайта қосылудамыз…', 'Нет связи. Подключаемся…'], yes: ['Иә', 'Да'], no: ['Жоқ', 'Нет'], fillPlaces: ['Қайдан және қайда баратыныңызды көрсетіңіз', 'Укажите, откуда и куда ехать'], geoFail: ['Орналасу анықталмады. Картадан көрсетіңіз.', 'Не удалось определить место. Укажите на карте.'], samePlace: ['Екі орын бірдей', 'Места совпадают'], sent: ['Жіберілді', 'Отправлено']
};
export const t = (k, v = {}) => ((li === 2 ? EN[k] : T[k]?.[li]) ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
Object.assign(T, MORE);
const E = { ...ERR,
  bad_phone: ['Қазақстан нөмірін жазыңыз: 8 7XX XXX XX XX', 'Введите казахстанский номер: 8 7XX XXX XX XX'], empty_name: ['Атыңызды жазыңыз', 'Введите имя'], empty_car: ['Көлікті жазыңыз', 'Укажите машину'], empty_plate: ['Мемлекеттік нөмірді жазыңыз', 'Укажите госномер'],
  order_gone: ['Тапсырысты басқа біреу алды немесе ол жабылды', 'Заказ уже взяли или закрыли'], offer_gone: ['Бұл ұсыныс енді жоқ', 'Этого предложения уже нет'], driver_busy: ['Алдымен ағымдағы сапарды аяқтаңыз немесе басқа жүргізушіні таңдаңыз', 'Водитель уже занят другим заказом'], not_active: ['Әкімші әлі растаған жоқ', 'Админ ещё не подтвердил доступ'],
  too_many: ['Белсенді тапсырыс тым көп', 'Слишком много активных заказов'], bad_time: ['Уақытты тексеріңіз', 'Проверьте время'], blocked: ['Қолжетімділік жабылған', 'Доступ закрыт'], no_seats: ['Бос орын жетпейді', 'Не хватает свободных мест'], already_booked: ['Сіз орын алып қойғансыз', 'Вы уже забронировали место'], trip_gone: ['Рейс жабылды', 'Рейс уже закрыт'],
  phone_taken: ['Бұл нөмір тіркелген', 'Этот номер уже зарегистрирован'], bad_price: ['Бағаны тексеріңіз: 100–500 000 ₸', 'Проверьте цену: от 100 до 500 000 ₸'], check: ['Енгізілген деректі тексеріңіз', 'Проверьте введённые данные'], open_in_tg: ['Қосымшаны Telegram ботынан ашыңыз', 'Откройте приложение через бота в Telegram'], bad_tg: ['Telegram кіруді растамады. Қайта ашыңыз.', 'Telegram не подтвердил вход. Откройте заново.'], old_tg: ['Қосымшаны жауып, қайта ашыңыз', 'Закройте и откройте приложение заново'],
  bad_login: ['Құпиясөз қате', 'Неверный пароль'], locked: ['Тым көп әрекет. 15 минуттан кейін көріңіз.', 'Слишком много попыток. Попробуйте через 15 минут.'], no_admin: ['Әкімші құпиясөзі орнатылмаған', 'Пароль админа ещё не задан в базе'], net: T.offline, other: ['Қате шықты. Қайта көріңіз.', 'Ошибка. Попробуйте ещё раз.'] };
export const errText = e => { const k = Object.keys(E).find(k => String(e.message).includes(k)) || 'other'; return li === 2 ? ERR_EN[k] : E[k][li] };

/* ---------- Telegram ---------- */
const W = window.Telegram?.WebApp;
export const tg = W?.initData ? W : null;
if (tg) { const s = f => { try { f() } catch {} }; tg.ready(); tg.expand(); s(() => tg.disableVerticalSwipes()); s(() => tg.setHeaderColor('#f4f1e4')); s(() => tg.setBackgroundColor('#f4f1e4')); s(() => tg.setBottomBarColor('#f4f1e4')); }
export const buzz = (k = 'success') => { try { tg ? tg.HapticFeedback.notificationOccurred(k) : navigator.vibrate?.(60) } catch {} };
export const link = u => tg ? tg.openLink(u) : window.open(u, '_blank', 'noopener');
export const ask = q => new Promise(r => {
  const d = document.createElement('dialog'); d.className = 'ask';
  d.innerHTML = `<p>${esc(q)}</p><div class="row"><button class="btn ghost" value="0">${t('no')}</button><button class="btn" value="1">${t('yes')}</button></div>`;
  d.onclick = e => { if (e.target.value) { d.close(e.target.value) } }; d.onclose = () => { d.remove(); r(d.returnValue === '1') };
  document.body.append(d); d.showModal(); });

/* ---------- связь с базой ---------- */
export async function rpc(fn, d = {}, role) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000); let r, j;
  try {
    r = await fetch(API.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', ...(API.key ? { apikey: API.key } : {}) }, body: JSON.stringify({ t: role ? store.get(role) : null, d: { ...d, lang } }) });
    j = await r.json();
  } catch { throw new Error('net') } finally { clearTimeout(timer) }
  if (!r.ok || j?.error) { const e = new Error(j?.error || j?.message || 'other'); if (e.message.includes('no_session') && role) store.set(role, null); throw e; }
  return j;
}
export async function login() {
  if (!tg) return;
  try { const r = await rpc('tg_login', { init: tg.initData }); for (const k of ['passenger', 'driver', 'admin']) store.set(k, r[k] ?? null); }
  catch (e) { if (!/net|old_tg/.test(e.message)) toast(errText(e)); }
}
export const toast = m => { let b = $('#toast'); if (!b) { b = document.createElement('div'); b.id = 'toast'; b.setAttribute('role', 'status'); document.body.append(b) } b.textContent = m; b.classList.add('on'); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove('on'), 3800); };
export const guard = async (btn, f) => { if (btn?.disabled) return; if (btn) btn.disabled = true; try { return await f() } catch (e) { buzz('error'); toast(errText(e)) } finally { if (btn) btn.disabled = false } };
// Опрос вместо постоянного соединения: спокойнее переживает слабый интернет.
export function poll(f, ms) {
  let timer, busy; const run = async () => { clearTimeout(timer); if (busy) return; busy = true;
    try { await f(); document.body.classList.remove('offline') } catch (e) { document.body.classList.toggle('offline', e.message === 'net') }
    busy = false; clearTimeout(timer); if (!document.hidden) timer = setTimeout(run, ms) };
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : run()); run(); return run;
}

/* ---------- мелочи ---------- */
export const money = n => Number(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₸';
export const nm = p => p[lang];
export const showPhone = p => '+' + p.replace(/^(\d)(\d{3})(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5');
export const when = x => { const d = new Date(x), n = new Date(), a = x => x.toDateString(), tm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); const day = a(d) === a(n) ? t('today') : a(d) === a(new Date(+n + 864e5)) ? ['Ертең', 'Завтра', 'Tomorrow'][li] : String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0'); return day + ', ' + tm; };
export const localISO = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
export const dist = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const I = { taxi: '<path d="M4 17v-4l2.5-5h11L20 13v4H4zM4.5 12.5h15M5 17v2m14-2v2M9 8V4h6v4"/>', route: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h9a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h9"/>', wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M3 12h7m4 0h7M12 14v7"/>', car: '<path d="M4 16v-4l2-5h12l2 5v4M4 16h16M4 16v2h3v-2M17 16v2h3v-2M5 11h14"/>', road: '<path d="M8 3L4 21M16 3l4 18M12 4v3M12 11v3M12 18v3"/>', box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>', cart: '<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="19" r="1.500"/><circle cx="17" cy="19" r="1.500"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17v.1"/>', send: '<path d="M4 12h15M13 6l6 6-6 6"/>', cam: '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', pin: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>', gps: '<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', x: '<path d="M5 5l14 14M19 5L5 19"/>', phone: '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2A17 17 0 0 1 3 5c0-1 1-2 2-2z"/>', chat: '<path d="M4 20l1.500-4A8 8 0 1 1 9 19z"/>', swap: '<path d="M7 4v15m-3-3 3 3 3-3M17 20V5m-3 3 3-3 3 3"/>', nav: '<path d="M4 11l16-7-7 16-2-7z"/>', back: '<path d="M15 5l-7 7 7 7"/>' };
export const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
export const callRow = (p, chat = '', n = 0) => `<div class="row talk"><a class="btn soft" href="tel:+${p}">${ic('phone')}${t('call')}</a>${chat ? `<button class="btn soft" data-act="chat" ${chat}>${ic('chat')}${t('chat')}${n ? `<b class="dot">${n}</b>` : ''}</button>` : ''}<button class="btn soft wa" data-act="wa" data-p="${p}" >WhatsApp</button></div><p class="num sel">${showPhone(p)}</p>`;
// Известные места показываем на языке того, кто смотрит, а не того, кто писал.
export const is = (p, x) => p.kk === x || p.ru === x || p.en === x;
const one = x => { if ((T.anyShop || []).concat(EN.anyShop).includes(x)) return t('anyShop'); const p = SPOTS.find(p => is(p, x)) || TOWNS.find(p => is(p, x)); return p ? p[lang] : x };
export const loc = x => { const i = x.indexOf(', '); return i < 0 ? one(x) : one(x.slice(0, i)) + x.slice(i) };
export const route = o => `<div class="route"><span class="a">${esc(loc(o.from_text))}</span><span class="b">${esc(loc(o.to_text))}</span></div>`;
// начальный экран по шагам: сначала язык, потом роль. Пассажир выбирает один раз, водителю роль показываем при каждом входе
export const brand = '<h1 class="brand"><img src="logo.svg" alt="">ZHOLGA</h1>';
// жидкое стекло: в каждой кнопке лежит свой кусок фото, искажённый фильтром. Без backdrop-filter, поэтому одинаково на iPhone и Android
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lg" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".006 .014" numOctaves="1" seed="17"/><feGaussianBlur stdDeviation="3" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="150" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
if (/Chrome\//.test(navigator.userAgent)) document.documentElement.classList.add('lens');
export const glass = root => { if (!root?.isConnected) return; const W = root.clientWidth, H = root.clientHeight, k = Math.max(W / 900, H / 1350), w = 900 * k, h = 1350 * k; root.querySelectorAll('.lg').forEach(e => { let x = 0, y = 0; for (let n = e; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop } e.style.setProperty('--gs', w + 'px ' + h + 'px'); e.style.setProperty('--gp', ((W - w) * (root.id === 'splash' ? .5 : 0) - x + 60) + 'px ' + ((H - h) * .6 - y + 60) + 'px') }) };
addEventListener('resize', () => glass(document.querySelector('#splash') || document.querySelector('.menu #sheet')));
export const start = () => { const o = document.getElementById('splash'), bye = () => { o.classList.add('bye'); setTimeout(() => o.remove(), 260) }; if (store.get('role') === 'passenger' || location.search === '?p') return bye(); $('.hero', o).insertAdjacentHTML('beforeend', `<p>${t('slogan')}</p>`); const names = ['Қазақша', 'Русский', 'English'];
  let moved = false; const draw = step => { $('.picks', o)?.remove(); o.insertAdjacentHTML('beforeend', `<div class="picks${moved ? ' next' : ''}">` + (step === 1
    ? `<h2>Тілді таңдаңыз<small>Выберите язык · Choose language</small></h2>${names.map((n, i) => `<button class="role lg" data-act="setl" data-v="${LANGS[i]}"><b>${n}</b></button>`).join('')}`
    : `<h2>${t('who')}</h2>${[['passenger', 'asPass', 'user'], ['driver', 'asDrive', 'wheel']].map(([v, k, i]) => `<button class="role lg" data-act="role" data-v="${v}">${ic(i)}<span><b>${t(k)}</b><small>${t(k + 'H')}</small></span></button>`).join('')}<button class="role lite" data-act="tolang">${ic('back')}${names[li]}</button>`) + '</div>'); moved = true; glass(o) };
  on(o, { setl: b => { store.set('langok', '1'); b.dataset.v === lang ? (store.set('lang', lang), draw(2)) : setLang(b.dataset.v) }, tolang: () => draw(1),
    role: b => { store.set('role', b.dataset.v); b.dataset.v === 'driver' ? location.href = 'driver.html' : bye() } }); draw(store.get('langok') ? 2 : 1) };
export const langBtn = () => `<button class="pill" data-act="lang" aria-label="Тіл / Язык / Language">${['Қаз', 'Рус', 'Eng'][li]}</button>`;
export const on = (root, acts) => root.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act; if (a === 'wa' || a === 'lang') e.stopPropagation(); if (a === 'wa') return link('https://wa.me/' + b.dataset.p); if (a === 'lang') return pickLang(); acts[a]?.(b, e) });
const pickLang = () => { const d = document.createElement('dialog'); d.className = 'ask'; d.innerHTML = ['Қазақша', 'Русский', 'English'].map((n, i) => `<button class="btn ${i === li ? '' : 'soft'}" value="${LANGS[i]}">${n}</button>`).join(''); d.onclick = e => { if (e.target === d) d.close(); else if (e.target.value) e.target.value === lang ? d.close() : setLang(e.target.value) }; d.onclose = () => d.remove(); document.body.append(d); d.showModal() };
export const requestPhone = () => new Promise(r => tg.requestContact((ok, x) => r(ok ? x?.response : null)));
document.documentElement.lang = lang;

/* ---------- поверх экрана ---------- */
let stack = []; const back = () => stack.at(-1)?.shut();
if (tg) tg.BackButton.onClick(() => stack.length ? back() : rootBack ? rootBack() : document.body.dataset.home && (location.href = document.body.dataset.home));
let rootBack = null; export const setBack = f => { rootBack = f; sync() };
const sync = () => { if (tg) stack.length || rootBack || document.body.dataset.home ? tg.BackButton.show() : tg.BackButton.hide() }; sync();
export function overlay(title, html, { cls = '', end } = {}) {
  $('#notice')?.remove(); const el = document.createElement('section'); el.className = 'over ' + cls; el.setAttribute('role', 'dialog');
  el.innerHTML = (title === null ? '' : `<header><button class="round" data-act="shut" aria-label="${t('close')}">${ic('back')}</button><h1>${title}</h1></header>`) + html;
  el.shut = () => { if (!stack.includes(el)) return; stack = stack.filter(x => x !== el); el.remove(); sync(); end?.() };
  document.body.append(el); stack.push(el); sync(); on(el, { shut: el.shut }); return el;
}
export const closeAll = () => [...stack].reverse().forEach(x => x.shut());

/* ---------- звук и плашка события ---------- */
let audio; document.addEventListener('pointerdown', () => { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume() });
const beep = () => { if (!audio) return; const n = audio.currentTime; [660, 880].forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), d = n + i * .18; o.frequency.value = f; g.gain.setValueAtTime(.3, d); g.gain.exponentialRampToValueAtTime(.001, d + .25); o.connect(g).connect(audio.destination); o.start(d); o.stop(d + .26) }) };
export function notice(icon, title, text = '', tap) {
  $('#notice')?.remove(); buzz(); beep(); const b = document.createElement('button'); b.id = 'notice'; b.setAttribute('role', 'alert');
  b.innerHTML = `<i>${ic(icon)}</i><span><b>${esc(title)}</b>${text ? `<small>${esc(text)}</small>` : ''}</span>`; b.onclick = () => { b.remove(); tap?.() }; document.body.append(b); setTimeout(() => b.remove(), 7000);
}

/* ---------- чат ---------- */
const ROLE = { p: 'passenger', d: 'driver', a: 'admin' };
export function chat(as, who, title, quick = []) {
  let last = '', timer, live = true;
  const o = overlay(esc(title), `<div class="msgs"></div>${quick.length ? `<div class="chips quick">${quick.map(q => `<button data-act="quick">${t(q)}</button>`).join('')}</div>` : ''}<form class="say"><input class="in" maxlength="500" placeholder="${t('write')}" aria-label="${t('write')}" autocomplete="off"><button class="btn" aria-label="${t('sendOffer')}">${ic('send')}</button></form>`, { cls: 'chat', end: () => { live = false; clearTimeout(timer) } });
  const box = $('.msgs', o), inp = $('input', o);
  const load = async () => { clearTimeout(timer); try { const l = await rpc('chat_list', { as, ...who }, ROLE[as]); const h = l.map(m => `<p class="${m.me ? 'me' : ''}">${esc(m.text)}<small>${when(m.at)}${m.me && m.seen ? ' ✓✓' : ''}</small></p>`).join('') || `<div class="empty">${t(!who.ord && !who.book && as !== 'a' ? 'supportHint' : 'noMsg')}</div>`; if (h !== last) { box.innerHTML = last = h; box.scrollTop = 1e6 } } catch (e) { if (!e.message.includes('net')) { toast(errText(e)); live = false } } if (live) timer = setTimeout(load, 3500) };
  const say = (x, b) => guard(b, async () => { if (!x.trim()) return; await rpc('chat_send', { as, ...who, text: x }, ROLE[as]); inp.value = ''; await load() });
  $('form', o).onsubmit = e => { e.preventDefault(); say(inp.value, $('.say .btn', o)) }; on(o, { quick: b => say(b.textContent, b) }); load();
}
export async function receipt(as, id) { const { img } = await rpc('order_receipt', { as, id }, ROLE[as]); if (img) overlay(t('receipt'), `<div class="body"><img class="receipt" alt="${t('receipt')}" src="${esc(img)}"></div>`) }

/* ---------- геопозиция: браузер, а если он не даёт — Telegram ---------- */
const viaTg = cb => { const L = tg?.LocationManager; if (!L) return cb(null); const get = () => L.getLocation(p => cb(p ? { lat: p.latitude, lon: p.longitude, hd: p.course } : null)); L.isInited ? get() : L.init(get) };
export const geo = () => new Promise(r => { const alt = () => viaTg(r); navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => r({ lat: p.coords.latitude, lon: p.coords.longitude }), alt, { enableHighAccuracy: true, timeout: 9000 }) : alt() });
export function watchPos(cb) { let iv, w; const alt = () => { iv ??= setInterval(() => viaTg(p => p && cb(p)), 4000) };
  if (navigator.geolocation) w = navigator.geolocation.watchPosition(p => cb({ lat: p.coords.latitude, lon: p.coords.longitude, hd: p.coords.heading, v: p.coords.speed }), e => { if (tg?.LocationManager) alt(); else cb(null) }, { enableHighAccuracy: true, maximumAge: 2000 }); else alt();
  return () => { if (w != null) navigator.geolocation.clearWatch(w); clearInterval(iv) } }

/* ---------- места в машине ---------- */
export const seatRow = (all, left, mine = 0) => `<div class="seats" role="img" aria-label="${t('freeOf', { n: left, a: all })}">${Array.from({ length: all }, (_, i) => `<i class="${i < all - left - mine ? 'busy' : i < all - left ? 'mine' : ''}"></i>`).join('')}<span>${left > 0 ? t('freeOf', { n: left, a: all }) : t('full')}</span></div>`;
export const kmText = m => m < 950 ? Math.max(10, Math.round(m / 10) * 10) + ' ' + t('m') : (m / 1000).toFixed(m < 9500 ? 1 : 0).replace('.', ',') + ' ' + t('km');

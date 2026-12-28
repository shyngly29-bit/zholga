// Координаты: OpenStreetMap (ODbL). Посёлки и адреса лежат в data/towns.json и data/addr.
const LAT = { а: 'a', ә: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'k', л: 'l', м: 'm', н: 'n', ң: 'ng', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ұ: 'u', ү: 'u', ф: 'f', х: 'kh', һ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', і: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' };
export const latin = s => s.replace(/[а-яёәғқңөұүһі]/gi, c => { const l = LAT[c.toLowerCase()] ?? c; return c === c.toLowerCase() ? l : l.charAt(0).toUpperCase() + l.slice(1) });
const P = (kk, ru, lat, lon, shop) => ({ kk, ru, lat, lon, shop });
export const HOME = { id: 1905127946, kk: 'Темірбек Жүргенов', ru: 'Темирбек Жургенов', en: 'Temirbek Zhurgenov', lat: 50.4309, lon: 60.4966, km: 0, own: 1, pop: 7292, f: 1 };
export const SPOTS = [
  P('Аудандық аурухана', 'Районная больница', 50.43622, 60.49179), P('Аудан әкімдігі', 'Акимат района', 50.43134, 60.49607),
  P('Теміржол вокзалы', 'Железнодорожный вокзал', 50.42539, 60.48623), P('Орталық дәріхана', 'Центральная аптека', 50.43017, 60.49795, 1),
  P('Қазпошта', 'Казпочта', 50.43188, 60.49691), P('Halyk Bank', 'Halyk Bank', 50.43349, 60.49682),
  P('«Целинник» мәдениет үйі', 'Дом культуры «Целинник»', 50.43059, 60.49715), P('Т. Жүргенов атындағы мектеп', 'Школа им. Т. Жургенова', 50.43286, 60.50646),
  P('М. Жұмабаев атындағы мектеп', 'Школа им. М. Жумабаева', 50.43035, 60.49309), P('Көпсалалы колледж', 'Многопрофильный колледж', 50.43212, 60.49081),
  P('Орталық мешіт', 'Центральная мечеть', 50.42762, 60.4888), P('Аудандық сот', 'Районный суд', 50.42719, 60.48782),
  P('Орталық саябақ', 'Центральный парк', 50.43287, 60.49422), P('Спорт кешені', 'Спорткомплекс', 50.42669, 60.49025),
  P('Өрт сөндіру бөлімі', 'Пожарная часть', 50.43378, 60.49118), P('«Назерке» супермаркеті', 'Супермаркет «Назерке»', 50.42733, 60.4908, 1),
  P('«Гүлден» дүкені', 'Магазин «Гульден»', 50.43272, 60.48724, 1), P('«Гүлім» дүкені', 'Магазин «Гулим»', 50.43234, 60.49835, 1),
  P('«Диас» дүкені', 'Магазин «Диас»', 50.43271, 60.52295, 1), P('«Мөлдір» мейрамханасы', 'Ресторан «Молдир»', 50.43323, 60.49554, 1),
  P('«Қарақат» мейрамханасы', 'Ресторан «Каракат»', 50.42628, 60.48949, 1), P('Qazaq Oil (шығыс)', 'Qazaq Oil (восток)', 50.42756, 60.51626),
  P('Qazaq Oil (батыс)', 'Qazaq Oil (запад)', 50.43103, 60.46105)];
['District hospital', 'District administration', 'Railway station', 'Central pharmacy', 'Post office', 'Halyk Bank', 'Tselinnik culture centre', 'T. Zhurgenov school', 'M. Zhumabayev school', 'Multidisciplinary college', 'Central mosque', 'District court', 'Central park', 'Sports centre', 'Fire station', 'Nazerke supermarket', 'Gulden shop', 'Gulim shop', 'Dias shop', 'Moldir restaurant', 'Karakat restaurant', 'Qazaq Oil (east)', 'Qazaq Oil (west)'].forEach((en, i) => SPOTS[i].en = en);
// Список посёлков загружается один раз; до загрузки работает сам Жургенов.
export let TOWNS = [HOME];
export const loadTowns = () => TOWNS.length > 1 ? Promise.resolve(TOWNS) : fetch(new URL('../data/towns.json', import.meta.url)).then(r => r.json()).then(l => TOWNS = l.map(([id, kk, ru, lat, lon, km, own, pop, f]) => id === HOME.id ? HOME : { id, kk, ru, en: latin(kk), lat, lon, km, own, pop, f }));

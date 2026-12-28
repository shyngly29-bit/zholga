// Выбор машины: марка → модель, цвет, места. Места подставляются по модели, водитель может поправить.
import { $, esc, t, ic, overlay, on, buzz } from './core.js';
// «Модель:мест для пассажиров:как пишут кириллицей», без числа — 4 места
const RAW = {
  'Lada|лада ваз жигули': 'Granta::гранта,Priora::приора,Vesta::веста,Largus:4:ларгус,Largus 7:6:ларгус,Kalina::калина,Niva::нива,XRAY::икс рей,2104,2105,2106,2107,2109,2110,2111,2112,2114,2115',
  'Toyota|тойота': 'Camry::камри,Corolla::королла,RAV4::рав,Land Cruiser:6:ленд крузер,Land Cruiser Prado:6:прадо,Highlander:6:хайлендер,Avensis::авенсис,Carina::карина,Ipsum:6:ипсум,Estima:7:эстима,Alphard:7:альфард,Sienna:7:сиенна,Hiace:8:хайс',
  'Hyundai|хундай хендай хёндэ': 'Accent::акцент,Elantra::элантра,Sonata::соната,Creta::крета,Tucson::туссан,Santa Fe::санта фе,Starex:8:старекс,Staria:8:стария',
  'Kia|киа кия': 'Rio::рио,Cerato::серато,Optima::оптима,K5,Sportage::спортейдж,Sorento:6:соренто,Carnival:7:карнивал',
  'Chevrolet|шевроле': 'Cobalt::кобальт,Nexia::нексия,Onix::оникс,Aveo::авео,Cruze::круз,Lacetti::лачетти,Malibu::малибу,Captiva:6:каптива,Spark::спарк,Damas:6:дамас',
  'Daewoo|дэу деу': 'Nexia::нексия,Matiz::матиз,Gentra::джентра', 'Ravon|равон': 'Nexia R3::нексия,Gentra::джентра,R2,R4',
  'Volkswagen|фольксваген': 'Polo::поло,Passat::пассат,Golf::гольф,Jetta::джетта,Vento::венто,Sharan:6:шаран,Caravelle:8:каравелла,Transporter:8:транспортер',
  'Audi|ауди': '80,100,A4,A6,Q7:6', 'BMW|бмв': '3,5,X5', 'Mercedes-Benz|мерседес': '190,C,E,S,V:7,Vito:8:вито,Sprinter:8:спринтер',
  'Nissan|ниссан': 'Almera::альмера,Qashqai::кашкай,X-Trail::икс трейл,Teana::теана,Patrol:6:патрол', 'Mitsubishi|мицубиси митсубиси': 'Lancer::лансер,Galant::галант,Outlander::аутлендер,Pajero:6:паджеро,Delica:7:делика,L200',
  'Renault|рено': 'Logan::логан,Sandero::сандеро,Duster::дастер', 'Skoda|шкода': 'Octavia::октавия,Rapid::рапид,Superb::суперб', 'Opel|опель': 'Astra::астра,Vectra::вектра,Omega::омега,Zafira:6:зафира',
  'Mazda|мазда': '3,6,626,CX-5', 'Honda|хонда': 'Accord::аккорд,Civic::цивик,CR-V,Odyssey:6:одиссей', 'Subaru|субару': 'Forester::форестер,Outback::аутбек,Legacy::легаси', 'Ford|форд': 'Focus::фокус,Mondeo::мондео,Galaxy:6:галакси,Transit:8:транзит',
  'Chery|чери': 'Tiggo 2::тигго,Tiggo 4::тигго,Tiggo 7::тигго,Tiggo 8:6:тигго,Arrizo 8::арризо', 'Haval|хавал': 'Jolion::джолион,H6,M6,Dargo::дарго', 'Geely|джили': 'Coolray::кулрей,Atlas::атлас,Monjaro::монжаро,Emgrand::эмгранд',
  'Changan|чанган': 'Alsvin::алсвин,CS35,CS55,UNI-K', 'JAC|джак': 'J7,S3,S5', 'ГАЗ|gaz волга': '3110,31105,Соболь:6,ГАЗель:8', 'УАЗ|uaz': 'Патриот,Хантер,Буханка:8'
};
const CARS = Object.entries(RAW).map(([k, l]) => { const [brand, al] = k.split('|'); return { brand, al, models: l.split(',').map(m => { const [name, n, a = ''] = m.split(':'); return { name, seats: +n || 4, find: `${brand} ${name} ${al} ${a}`.toLowerCase() } }) } });
export const COLORS = { white: '#f7f7f4', silver: '#c5c9ce', gray: '#7d8188', black: '#1c1d22', blue: '#2b4fa2', sky: '#7fb2dd', red: '#c22f2f', cherry: '#6d1a2c', green: '#2f6b46', brown: '#6b4a34', beige: '#d8c7a2', yellow: '#e8bf2c' };
export const sw = c => COLORS[c] ? `<em class="sw" style="background:${COLORS[c]}"></em>` : '';
export const carText = d => sw(d.color) + esc(d.car) + (COLORS[d.color] ? ', ' + t('c_' + d.color).toLowerCase() : '');

function pickCar(done) {
  let brand = null; const row = (b, m) => `<button data-act="m" data-b="${b.brand}" data-m="${m.name}" data-n="${m.seats}"><b>${b.brand} ${m.name}</b><small>${t('carSeats1', { n: m.seats })}</small></button>`;
  const o = overlay(t('car'), `<div class="find"><input class="in" id="cq" autocomplete="off" maxlength="40" placeholder="${t('carFind')}"></div><div class="list"></div>`), q = $('#cq', o), list = $('.list', o);
  const draw = () => { const v = q.value.trim().toLowerCase().replace(/\s+/g, ' '), w = v.split(' ');
    list.innerHTML = v ? CARS.flatMap(b => b.models.filter(m => w.every(x => (' ' + m.find).includes(' ' + x))).map(m => row(b, m))).slice(0, 40).join('') + `<button data-act="own"><b>${t('carOwn', { c: esc(q.value.trim()) })}</b></button>`
      : brand ? `<button data-act="all"><b>‹ ${t('carAll')}</b></button>` + brand.models.map(m => row(brand, m)).join('') : CARS.map((b, i) => `<button data-act="b" data-i="${i}"><b>${b.brand}</b><small>${b.models.slice(0, 3).map(m => m.name).join(', ')}</small></button>`).join(''); list.scrollTop = 0 };
  q.oninput = draw; draw(); on(o, { b: b => { brand = CARS[b.dataset.i]; draw() }, all: () => { brand = null; draw() }, m: b => { o.shut(); done(b.dataset.b + ' ' + b.dataset.m, +b.dataset.n) }, own: () => { const v = q.value.trim(); o.shut(); done(v, null) } });
}
// блок полей для заявки и для «Моя машина»; значения лежат в c = { car, color, seats }
export const carFields = c => `<div class="carbox" data-car>${carInner(c)}</div>`;
const carInner = c => `<div class="fld"><span>${t('car')}</span><button type="button" class="in carbtn" data-act="cpick">${c.car ? `<b>${esc(c.car)}</b>` : `<span class="mut">${t('carPick')}</span>`}${ic('back')}</button></div>
  <div class="fld"><span>${t('color')}</span><div class="sws" role="group" aria-label="${t('color')}">${Object.keys(COLORS).map(k => `<button type="button" data-act="ccol" data-v="${k}" aria-pressed="${k === c.color}">${sw(k)}<small>${t('c_' + k)}</small></button>`).join('')}</div></div>
  <div class="line"><div><b>${t('carSeats')}</b><br><small>${t('noDriver')}</small></div><div class="step"><button type="button" data-act="cseat" data-d="-1" aria-label="−">−</button><output>${c.seats}</output><button type="button" data-act="cseat" data-d="1" aria-label="+">+</button></div></div>`;
export const carActs = (root, c) => { const draw = () => { $('[data-car]', root).innerHTML = carInner(c) }; return {
  cpick: () => pickCar((car, n) => { c.car = car; if (n) c.seats = n; draw(); buzz() }), ccol: b => { c.color = b.dataset.v; draw() }, cseat: b => { c.seats = Math.min(8, Math.max(1, c.seats + +b.dataset.d)); draw() } } };
export const carCheck = c => { if (!c.car) throw Error('empty_car'); if (!c.color) throw Error('empty_color') };

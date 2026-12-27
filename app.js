'use strict';

/* =========================================================
   ОборотАКТИВ — статический фронтенд-прототип MVP
   По умолчанию данные хранятся в localStorage (GitHub Pages/demo).
   Локальный preview может включить backend через относительный /api.
   ========================================================= */

const DB_KEY = 'resource_platform_db_v1';
const SESSION_KEY = 'resource_platform_session_v1';
const CART_KEY = 'resource_platform_cart_v1';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const esc = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const pad = number => String(number).padStart(2, '0');
const isoDate = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const today = () => isoDate(new Date());
const addDays = (days, base = new Date()) => {
  const date = new Date(base);
  date.setDate(date.getDate() + days);
  return isoDate(date);
};
const formatDate = value => {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
};
const formatDateTime = value => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
};
const money = value => `${new Intl.NumberFormat('ru-RU').format(Number(value) || 0)} ₽`;
const uid = prefix => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
const daysBetween = (from, to) => Math.ceil((new Date(`${to}T00:00:00`) - new Date(`${from}T00:00:00`)) / 86400000);

const icons = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  map: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  shield: '<path d="M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
  box: '<path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="m3 8 9 5 9-5"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  chat: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  settings: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="2" fill="currentColor" stroke="none"/><circle cx="7" cy="18" r="2" fill="currentColor" stroke="none"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  filter: '<path d="M4 5h16l-6 7v5l-4 2v-7L4 5Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 21h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  alert: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
  star: '<path d="m12 2 3 6 7 .9-5 4.8 1.2 6.8L12 17.5 5.8 20.5 7 13.7 2 8.9 9 8Z"/>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>',
  home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v11h14V10M9 21v-7h6v7"/>',
  package: '<path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="m3 8 9 5 9-5v8l-9 5-9-5V8Z"/><path d="M12 13v8"/>',
  cart: '<circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 8H6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  equipment: '<path d="M4 17h16M6 17V9h8v8M14 12h4l2 3v2M8 9V5h4v4"/><circle cx="8" cy="19" r="2"/><circle cx="17" cy="19" r="2"/>',
  money: '<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M7 9h.01M17 16h.01"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-5L3 9"/><path d="M3 4v5h5M4 13a8 8 0 0 0 14 5l3-3"/><path d="M21 20v-5h-5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
};
const icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.box}</svg>`;

const LOCATION_CITIES = ['Рыбинск', 'Ярославль', 'Ростов', 'Углич', 'Тутаев', 'Переславль-Залесский', 'Данилов', 'Пошехонье', 'Любим'];

const CONTENT_ITEMS = [
  { id: 'm1', kind: 'article', category: 'Аренда', title: 'Как подготовить оборудование к аренде', description: 'Проверьте состояние, комплектацию и документы перед передачей техники.', content: '1. Проверьте техническое состояние и работу оборудования.\n2. Сверьте комплектацию с описанием в объявлении.\n3. Сфотографируйте оборудование и документы.\n4. Зафиксируйте дату, время и условия передачи в акте.' },
  { id: 'm2', kind: 'article', category: 'Безопасность', title: 'Как проверить состояние оборудования', description: 'Практический список проверки перед продажей или арендой.', content: 'Осмотрите корпус, крепления и подключаемые узлы.\nПроверьте работу оборудования вхолостую.\nУбедитесь, что документы и паспорт техники совпадают с характеристиками.\nОбсудите неисправности до подписания договора.' },
  { id: 'm3', kind: 'article', category: 'Сделки', title: 'Чек-лист приёма-передачи', description: 'Минимальный набор действий для фиксации передачи техники.', content: 'Укажите стороны сделки и оборудование.\nЗафиксируйте дату и место передачи.\nОпишите состояние и комплектацию.\nПодпишите акт обеими сторонами.\nСохраните фотографии и документы.' },
  { id: 'm4', kind: 'document', category: 'Шаблоны', title: 'Договор купли-продажи', description: 'Базовый текстовый шаблон для заполнения реквизитов сторон.', format: 'TXT', content: 'ДОГОВОР КУПЛИ-ПРОДАЖИ ОБОРУДОВАНИЯ\n\nПродавец: ______________________________\nПокупатель: _____________________________\nОборудование: __________________________\nЦена: ___________________________________\nДата передачи: __________________________\n\nПодписи сторон: _________________________\n\nШаблон для заполнения. Перед использованием проверьте юридические требования.' },
  { id: 'm5', kind: 'document', category: 'Шаблоны', title: 'Акт приёма-передачи', description: 'Шаблон фиксации состояния и комплектации оборудования.', format: 'TXT', content: 'АКТ ПРИЁМА-ПЕРЕДАЧИ ОБОРУДОВАНИЯ\n\nСторона 1: _____________________________\nСторона 2: _____________________________\nОборудование: __________________________\nСостояние: ______________________________\nКомплектация: ___________________________\nДата и место: ___________________________\n\nПодписи: _______________________________\n\nШаблон для заполнения.' },
  { id: 'm6', kind: 'document', category: 'Финаудит', title: 'Чек-лист финаудита', description: 'CSV для открытия в Excel: параметры и контакт для проверки.', format: 'CSV', content: 'Поле;Значение\nМесто установки;\nГабариты;\nМощность;\nКонтактное лицо;\nEmail;\nТелефон;\nСсылки на документы;' },
];

function defaultDB() {
  const start = addDays(-20);
  const end = addDays(340);
  const nextPayment = addDays(3);
  return {
    users: [
      { id: 'u_company', role: 'company', name: 'Строительная компания', legalName: 'ООО «СтройРесурс»', display: 'Строительная компания', companyType: 'Строительная', region: 'Рыбинск', publicId: 1042, verified: true, rating: 4.8, dealsCount: 12, email: 'company@demo.ru', phone: '+7 (900) 000-10-42', inn: '7612000001', package: 'premium', packageStatus: 'active', packageExpires: addDays(50) },
      { id: 'u_company2', role: 'company', name: 'Производственная компания', legalName: 'ООО «МеталлПром»', display: 'Производственная компания', companyType: 'Производственная', region: 'Рыбинск', publicId: 2087, verified: true, rating: 5.0, dealsCount: 8, email: 'metal@demo.ru', phone: '+7 (900) 000-20-87', inn: '7612000002', package: 'basic', packageStatus: 'active', packageExpires: addDays(20) },
      { id: 'u_company3', role: 'company', name: 'Торговая компания', legalName: 'ИП Соколов А. В.', display: 'Торговая компания', companyType: 'Торговая', region: 'Рыбинск', publicId: 3310, verified: true, rating: 4.6, dealsCount: 3, email: 'trade@demo.ru', phone: '+7 (900) 000-33-10', inn: '7612000003', package: 'basic', packageStatus: 'active', packageExpires: addDays(12) },
      { id: 'u_buyer', role: 'company', name: 'Торговая компания', legalName: 'ООО «ТехноТорг»', display: 'Торговая компания', companyType: 'Торговая', region: 'Рыбинск', publicId: 4120, verified: true, rating: 4.9, dealsCount: 5, email: 'buyer@demo.ru', phone: '+7 (900) 000-41-20', inn: '7612000004', package: 'basic', packageStatus: 'active', packageExpires: addDays(25) },
      { id: 'u_individual', role: 'individual', name: 'Иван Петров', legalName: 'Иван Петров', display: 'Иван Петров', region: 'Рыбинск', publicId: 5501, verified: true, rating: 5.0, dealsCount: 2, email: 'individual@demo.ru', phone: '+7 (900) 000-55-01', inn: '' },
      { id: 'u_admin', role: 'admin', name: 'Администратор', legalName: 'Администратор', display: 'Администратор', region: 'Рыбинск', publicId: 1, verified: true, email: 'admin@demo.ru' },
      { id: 'u_partner', role: 'partner', name: 'Рыбинск Логистика', legalName: 'ООО «Рыбинск Логистика»', display: 'Рыбинск Логистика', region: 'Рыбинск', publicId: 7001, verified: true, email: 'partner@demo.ru', services: ['delivery', 'audit', 'instruction'] },
      { id: 'u_newco', role: 'company', name: 'Сервисная компания', legalName: 'ООО «Новые Технологии»', display: 'Сервисная компания', companyType: 'Сервисная', region: 'Рыбинск', publicId: 8301, verified: false, rating: 0, dealsCount: 0, email: 'newco@demo.ru', inn: '7612000008' },
      { id: 'u_company4', role: 'company', name: 'СтройМаркет', legalName: 'ООО «СтройМаркет»', display: 'СтройМаркет', companyType: 'Строительная', region: 'Рыбинск', publicId: 8402, verified: true, rating: 4.7, dealsCount: 4, email: 'stroy@demo.ru', phone: '+7 (900) 000-84-02', inn: '7612000042', package: 'basic', packageStatus: 'active', packageExpires: addDays(28) },
      { id: 'u_company5', role: 'company', name: 'МеталлСнаб', legalName: 'ООО «МеталлСнаб»', display: 'МеталлСнаб', companyType: 'Производственная', region: 'Ярославль', publicId: 8503, verified: true, rating: 4.9, dealsCount: 7, email: 'metall@demo.ru', phone: '+7 (900) 000-85-03', inn: '7612000043', package: 'premium', packageStatus: 'active', packageExpires: addDays(45) },
      { id: 'u_individual2', role: 'individual', name: 'Мария Соколова', legalName: 'Мария Соколова', display: 'Мария Соколова', region: 'Углич', publicId: 5602, verified: true, rating: 4.8, dealsCount: 1, email: 'maria@demo.ru', phone: '+7 (900) 000-56-02', inn: '' }
    ],
    listings: [
      { id: 'l1', ownerId: 'u_company', type: 'rent', category: 'Строительная техника', subcategory: 'Экскаваторы', title: 'Экскаватор CAT 320', description: 'Работоспособный экскаватор после планового обслуживания. Готов к аренде, есть документация и инструктаж по эксплуатации.', condition: 'Б/у', specs: { manufacturer: 'CAT', year: '2018', power: '150 л.с.', weight: '20 т', dimensions: '8000 × 2500 × 3000 мм' }, price: 45000, rentPeriod: 'мес.', deposit: 50000, location: 'Рыбинск', delivery: true, photoCount: 6, video: false, instruction: true, docs: true, status: 'active', createdAt: addDays(-4) },
      { id: 'l2', ownerId: 'u_company2', type: 'sale', category: 'Металлообрабатывающие станки', subcategory: 'Токарные станки', title: 'Токарный станок 16К20', description: 'Токарный станок в рабочем состоянии. Подходит для серийной и единичной обработки металла.', condition: 'Б/у', specs: { manufacturer: 'Станкостроительный завод', year: '2015', power: '7,5 кВт', dimensions: '2200 × 1100 × 1500 мм', cnc: 'Нет' }, price: 380000, location: 'Ярославль', delivery: true, photoCount: 4, video: false, instruction: false, docs: true, status: 'active', createdAt: addDays(-7) },
      { id: 'l3', ownerId: 'u_company3', type: 'sale', category: 'Энергетическое оборудование', subcategory: 'Генераторы', title: 'Дизельный генератор 100 кВт', description: 'Новый генератор с гарантией и паспортом. Можно организовать доставку через партнёра платформы.', condition: 'Новое', specs: { manufacturer: 'FG Wilson', year: '2020', power: '100 кВт', voltage: '400 В', fuel: 'Дизель' }, price: 620000, location: 'Углич', delivery: true, photoCount: 5, video: true, instruction: true, docs: true, status: 'active', createdAt: addDays(-2) },
      { id: 'l4', ownerId: 'u_company', type: 'rent', category: 'Энергетическое оборудование', subcategory: 'Компрессоры', title: 'Винтовой компрессор 11 кВт', description: 'Компрессор для производственных задач. Аренда по дням, возможен инструктаж перед запуском.', condition: 'Б/у', specs: { manufacturer: 'Atlas Copco', year: '2019', power: '11 кВт', pressure: '8 бар' }, price: 12000, rentPeriod: 'день', deposit: 20000, location: 'Рыбинск', delivery: false, photoCount: 3, video: false, instruction: true, docs: false, status: 'active', createdAt: addDays(-10) },
      { id: 'l5', ownerId: 'u_company2', type: 'sale', category: 'Складское / Логистическое', subcategory: 'Погрузчики', title: 'Вилочный погрузчик Toyota 8FD', description: 'Погрузчик после диагностики. На модерации перед публикацией в каталоге.', condition: 'После ремонта', specs: { manufacturer: 'Toyota', year: '2017', power: '80 л.с.', weight: '4,5 т' }, price: 450000, location: 'Рыбинск', delivery: true, photoCount: 4, video: false, instruction: false, docs: true, status: 'pending', createdAt: today() },
      { id: 'l6', ownerId: 'u_company', type: 'rent', category: 'Деревообрабатывающее', subcategory: 'Пилорамы', title: 'Ленточная пилорама ЛП-80', description: 'Пилорама для аренды на срок от одного месяца. Есть чек-лист подготовки и инструктаж.', condition: 'Б/у', specs: { manufacturer: 'ЛП-80', year: '2021', power: '15 кВт', dimensions: '4200 × 1800 × 1600 мм' }, price: 28000, rentPeriod: 'мес.', deposit: 30000, location: 'Рыбинск', delivery: true, photoCount: 4, video: false, instruction: true, docs: true, status: 'active', createdAt: addDays(-1) },
      { id: 'l7', ownerId: 'u_company3', type: 'sale', category: 'Сельскохозяйственное', subcategory: 'Тракторы', title: 'Трактор МТЗ-82.1', description: 'Трактор в хорошем состоянии, готов к продаже. Документы в порядке.', condition: 'Б/у', specs: { manufacturer: 'МТЗ', year: '2016', power: '81 л.с.', weight: '3,8 т' }, price: 550000, location: 'Ростов', delivery: true, photoCount: 5, video: false, instruction: false, docs: true, status: 'active', createdAt: addDays(-12) },
      { id: 'l8', ownerId: 'u_company4', type: 'sale', category: 'Строительная техника', subcategory: 'Бетономешалки', title: 'Бетономешалка BMS-130', description: 'Новая бетономешалка для небольших строительных работ, есть документация.', condition: 'Новое', specs: { manufacturer: 'BMS', year: '2024', power: '1,1 кВт', dimensions: '1200 × 700 × 1000 мм' }, price: 45000, location: 'Рыбинск', delivery: true, photoCount: 4, video: false, instruction: true, docs: true, status: 'active', createdAt: addDays(-3) },
      { id: 'l9', ownerId: 'u_company5', type: 'rent', category: 'Энергетическое оборудование', subcategory: 'Генераторы', title: 'Инверторный генератор 5 кВт', description: 'Генератор для выездных работ, аренда по дням с инструктажем.', condition: 'Б/у', specs: { manufacturer: 'Honda', year: '2022', power: '5 кВт' }, price: 2500, rentPeriod: 'день', deposit: 5000, location: 'Ярославль', delivery: false, photoCount: 3, video: false, instruction: true, docs: true, status: 'active', createdAt: addDays(-2) },
      { id: 'l10', ownerId: 'u_company4', type: 'sale', category: 'Материалы', subcategory: 'Текстиль', title: 'Ткань для спецодежды', description: 'Плотная ткань для пошива спецодежды, рулонами.', condition: 'Новое', specs: { materialType: 'Ткань', composition: '100% хлопок', size: 'Ширина 150 см, рулон 50 м' }, price: 18500, location: 'Рыбинск', delivery: true, photoCount: 3, video: false, instruction: false, docs: false, status: 'active', createdAt: addDays(-1) },
      { id: 'l11', ownerId: 'u_buyer', type: 'purchase', category: 'Складское / Логистическое', subcategory: 'Погрузчики', title: 'Нужен погрузчик для склада', description: 'Ищем погрузчик для склада с доставкой по Рыбинску.', condition: 'Б/у', specs: { manufacturer: 'Toyota', year: '2018' }, price: 300000, location: 'Рыбинск', delivery: false, photoCount: 2, video: false, instruction: false, docs: false, status: 'active', createdAt: addDays(-4) },
      { id: 'l12', ownerId: 'u_company5', type: 'sale', category: 'Материалы', subcategory: 'Металл', title: 'Металлический лист 2 мм', description: 'Лист стали для производства и строительства, нарезка по размеру.', condition: 'Новое', specs: { materialType: 'Сталь', composition: 'Сталь 09Г2С', size: '1500 × 6000 мм' }, price: 12000, location: 'Углич', delivery: true, photoCount: 4, video: false, instruction: false, docs: false, status: 'active', createdAt: addDays(-5) },
      { id: 'l13', ownerId: 'u_company4', type: 'rent', category: 'Строительная техника', subcategory: 'Леса', title: 'Леса строительные 4 яруса', description: 'Комплект лесов для фасадных работ, аренда на месяц.', condition: 'Б/у', specs: { manufacturer: 'СтройЛес', year: '2021', power: '4 яруса' }, price: 1500, rentPeriod: 'мес.', deposit: 3000, location: 'Ростов', delivery: true, photoCount: 3, video: false, instruction: true, docs: false, status: 'active', createdAt: addDays(-6) },
      { id: 'l14', ownerId: 'u_company5', type: 'purchase', category: 'Материалы', subcategory: 'Текстиль', title: 'Нужна ткань для спецодежды', description: 'Ищем плотную ткань для пошива спецодежды, под размер заказа.', condition: 'Новое', specs: { materialType: 'Ткань', composition: 'Хлопок или смесь', size: 'Ширина от 140 см' }, price: 25000, location: 'Ярославль', delivery: false, photoCount: 2, video: false, instruction: false, docs: false, status: 'active', createdAt: addDays(-2) }
    ],
    deals: [
      { id: 'd1', listingId: 'l1', sellerId: 'u_company', buyerId: 'u_buyer', type: 'rent', status: 'active', createdAt: start, rental: { start, end, amount: 45000, paymentDay: Number(nextPayment.slice(-2)), paymentStatus: 'pending', nextPayment }, messages: [
        { from: 'system', text: 'Сделка создана после отклика на объявление.', at: `${start}T10:00:00` },
        { from: 'u_company', text: 'Здравствуйте! Подтверждаю доступность оборудования на указанный период.', at: `${start}T11:20:00` },
        { from: 'u_buyer', text: 'Добрый день! Подтверждаю условия. Подготовим документы.', at: `${start}T12:05:00` }
      ] },
      { id: 'd2', listingId: 'l2', sellerId: 'u_company2', buyerId: 'u_individual', type: 'sale', status: 'contract', createdAt: addDays(-8), rental: null, messages: [
        { from: 'system', text: 'Сделка создана после отклика на объявление.', at: `${addDays(-8)}T09:00:00` },
        { from: 'u_company2', text: 'Договор подготовлен, можно загрузить подписанный скан.', at: `${addDays(-7)}T14:30:00` }
      ] }
    ],
    partnerRequests: [
      { id: 'pr1', dealId: 'd1', partnerId: 'u_partner', service: 'delivery', status: 'new', createdAt: addDays(-1), comment: 'Нужна доставка экскаватора по Рыбинску.' },
      { id: 'pr2', dealId: 'd1', partnerId: 'u_partner', service: 'instruction', status: 'accepted', createdAt: addDays(-2), comment: 'Инструктаж перед началом аренды.' }
    ],
    payments: [
      { id: 'pay_demo_1', userId: 'u_company', package: 'premium', amount: null, status: 'demo', createdAt: addDays(-20) },
      { id: 'pay_demo_2', userId: 'u_company2', package: 'basic', amount: null, status: 'demo', createdAt: addDays(-10) }
    ],
    tariffs: {
      basic: { name: 'Базовый', priceMonthly: null, priceYearly: null, listingsLimit: 5 },
      premium: { name: 'Премиум', priceMonthly: null, priceYearly: null, listingsLimit: 50 }
    }
  };
}

function mergeDemoDefaults(target) {
  const seed = defaultDB();
  for (const user of seed.users) if (!target.users.some(item => item.id === user.id)) target.users.push(user);
  for (const listing of seed.listings) if (!target.listings.some(item => item.id === listing.id)) target.listings.push(listing);
  return target;
}

function storageGet(key) {
  try { return localStorage.getItem(key); } catch (error) { return null; }
}
function storageSet(key, value) {
  try { localStorage.setItem(key, value); } catch (error) { /* fallback for restricted preview */ }
}
function storageRemove(key) {
  try { localStorage.removeItem(key); } catch (error) { /* noop */ }
}
let db = (() => {
  try {
    const saved = JSON.parse(storageGet(DB_KEY));
    if (saved && Array.isArray(saved.users) && Array.isArray(saved.listings)) {
      const merged = mergeDemoDefaults(saved);
      storageSet(DB_KEY, JSON.stringify(merged));
      return merged;
    }
  } catch (error) { /* use seed */ }
  const seed = defaultDB();
  storageSet(DB_KEY, JSON.stringify(seed));
  return seed;
})();
let session = (() => {
  try { return JSON.parse(storageGet(SESSION_KEY)); } catch (error) { return null; }
})();
let cart = (() => {
  try {
    const saved = JSON.parse(storageGet(CART_KEY));
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : [];
  } catch (error) { return []; }
})();
const defaultFilters = () => ({ section: 'equipment', q: '', type: 'sale', category: '', condition: '', location: '', minPrice: '', maxPrice: '', sort: 'date' });
const defaultSpecialistFilters = () => ({ q: '', specialty: '', location: '' });
const ui = { filters: defaultFilters(), specialistFilters: defaultSpecialistFilters(), lastRoute: '', pendingVerification: null };

const API_TOKEN_KEY = 'oborotaktiv_api_token';
const apiConfig = window.OBOROTAKTIV_CONFIG || {};
const apiUrl = String(apiConfig.apiUrl || '').replace(/\/+$/, '');
const apiEnabled = Boolean(apiUrl);
const apiIsRemote = apiEnabled && /^https?:\/\//i.test(apiUrl);
let apiToken = apiEnabled ? (storageGet(API_TOKEN_KEY) || '') : '';
let apiDataLoaded = false;
let apiLoading = false;
if (apiEnabled && !apiToken) session = null;

function saveDB() { storageSet(DB_KEY, JSON.stringify(db)); }
function saveSession() { if (session) storageSet(SESSION_KEY, JSON.stringify(session)); else storageRemove(SESSION_KEY); }
function saveCart() { storageSet(CART_KEY, JSON.stringify(cart)); }
function getUser(id) { return db.users.find(user => user.id === id); }
function currentUser() { return session ? getUser(session.userId) : null; }
function getListing(id) { return db.listings.find(listing => listing.id === id); }
function cartItems() { return cart.map(id => getListing(id)).filter(Boolean); }
function cartCount() { return cartItems().length; }
function isInCart(id) { return cart.includes(id); }
function canAddToCart(listing) {
  const materialRent = listing && listing.category === 'Материалы' && listing.type === 'rent';
  return Boolean(listing && listing.status === 'active' && ['sale', 'rent'].includes(listing.type) && !materialRent);
}
function toggleCart(id) {
  if (isInCart(id)) { removeFromCart(id); return; }
  const listing = getListing(id);
  if (!listing) return toast('Объявление не найдено', 'error');
  if (listing.type === 'purchase') return toast('Заявки на покупку не добавляются в корзину', 'error');
  if (!canAddToCart(listing)) return toast('В корзину можно добавить только доступные активные объявления о продаже или аренде', 'error');
  cart.push(id);
  saveCart();
  render();
  toast('Объявление добавлено в корзину');
}
function removeFromCart(id) {
  cart = cart.filter(item => item !== id);
  saveCart();
  render();
  toast('Объявление удалено из корзины');
}
function clearCart() {
  cart = [];
  saveCart();
  render();
  toast('Корзина очищена');
}
function getDeal(id) { return db.deals.find(deal => deal.id === id); }
function userName(user) { return user ? (user.display || user.name || 'Пользователь') : 'Пользователь'; }
function initials(name) { return String(name || 'П').split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase(); }
function roleLabel(role) { return ({ company: 'Компания', individual: 'Физическое лицо', admin: 'Администратор', partner: 'Партнёр' })[role] || 'Пользователь'; }
function dashboardPath(user) { return user && user.role === 'partner' ? 'partner' : 'dashboard'; }
function companyLabel(user, withRating = true) {
  if (!user) return 'Компания';
  const verified = user.verified ? ' ✓ Верифицирована' : '';
  const rating = withRating && user.role === 'company' && user.dealsCount ? ` • ★ ${user.rating || '—'} (${user.dealsCount} сделок)` : '';
  return `${user.display || user.name} • ${user.region || 'Рыбинск'} • ID ${user.publicId || '—'}${verified}${rating}`;
}
function listingStatus(status) {
  return ({ draft: ['Черновик', 'gray'], pending: ['На модерации', 'orange'], active: ['Активно', 'green'], archived: ['Архив', 'gray'], sold: ['Продано', 'blue'], rented: ['Сдано', 'blue'], rejected: ['Отклонено', 'red'] })[status] || [status, 'gray'];
}
function dealStatus(status) {
  return ({ new: ['Новая', 'blue'], agreed: ['Согласование', 'orange'], contract: ['Договор подписан', 'orange'], paid: ['Оплата', 'blue'], transfer: ['Передача', 'blue'], active: ['Активна', 'green'], completed: ['Завершена', 'gray'] })[status] || [status, 'gray'];
}
function statusBadge(status, kind = 'listing') {
  const [label, color] = kind === 'deal' ? dealStatus(status) : listingStatus(status);
  return `<span class="badge badge-${color}">${esc(label)}</span>`;
}
function listingTypeLabel(type) {
  return ({ purchase: 'Покупка', sale: 'Продажа', rent: 'Аренда' })[type] || 'Объявление';
}
function priceLabel(listing) {
  if (listing.type === 'purchase') return `Бюджет: ${money(listing.price)}`;
  return listing.type === 'rent' ? `${money(listing.price)}<small> / ${esc(listing.rentPeriod || 'мес.')}</small>` : money(listing.price);
}
function packageLabel(user) {
  if (!user || !user.package) return 'Пакет не выбран';
  const tariff = db.tariffs[user.package];
  return `${tariff ? tariff.name : user.package}${user.packageStatus === 'active' ? ` • до ${formatDate(user.packageExpires)}` : ''}`;
}
const toastItems = [];
function paintToasts() {
  const root = $('#toast-root');
  if (!root) return;
  root.innerHTML = toastItems.map(item => `<div class="toast ${item.type}">${icon(item.type === 'error' ? 'alert' : 'check', 18)}<span>${esc(item.message)}</span></div>`).join('');
}
function toast(message, type = 'success') {
  const item = { id: uid('toast'), message: String(message), type: type === 'error' ? 'error' : 'success' };
  toastItems.push(item);
  if (toastItems.length > 2) toastItems.splice(0, toastItems.length - 2);
  paintToasts();
  setTimeout(() => {
    const index = toastItems.findIndex(entry => entry.id === item.id);
    if (index >= 0) toastItems.splice(index, 1);
    paintToasts();
  }, 3200);
}
function openModal(title, body, footer = '') {
  $('#modal-root').innerHTML = `<div class="modal-overlay" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h2>${esc(title)}</h2><button class="icon-btn" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button></div><div class="modal-body">${body}</div>${footer ? `<div class="modal-foot">${footer}</div>` : ''}</div></div>`;
}
function closeModal() { $('#modal-root').innerHTML = ''; }
function navigate(path) {
  const hash = `#/${String(path).replace(/^\/+/, '')}`;
  if (location.hash === hash) render(); else location.hash = hash;
}
function getRoute() {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const [pathPart, queryPart = ''] = raw.split('?');
  return { segments: pathPart.split('/').filter(Boolean), query: new URLSearchParams(queryPart) };
}

function machineArt(listing, large = false) {
  const category = listing.category || '';
  let kind = 'machine';
  if (category === 'Материалы') kind = 'material';
  else if (category.includes('Строительная')) kind = 'excavator';
  else if (category.includes('Металло')) kind = 'lathe';
  else if (category.includes('Энергетическое')) kind = 'generator';
  else if (category.includes('Складское')) kind = 'forklift';
  else if (category.includes('Сельскохозяйственное')) kind = 'tractor';
  const start = `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(listing.title || 'Оборудование')}"><rect width="400" height="220" fill="none"/><circle cx="330" cy="35" r="95" fill="#fff" opacity=".28"/><circle cx="45" cy="205" r="75" fill="#fff" opacity=".2"/>`;
  let art = '';
  if (kind === 'material') {
    art = `<g stroke="#080e32" stroke-width="4" stroke-linejoin="round"><path d="M72 157 142 70 270 157Z" fill="#c01f44"/><path d="M112 157 182 70 310 157Z" fill="#f3b4cb"/><rect x="70" y="70" width="260" height="28" rx="14" fill="#0835c5"/><path d="M105 185h190" stroke="#080e32" stroke-width="8" stroke-linecap="round"/></g>`;
  } else if (kind === 'excavator') {
    art = `<g stroke="#080e32" stroke-width="4" stroke-linejoin="round"><rect x="82" y="157" width="190" height="30" rx="15" fill="#080e32"/><rect x="116" y="101" width="112" height="57" rx="8" fill="#0835c5"/><rect x="139" y="66" width="60" height="42" rx="6" fill="#c4b5fd"/><path d="M222 116 278 66 320 119" fill="none" stroke="#c01f44" stroke-width="13"/><path d="m310 112 25 23-35 9Z" fill="#c01f44"/><path d="M104 172h145" stroke="#c4b5fd" stroke-width="5" stroke-dasharray="12 9"/></g>`;
  } else if (kind === 'lathe') {
    art = `<g stroke="#080e32" stroke-width="4" stroke-linejoin="round"><rect x="67" y="154" width="270" height="28" rx="6" fill="#080e32"/><rect x="91" y="93" width="74" height="62" rx="6" fill="#0835c5"/><rect x="183" y="112" width="105" height="43" rx="5" fill="#c4b5fd"/><path d="M288 91v63M304 91v63M298 102h12M298 143h12" fill="none"/><circle cx="128" cy="123" r="15" fill="#fff"/><path d="M128 108v30M113 123h30" stroke="#0835c5"/></g>`;
  } else if (kind === 'generator') {
    art = `<g stroke="#080e32" stroke-width="4" stroke-linejoin="round"><rect x="83" y="65" width="234" height="112" rx="10" fill="#0835c5"/><rect x="105" y="87" width="92" height="62" rx="5" fill="#e9edff"/><path d="M220 91h70M220 108h70M220 125h70M220 142h45" stroke="#c4b5fd"/><path d="m151 96-22 30 28-2-18 30" fill="#c01f44" stroke="#c01f44"/><rect x="67" y="177" width="266" height="14" rx="7" fill="#080e32"/></g>`;
  } else if (kind === 'forklift') {
    art = `<g stroke="#080e32" stroke-width="4" stroke-linejoin="round"><rect x="82" y="111" width="135" height="60" rx="8" fill="#c01f44"/><rect x="107" y="60" width="60" height="55" rx="5" fill="#c4b5fd"/><path d="M250 42v137M270 42v137M250 70h20M250 169h20M270 157h65" fill="none"/><circle cx="120" cy="177" r="22" fill="#080e32"/><circle cx="190" cy="177" r="22" fill="#080e32"/></g>`;
  } else if (kind === 'tractor') {
    art = `<g stroke="#080e32" stroke-width="4" stroke-linejoin="round"><circle cx="125" cy="157" r="40" fill="#080e32"/><circle cx="125" cy="157" r="22" fill="#c4b5fd"/><circle cx="285" cy="169" r="27" fill="#080e32"/><circle cx="285" cy="169" r="13" fill="#c4b5fd"/><rect x="112" y="93" width="135" height="60" rx="9" fill="#0835c5"/><rect x="145" y="52" width="60" height="45" rx="5" fill="#c4b5fd"/><path d="M247 112h50" stroke="#c01f44" stroke-width="10"/></g>`;
  } else {
    art = `<g stroke="#080e32" stroke-width="4" stroke-linejoin="round"><rect x="78" y="70" width="244" height="105" rx="10" fill="#0835c5"/><rect x="105" y="97" width="90" height="50" rx="5" fill="#e9edff"/><path d="M225 100h70M225 120h70M225 140h45" stroke="#c4b5fd"/><rect x="60" y="175" width="280" height="16" rx="8" fill="#080e32"/></g>`;
  }
  return start + art + '</svg>';
}

function isPromoted(listing) {
  if (!listing) return false;
  if (listing.promoted) return true;
  if (listing.promotion === 'demo') return !listing.promotedUntil || new Date(listing.promotedUntil).getTime() > Date.now();
  return false;
}
function promotionCardHtml(listing, isOwner) {
  if (!isOwner || listing.status !== 'active' || listing.type === 'purchase') return '';
  if (isPromoted(listing)) {
    return `<div class="card sidebar-card promo-card"><h3 class="mb-1">Продвижение</h3><p class="small muted">Объявление продвигается${listing.promotedUntil ? ' до ' + esc(new Date(listing.promotedUntil).toLocaleDateString('ru-RU')) : ''}. Оплата пока не подключена.</p></div>`;
  }
  return `<div class="card sidebar-card promo-card"><h3 class="mb-1">Продвижение</h3><p class="small muted">Поднимает объявление в каталоге и на главной, добавляет значок. Пока демо-активация без оплаты, цена будет согласована.</p><div class="admin-actions"><button class="btn btn-outline btn-sm" type="button" data-action="promote-listing" data-id="${esc(listing.id)}" data-plan="7d">7 дней</button><button class="btn btn-primary btn-sm" type="button" data-action="promote-listing" data-id="${esc(listing.id)}" data-plan="30d">30 дней</button></div></div>`;
}
function promotionBadge(listing) {
  return isPromoted(listing) ? '<span class="tag promotion-tag">Продвижение • демо</span>' : '';
}

function listingCard(listing) {
  const owner = getUser(listing.ownerId);
  const [statusLabel, statusColor] = listingStatus(listing.status);
  return `<article class="listing-card">
    <a href="#/listing/${esc(listing.id)}" aria-label="${esc(listing.title)}">
      <div class="listing-art ${listing.type === 'rent' ? 'art-rent' : listing.type === 'purchase' ? 'art-purchase' : 'art-sale'}">${machineArt(listing)}<span class="badge ${listing.type === 'rent' ? 'badge-blue' : 'badge-gray'} art-label">${listingTypeLabel(listing.type)}</span><span class="art-photo-count">${icon('eye', 13)} ${listing.photoCount || 3}</span></div>
    </a>
    <div class="listing-body">
      <div>${statusBadge(listing.status)} <span class="tag">${esc(listing.category)}</span> <span class="tag">${esc(listing.condition)}</span> ${promotionBadge(listing)}</div>
      <a class="listing-title strong" href="#/listing/${esc(listing.id)}">${esc(listing.title)}</a>
      <div class="listing-price">${priceLabel(listing)}</div>
      <div class="listing-meta"><span>${icon('map', 13)} ${esc(listing.location)}</span>${listing.specs && listing.specs.year ? `<span>${icon('calendar', 13)} ${esc(listing.specs.year)} г.</span>` : ''}${listing.specs && listing.specs.power ? `<span>${icon('equipment', 13)} ${esc(listing.specs.power)}</span>` : ''}</div>
      <div class="listing-company"><b>${esc(owner ? owner.display : 'Компания')}</b>${owner ? `<br>${esc(companyLabel(owner, false))}` : ''}</div>
      ${canAddToCart(listing) || isInCart(listing.id) ? `<button class="btn btn-outline btn-sm btn-block listing-cart-button" type="button" data-action="toggle-cart" data-id="${esc(listing.id)}">${icon('cart', 14)} ${isInCart(listing.id) ? 'В корзине — удалить' : 'В корзину'}</button>` : ''}
    </div>
  </article>`;
}

function header() {
  const user = currentUser();
  const route = getRoute().segments[0] || 'home';
  const routeSegments = getRoute().segments;
  const cabinetHref = user ? `#/${dashboardPath(user)}` : '#/auth';
  const addHref = user ? '#/publish' : '#/auth';
  return `<header class="site-header"><div class="container header-inner">
    <a class="logo brand-logo-link" href="#/home" aria-label="ОборотАКТИВ — на главную"><img class="brand-logo" src="assets/logo-transparent.png" alt="ОборотАКТИВ"></a>
    <button class="icon-btn menu-toggle" data-action="toggle-menu" aria-label="Открыть меню">${icon('menu')}</button>
    <nav class="main-nav" id="main-nav">
      <a class="${route === 'catalog' && routeSegments[1] !== 'specialists' ? 'active' : ''}" href="#/catalog" data-action="catalog-section" data-section="equipment">Каталог</a>
      <a class="${['instructions', 'materials'].includes(route) ? 'active' : ''}" href="#/instructions">Инструкции</a>
      <a class="${route === 'documents' ? 'active' : ''}" href="#/documents">Документы</a>
      <a class="nav-subscription ${route === 'packages' ? 'active' : ''}" href="#/packages">Подписка</a>
      <a class="${route === 'support' ? 'active' : ''}" href="#/support">Поддержка</a>
      ${user ? `<a class="${route === 'dashboard' && routeSegments[1] === 'deals' ? 'active' : ''}" href="#/dashboard/deals">Мои заказы</a>` : ''}
      ${user && user.role === 'admin' ? '<a class="admin-panel-link" href="#/admin">Админ-панель</a>' : ''}
      ${user ? `<a class="mobile-cabinet-link" href="${cabinetHref}">${icon('user', 16)} Личный кабинет</a><button class="mobile-logout-link" data-action="logout">Выйти</button>` : '<a class="mobile-auth-link" href="#/login">Войти</a><a class="mobile-auth-link" href="#/register">Регистрация</a>'}
    </nav>
    <div class="header-actions">
      <a class="icon-btn cart-link" href="#/cart" title="Корзина" aria-label="Корзина">${icon('cart', 17)}${cartCount() ? `<span class="cart-count">${cartCount()}</span>` : ''}</a>
      <a class="btn btn-primary btn-sm header-add-listing" href="${addHref}"><span>+ Добавить объявление</span></a>
      ${user ? `<a class="user-chip" href="${cabinetHref}" title="Личный кабинет"><span class="avatar">${esc(initials(userName(user)))}</span><span>${esc(userName(user))}</span></a><a class="icon-btn cabinet-shortcut" href="${cabinetHref}" title="Личный кабинет" aria-label="Личный кабинет">${icon('user', 17)}</a><button class="icon-btn" data-action="logout" title="Выйти" aria-label="Выйти">${icon('logout', 17)}</button>` : `<a class="btn btn-ghost btn-sm" href="#/login">Войти</a><a class="btn btn-primary btn-sm" href="#/register">${icon('user', 15)}<span>Регистрация</span></a>`}
    </div>
  </div></header>`;
}
function footer() {
  const modeText = apiIsRemote ? 'Онлайн-платформа • данные backend' : apiEnabled ? 'Локальная интеграция API • демо-данные backend' : 'Демонстрационный прототип MVP';
  const resetButton = apiEnabled ? '' : '<button data-action="reset-demo">Сбросить демо-данные</button>';
  return `<footer class="site-footer"><div class="container"><div class="footer-inner">
    <div><a class="logo brand-logo-link" href="#/home"><img class="brand-logo footer-brand-logo" src="assets/logo-transparent.png" alt="ОборотАКТИВ"></a><p class="footer-about">Платформа оборота производственных ресурсов. Рыбинск и города Ярославской области.</p></div>
    <div><div class="footer-title">Платформа</div><div class="footer-links"><a href="#/catalog/equipment">Каталог оборудования</a><a href="#/catalog/materials">Материалы</a><a href="#/catalog/specialists">Специалисты</a><a href="#/packages">Пакеты услуг</a><a href="#/jobs">Вакансии и резюме</a></div></div>
    <div><div class="footer-title">Полезное</div><div class="footer-links"><a href="#/instructions">Инструкции</a><a href="#/documents">Документы и шаблоны</a><a href="#/publish">Разместить объявление</a><a href="#/auth">Личный кабинет</a><a href="#/support">Поддержка</a></div></div>
  </div><div class="footer-bottom"><span>© 2026 ОборотАКТИВ • ${modeText}</span>${resetButton}</div></div></footer>`;
}
function layout(content) { return `${header()}<div id="toast-root" aria-live="polite"></div><main>${content}</main>${footer()}`; }
function pageHead(title, subtitle, actions = '') { return `<div class="page-head"><div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>${actions}</div>`; }
function breadcrumb(items) { return `<div class="breadcrumb">${items.map((item, index) => `${index ? '<span>→</span>' : ''}${item.href ? `<a href="${item.href}">${esc(item.label)}</a>` : `<span>${esc(item.label)}</span>`}`).join('')}</div>`; }
function emptyState(title, text, action = '') { return `<div class="card empty"><div class="empty-icon">${icon('box', 26)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div>`; }
function notice(type, text) { const iconsMap = { info: 'info', warning: 'alert', success: 'check', danger: 'alert' }; return `<div class="notice notice-${type}">${icon(iconsMap[type] || 'info', 19)}<div>${text}</div></div>`; }

function packageCards(context = 'public') {
  const user = currentUser();
  const card = key => {
    const tariff = db.tariffs[key];
    const premium = key === 'premium';
    const active = user && user.package === key && user.packageStatus === 'active';
    const price = tariff.priceMonthly ? `${money(tariff.priceMonthly)}<small>в месяц</small>` : `ТБД<small>цена будет согласована</small>`;
    return `<div class="card package-card ${premium ? 'featured' : ''}">${premium ? '<span class="badge badge-blue" style="position:absolute;right:20px;top:20px">Для компаний</span>' : ''}<h3>${esc(tariff.name)}</h3><p class="muted small">${premium ? 'Максимум возможностей для сделок и сервисов' : 'Базовые инструменты для публикации'}</p><div class="package-price">${price}</div><ul class="feature-list">
      <li>${icon('check', 16)}<span>${premium ? 'До 50 активных объявлений' : 'До 5 активных объявлений'}</span></li>
      <li>${icon('check', 16)}<span>Шаблоны договоров и акты</span></li>
      <li>${icon('check', 16)}<span>${premium ? 'Финансовый аудит и подбор через партнёров' : 'Доставка по заявке через партнёра'}</span></li>
      <li>${icon('check', 16)}<span>${premium ? 'Замеры, фотофиксация и инструктаж включены' : 'Чат и базовая поддержка'}</span></li>
    </ul>${active ? '<span class="badge badge-green">Текущий пакет</span>' : `<button class="btn ${premium ? 'btn-primary' : 'btn-outline'} btn-block" data-action="choose-package" data-package="${key}">${context === 'dashboard' ? 'Демо-активировать' : 'Выбрать пакет'}</button>`}</div>`;
  };
  return `<div class="package-grid">${card('basic')}${card('premium')}</div>`;
}

function homePage() {
  const active = db.listings.filter(listing => listing.status === 'active');
  const promotedListings = active.filter(isPromoted).slice(0, 3);
  const categories = [
    { name: 'Строительная техника', icon: 'equipment', text: 'Экскаваторы, краны, погрузчики' },
    { name: 'Металлообрабатывающие станки', icon: 'settings', text: 'Токарные, фрезерные, ЧПУ' },
    { name: 'Энергетическое оборудование', icon: 'money', text: 'Генераторы, компрессоры' },
    { name: 'Складское / Логистическое', icon: 'truck', text: 'Погрузчики и техника' },
  ];
  return `<section class="hero"><div class="container hero-inner"><span class="hero-kicker">${icon('map', 14)} Ярославская область • покупка, продажа и аренда</span><h1>Оборудование и материалы<br><span>в одном месте</span></h1><p>Покупка, продажа и аренда оборудования и материалов для бизнеса. Верифицированные компании, безопасность сделок и сервисы партнёров.</p><form class="hero-search" data-form="home-search"><div class="search-field">${icon('search', 21)}<input name="q" placeholder="Например, экскаватор, ткань или генератор" aria-label="Поиск оборудования и материалов"></div><select name="section" aria-label="Раздел каталога"><option value="equipment">Оборудование</option><option value="materials">Материалы</option></select><select name="type" aria-label="Тип предложения"><option value="sale" selected>Продажа</option><option value="purchase">Покупка</option><option value="rent">Аренда</option></select><button class="btn btn-primary btn-lg" type="submit">Найти ${icon('arrow', 17)}</button></form><div class="hero-stats"><div class="hero-stat"><b>${active.length}</b><span>активных объявлений</span></div><div class="hero-stat"><b>${db.users.filter(user => user.role === 'company' && user.verified).length}</b><span>верифицированных компаний</span></div><div class="hero-stat"><b>4</b><span>ключевые категории</span></div></div><div class="hero-note">${icon('shield', 16)} Компании отображаются обезличенно до начала сделки</div></div></section>
  <div class="container page">
    <section class="section"><div class="section-head"><div><h2>Популярные категории</h2><p>Оборудование для производства и строительства</p></div><a class="btn btn-ghost btn-sm" href="#/catalog">Весь каталог ${icon('arrow', 15)}</a></div><div class="category-grid">${categories.map(category => { const count = active.filter(listing => listing.category === category.name).length; return `<a class="category-card" href="#/catalog" data-action="category-filter" data-category="${esc(category.name)}"><div class="category-icon">${icon(category.icon, 22)}</div><b>${esc(category.name)}</b><span>${count ? `${count} объявлений` : 'Скоро пополнение'}</span></a>`; }).join('')}</div></section>
    <section class="section"><div class="section-head"><div><h2>Свежие объявления</h2><p>Актуальные предложения от верифицированных компаний</p></div><a class="btn btn-outline btn-sm" href="#/catalog">Смотреть все ${icon('arrow', 15)}</a></div><div class="listing-grid">${active.slice(0, 3).map(listingCard).join('')}</div></section>${promotedListings.length ? `<section class="section"><div class="section-head"><div><h2>Продвигаемые объявления</h2><p>Объявления, которые компании выделили в каталоге</p></div></div><div class="listing-grid">${promotedListings.map(listingCard).join('')}</div></section>` : ''}
    <section class="section"><div class="section-head"><div><h2>Как это работает</h2><p>Прозрачный процесс от поиска до передачи оборудования</p></div></div><div class="how-grid"><div class="card how-card"><div class="how-number">1</div><h3>Найдите оборудование</h3><p>Используйте полнотекстовый поиск и фильтры по категории, цене, состоянию и характеристикам.</p></div><div class="card how-card"><div class="how-number">2</div><h3>Обсудите сделку</h3><p>Откликнитесь на объявление и продолжите общение в защищённом чате сделки.</p></div><div class="card how-card"><div class="how-number">3</div><h3>Зафиксируйте передачу</h3><p>Договор, оплата, замеры и фото-/видео-фиксация помогают минимизировать споры.</p></div></div></section>
    <section class="section"><div class="section-head"><div><h2>Пакеты для компаний</h2><p>Публикация в пределах пакета. Отдельная оплата за размещение постов отсутствует.</p></div><a class="btn btn-ghost btn-sm" href="#/packages">Подробнее ${icon('arrow', 15)}</a></div>${packageCards()}</section>
    <section class="card card-pad notice notice-info" style="align-items:center;justify-content:space-between;flex-wrap:wrap"><div><b>Есть оборудование или материалы для покупки, продажи или аренды?</b><div class="small mt-1">Опубликуйте объявление в личном кабинете компании.</div></div><a class="btn btn-primary" href="#/publish">Разместить объявление ${icon('arrow', 16)}</a></section>
  </div>`;
}

function locationChoices() {
  const existing = db.listings.map(listing => listing.location).filter(Boolean);
  return [...new Set([...LOCATION_CITIES, ...existing])].sort((a, b) => a.localeCompare(b, 'ru'));
}
function locationOptions(selected = '') {
  return `<option value="">Все города области</option>${locationChoices().map(location => `<option value="${esc(location)}" ${selected === location ? 'selected' : ''}>${esc(location)}</option>`).join('')}`;
}
const EQUIPMENT_CATEGORIES = ['Строительная техника', 'Металлообрабатывающие станки', 'Энергетическое оборудование', 'Складское / Логистическое', 'Деревообрабатывающее', 'Сельскохозяйственное'];
function categoryOptions(selected = '', section = 'all') {
  const categories = [...new Set([...EQUIPMENT_CATEGORIES, ...db.listings.map(listing => listing.category).filter(Boolean), 'Материалы'])]
    .filter(category => section === 'all' || (section === 'materials' ? category === 'Материалы' : category !== 'Материалы'))
    .sort((a, b) => a.localeCompare(b, 'ru'));
  return `<option value="">Все категории</option>${categories.map(category => `<option value="${esc(category)}" ${selected === category ? 'selected' : ''}>${esc(category)}</option>`).join('')}`;
}
const DEAL_TYPE_OPTIONS = [['purchase', 'Покупка'], ['sale', 'Продажа'], ['rent', 'Аренда']];
function catalogSections(active) {
  const items = [['equipment', 'Оборудование'], ['materials', 'Материалы'], ['specialists', 'Специалисты']];
  return `<nav class="catalog-sections" aria-label="Разделы каталога">${items.map(([key, label]) => `<a class="${active === key ? 'active' : ''}" href="#/catalog/${key}" data-action="catalog-section" data-section="${key}">${label}</a>`).join('')}</nav>`;
}
function catalogDealTabs(section, active) {
  if (section === 'specialists') return '';
  const options = section === 'materials' ? DEAL_TYPE_OPTIONS.filter(([key]) => key !== 'rent') : DEAL_TYPE_OPTIONS;
  return `<nav class="catalog-deal-tabs" aria-label="Тип предложения">${options.map(([key, label]) => `<a class="${active === key ? 'active' : ''}" href="#/catalog/${section}/${key}" data-action="catalog-deal-type" data-section="${section}" data-type="${key}">${label}</a>`).join('')}</nav>`;
}
function specialistsPage() {
  const filters = ui.specialistFilters || defaultSpecialistFilters();
  return `<div class="page"><div class="container">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Каталог', href: '#/catalog/equipment' }, { label: 'Специалисты' }])}${catalogSections('specialists')}${pageHead('Специалисты', 'Профили специалистов и их услуги')}<div class="catalog-layout"><aside class="card filters specialists-filters"><h3>${icon('filter', 17)} Фильтры</h3><form data-form="specialists-filters">
    <div class="filter-group"><label for="specialist-q">Поиск</label><input id="specialist-q" name="q" value="${esc(filters.q)}" placeholder="Имя или услуга"></div>
    <div class="filter-group"><label for="specialist-specialty">Специальность</label><input id="specialist-specialty" name="specialty" value="${esc(filters.specialty)}" placeholder="Например, электрик"></div>
    <div class="filter-group"><label for="specialist-location">Город</label><select id="specialist-location" name="location">${locationOptions(filters.location)}</select></div>
    <button class="btn btn-primary btn-block" type="submit">Применить</button><button class="btn btn-ghost btn-block mt-1" type="button" data-action="reset-specialist-filters">Сбросить</button>
  </form></aside><section>${emptyState('Профили специалистов готовятся', 'Пока здесь нет профилей. Фильтры по поиску, специальности и городу уже доступны.', '<a class="btn btn-outline" href="#/catalog/equipment">Вернуться к оборудованию</a>')}</section></div></div></div>`;
}
function catalogPage(segments) {
  const requested = segments[1] || '';
  const section = ['equipment', 'materials', 'specialists'].includes(requested) ? requested : 'equipment';
  if (section === 'specialists') return specialistsPage();
  const allowedTypes = section === 'materials' ? ['purchase', 'sale'] : ['purchase', 'sale', 'rent'];
  const legacyType = allowedTypes.includes(requested) ? requested : '';
  const requestedType = allowedTypes.includes(segments[2]) ? segments[2] : legacyType;
  if (ui.filters.section !== section) ui.filters = { ...defaultFilters(), section, type: requestedType || 'sale' };
  ui.filters.section = section;
  if (requestedType) ui.filters.type = requestedType;
  if (!allowedTypes.includes(ui.filters.type)) ui.filters.type = 'sale';
  const filters = ui.filters;
  const type = filters.type;
  const query = filters.q.trim().toLowerCase();
  let listings = db.listings.filter(listing => listing.status === 'active' && listing.type === type);
  listings = listings.filter(listing => section === 'materials' ? listing.category === 'Материалы' : listing.category !== 'Материалы');
  if (section === 'materials') filters.category = 'Материалы';
  else if (filters.category === 'Материалы') filters.category = '';
  if (filters.category) listings = listings.filter(listing => listing.category === filters.category);
  if (filters.condition) listings = listings.filter(listing => listing.condition === filters.condition);
  listings = [...listings].sort((a, b) => Number(isPromoted(b)) - Number(isPromoted(a)));
  if (filters.location) listings = listings.filter(listing => String(listing.location || '').toLowerCase() === filters.location.toLowerCase());
  if (filters.minPrice !== '') listings = listings.filter(listing => Number(listing.price) >= Number(filters.minPrice));
  if (filters.maxPrice !== '') listings = listings.filter(listing => Number(listing.price) <= Number(filters.maxPrice));
  if (query) listings = listings.filter(listing => `${listing.title} ${listing.description} ${listing.category} ${listing.subcategory} ${listing.specs ? Object.values(listing.specs).join(' ') : ''}`.toLowerCase().includes(query));
  if (filters.sort === 'price-asc') listings.sort((a, b) => a.price - b.price);
  else if (filters.sort === 'price-desc') listings.sort((a, b) => b.price - a.price);
  else listings.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const sectionTitle = section === 'materials' ? 'Материалы' : 'Оборудование';
  const noun = section === 'materials' ? 'материалов' : 'оборудования';
  const typeLabel = listingTypeLabel(type);
  const title = type === 'purchase' ? `Заявки на покупку ${noun}` : type === 'sale' ? `Продажа ${noun}` : `Аренда ${noun}`;
  const hasAnyOfType = db.listings.some(listing => listing.status === 'active' && listing.type === type && (section === 'materials' ? listing.category === 'Материалы' : listing.category !== 'Материалы'));
  const emptyAction = !hasAnyOfType ? `<a class="btn btn-primary" href="#/publish?type=${type}">${type === 'purchase' ? '+ Добавить заявку' : '+ Добавить объявление'}</a>` : `<button class="btn btn-outline" data-action="reset-filters" data-section="${section}" data-type="${type}">Сбросить фильтры</button>`;
  const emptyTitle = type === 'purchase' && !hasAnyOfType ? 'Заявок на покупку пока нет' : 'Ничего не найдено';
  const emptyText = !hasAnyOfType ? type === 'purchase' ? 'Опубликуйте заявку с требуемым оборудованием или материалом и бюджетом.' : section === 'materials' ? 'Опубликуйте ткань, металл или другой материал обычным объявлением.' : 'Попробуйте изменить запрос или сбросить фильтры.' : 'Попробуйте изменить запрос или сбросить фильтры.';
  const badgeText = type === 'purchase' ? 'Заявки покупателей' : type === 'rent' ? 'Предложения об аренде' : 'Предложения о продаже';
  return `<div class="page"><div class="container">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Каталог', href: '#/catalog/equipment' }, { label: sectionTitle, href: `#/catalog/${section}/${type}` }, { label: typeLabel }])}${catalogSections(section)}${catalogDealTabs(section, type)}<div class="catalog-layout">
    <aside class="card filters"><h3>${icon('filter', 17)} Фильтры</h3><form data-form="catalog-filters">
      <input type="hidden" name="section" value="${section}"><input type="hidden" name="type" value="${type}">
      <div class="filter-group"><label for="filter-q">Поиск</label><input id="filter-q" name="q" value="${esc(filters.q)}" placeholder="Название или описание"></div>
      ${section === 'equipment' ? `<div class="filter-group"><label for="filter-category">Категория</label><select id="filter-category" name="category">${categoryOptions(filters.category, 'equipment')}</select></div>` : '<div class="filter-group"><span class="tag">Категория: Материалы</span></div>'}
      <div class="filter-group"><label for="filter-location">Город</label><select id="filter-location" name="location">${locationOptions(filters.location)}</select></div>
      <div class="filter-group"><label for="filter-condition">Состояние</label><select id="filter-condition" name="condition"><option value="">Любое</option>${['Новое', 'Б/у', 'После ремонта'].map(value => `<option ${filters.condition === value ? 'selected' : ''}>${value}</option>`).join('')}</select></div>
      <div class="filter-group"><label>${type === 'purchase' ? 'Бюджет' : 'Цена'}, ₽</label><div class="price-inputs"><input name="minPrice" type="number" min="0" placeholder="от" value="${esc(filters.minPrice)}"><input name="maxPrice" type="number" min="0" placeholder="до" value="${esc(filters.maxPrice)}"></div></div>
      <div class="filter-group"><label for="filter-sort">Сортировка</label><select id="filter-sort" name="sort"><option value="date" ${filters.sort === 'date' ? 'selected' : ''}>По дате</option><option value="price-asc" ${filters.sort === 'price-asc' ? 'selected' : ''}>Цена: по возрастанию</option><option value="price-desc" ${filters.sort === 'price-desc' ? 'selected' : ''}>Цена: по убыванию</option></select></div>
      <button class="btn btn-primary btn-block" type="submit">Применить</button><button class="btn btn-ghost btn-block mt-1" type="button" data-action="reset-filters" data-section="${section}" data-type="${type}">Сбросить</button>
    </form></aside>
    <section><div class="catalog-toolbar"><div><h1>${esc(title)}</h1><p>Найдено: ${listings.length} • География: Ярославская область${filters.location ? ' • ' + esc(filters.location) : ''}</p></div><span class="badge ${section === 'materials' ? 'badge-blue' : 'badge-green'}">${type === 'purchase' ? badgeText : `${icon('shield', 13)} ${badgeText}`}</span></div>${listings.length ? `<div class="catalog-list">${listings.map(listingCard).join('')}</div>` : emptyState(emptyTitle, emptyText, emptyAction)}</section>
  </div></div></div>`;
}

function listingPage(id) {
  const listing = getListing(id);
  if (!listing) return notFoundPage();
  const owner = getUser(listing.ownerId);
  const user = currentUser();
  const deal = db.deals.find(item => item.listingId === listing.id && user && (item.sellerId === user.id || item.buyerId === user.id));
  const isOwner = user && user.id === listing.ownerId;
  const canSeeContacts = isOwner || (deal && user);
  const specs = listing.specs || {};
  const isMaterial = listing.category === 'Материалы';
  const isPurchase = listing.type === 'purchase';
  const listingSection = isMaterial ? 'materials' : 'equipment';
  const specLabels = { manufacturer: 'Производитель', year: 'Год выпуска', power: 'Мощность', weight: 'Масса / грузоподъёмность', dimensions: 'Габариты', voltage: 'Напряжение', fuel: 'Топливо', pressure: 'Давление', cnc: 'ЧПУ', materialType: 'Тип материала', composition: 'Состав / материал', size: 'Размер / расфасовка' };
  return `<div class="page"><div class="container">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Каталог', href: '#/catalog/equipment' }, { label: isMaterial ? 'Материалы' : 'Оборудование', href: `#/catalog/${listingSection}/${listing.type}` }, { label: listingTypeLabel(listing.type) }, { label: listing.title }])}<div class="detail-layout">
    <div><div class="card gallery"><div class="gallery-main ${listing.type === 'rent' ? 'art-rent' : listing.type === 'purchase' ? 'art-purchase' : 'art-sale'}">${machineArt(listing, true)}</div><div class="gallery-thumbs">${[1, 2, 3].map(number => `<div class="gallery-thumb">${icon('eye', 19)}<span class="tiny">Фото ${number}</span></div>`).join('')}<span class="tiny muted" style="align-self:center;margin-left:auto">Демонстрационная галерея</span></div></div>
      <div class="card detail-body mt-2"><div>${statusBadge(listing.status)} <span class="badge ${listing.type === 'rent' ? 'badge-blue' : 'badge-gray'}">${listingTypeLabel(listing.type)}</span> ${promotionBadge(listing)}</div><h1>${esc(listing.title)}</h1><div class="detail-price">${priceLabel(listing)}</div><div class="listing-meta"><span>${icon('map', 15)} ${esc(listing.location)}</span><span>${icon('equipment', 15)} ${esc(listing.condition)}</span>${listing.delivery ? `<span>${icon('truck', 15)} Доставка возможна</span>` : ''}</div><hr style="border:0;border-top:1px solid var(--line);margin:22px 0"><h3>Описание</h3><p class="muted">${esc(listing.description)}</p><h3 class="mt-3">${isMaterial ? 'Характеристики материала' : 'Технические характеристики'}</h3><table class="spec-table">${Object.entries(specs).map(([key, value]) => `<tr><td>${esc(specLabels[key] || key)}</td><td>${esc(value)}</td></tr>`).join('')}</table><div class="mt-2">${!isMaterial && listing.instruction ? '<span class="tag">Есть инструктаж</span>' : ''} ${!isMaterial && listing.docs ? '<span class="tag">Есть документация</span>' : ''} ${listing.video ? '<span class="tag">Есть видео</span>' : ''}</div></div>
    </div>
    <aside>${promotionCardHtml(listing, isOwner)}<div class="card sidebar-card"><div class="company-block"><div class="avatar">${esc(initials(owner ? owner.display : 'К'))}</div><div><b>${esc(owner ? owner.display : 'Компания')}</b><p>${esc(companyLabel(owner, false))}</p>${owner && owner.verified ? `<span class="badge badge-green mt-1">${icon('shield', 12)} Верифицирована</span>` : ''}</div></div>${canSeeContacts && owner ? `<div class="notice notice-success mt-2"><div><b>Контакты компании</b><br>${esc(owner.legalName || owner.name)}<br>${esc(owner.email || '')}<br>${esc(owner.phone || '')}</div></div>` : `<div class="notice notice-info mt-2"><div>${icon('lock', 16)} Реальное название и контакты раскроются после отклика или создания сделки.</div></div>`}<div class="sidebar-actions">${!isPurchase && (canAddToCart(listing) || isInCart(listing.id)) ? `<button class="btn btn-outline btn-block" type="button" data-action="toggle-cart" data-id="${esc(listing.id)}">${icon('cart', 16)} ${isInCart(listing.id) ? 'Удалить из корзины' : 'В корзину'}</button>` : ''}${deal ? `<a class="btn btn-primary btn-block" href="#/deal/${esc(deal.id)}">Открыть сделку ${icon('arrow', 16)}</a><a class="btn btn-outline btn-block" href="#/chat/${esc(deal.id)}">${icon('chat', 16)} Перейти в чат</a>` : isOwner ? `<a class="btn btn-primary btn-block" href="#/dashboard/listings">${isPurchase ? 'Управление заявкой' : 'Управление объявлением'}</a>` : `<button class="btn btn-primary btn-block" data-action="respond-listing" data-id="${esc(listing.id)}">${isPurchase ? 'Предложить товар' : 'Откликнуться'} ${icon('arrow', 16)}</button><button class="btn btn-outline btn-block" data-action="question-listing" data-id="${esc(listing.id)}">${icon('chat', 16)} Задать вопрос</button>`}</div></div>
      <div class="card sidebar-card"><h3 class="mb-1">Безопасность сделки</h3><p class="small muted">${isMaterial ? 'Фиксируйте условия поставки, количество и состояние материала. Это помогает минимизировать споры.' : 'Фиксируйте этапы, документы, замеры и состояние оборудования. Это помогает минимизировать споры о браке.'}</p><ul class="feature-list"><li>${icon('check', 15)} ${isMaterial ? 'Описание и условия поставки' : 'Договор и акт приёма-передачи'}</li><li>${icon('check', 15)} Фото- и видео-фиксация</li><li>${icon('check', 15)} Чат внутри платформы</li></ul></div>
      ${listing.type === 'rent' ? `<div class="card sidebar-card"><h3 class="mb-1">Аренда под контролем</h3><p class="small muted">В сделке будут даты договора, стоимость, день перевода и напоминания о платежах.</p></div>` : ''}
    </aside>
  </div></div></div>`;
}

function supportPage() {
  const user = currentUser();
  return `<div class="page"><div class="container" style="max-width:760px">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Поддержка' }])}${pageHead('Поддержка', 'Оставьте обращение — ответим на указанный email')}
  ${notice('info', 'Обращения сохраняются в системе поддержки. Для срочных вопросов по сделке используйте чат сделки в «Мои заказы».')}
  <form class="card form-card mt-3" data-form="support-ticket">
    <div class="form-grid">
      <div class="field"><label for="support-name">Имя *</label><input id="support-name" name="name" required value="${esc(user ? userName(user) : '')}" placeholder="Ваше имя"></div>
      <div class="field"><label for="support-email">Email *</label><input id="support-email" name="email" type="email" required value="${esc(user?.email || '')}" placeholder="name@company.ru"></div>
      <div class="field full"><label for="support-topic">Тема *</label><select id="support-topic" name="topic" required><option value="order">Заказ / сделка</option><option value="account">Аккаунт и вход</option><option value="listing">Объявления и каталог</option><option value="payment">Оплата и пакеты</option><option value="other">Другое</option></select></div>
      <div class="field full"><label for="support-message">Сообщение * (минимум 10 символов)</label><textarea id="support-message" name="message" required minlength="10" maxlength="2000" placeholder="Опишите проблему или вопрос"></textarea></div>
      <div class="field full"><label class="check-label"><input type="checkbox" name="consent" required> Согласен на обработку персональных данных для ответа на обращение</label></div>
    </div>
    <button class="btn btn-primary btn-block mt-3" type="submit">Отправить обращение ${icon('arrow', 16)}</button>
  </form></div></div>`;
}

function checkoutPage() {
  const user = currentUser();
  if (!user) return authRequiredPage('Для оформления заказа необходимо войти в аккаунт.');
  if (['admin', 'partner'].includes(user.role)) return `<div class="page"><div class="container">${pageHead('Оформление заказа', 'Недоступно')}${notice('warning', 'Эта роль не может оформлять заказы.')}</div></div>`;
  const items = cartItems();
  if (!items.length) return `<div class="page"><div class="container">${pageHead('Оформление заказа', 'Корзина пуста')}${emptyState('Корзина пуста', 'Добавьте объявления в корзину, чтобы оформить заказ.', '<a class="btn btn-primary" href="#/catalog/equipment/sale">Перейти в каталог</a>')}</div></div>`;
  if (apiEnabled && user.emailVerified === false) return `<div class="page"><div class="container" style="max-width:860px">${breadcrumb([{ label: 'Корзина', href: '#/cart' }, { label: 'Оформление' }])}${pageHead('Оформление заказа', 'Требуется подтверждение email')}${notice('warning', `Для оформления заказов сначала подтвердите email. Проверьте почту ${esc(user.email)} или запросите повторный код.`)}${emptyState('Email не подтверждён', 'Подтверждение защищает сделки от недостоверных аккаунтов.', '<a class="btn btn-primary" href="#/auth">Подтвердить email</a>')}</div></div>`;
  const saleTotal = items.filter(item => item.type === 'sale').reduce((sum, item) => sum + Number(item.price || 0), 0);
  const rentItems = items.filter(item => item.type === 'rent');
  const rentTotal = rentItems.reduce((sum, item) => sum + Number(item.price || 0), 0);
  const depositTotal = rentItems.reduce((sum, item) => sum + Number(item.deposit || 0), 0);
  const rows = items.map(listing => `<article class="card cart-item"><div class="cart-item-main"><a class="strong" href="#/listing/${esc(listing.id)}">${esc(listing.title)}</a><span class="table-sub">${esc(listingTypeLabel(listing.type))} • ${esc(listing.category)} • ${esc(listing.location)}</span></div><div class="cart-item-price">${priceLabel(listing)}</div></article>`).join('');
  return `<div class="page"><div class="container" style="max-width:860px">${breadcrumb([{ label: 'Корзина', href: '#/cart' }, { label: 'Оформление' }])}${pageHead('Оформление заказа', `${items.length} ${items.length === 1 ? 'объявление' : 'объявлений'} • оплата не проводится, создаются демо-сделки`)}
  ${notice('info', 'Это демонстрационное оформление: после подтверждения появятся сделки в «Мои заказы». Реальная оплата и доставка — следующий этап.')}
  <div class="cart-list mt-3">${rows}</div>
  <form class="card form-card mt-3" data-form="checkout">
    <h3>Итоги</h3>
    <table class="spec-table mt-2"><tr><td>Продажа (разово)</td><td>${money(saleTotal)}</td></tr><tr><td>Аренда (${rentItems.length} объявл.)</td><td>${money(rentTotal)}${rentItems.length ? ` / период` : ''}</td></tr><tr><td>Залог по аренде</td><td>${money(depositTotal)}</td></tr></table>
    <div class="form-grid mt-3">
      <div class="field"><label for="checkout-name">Контактное имя *</label><input id="checkout-name" name="contactName" required value="${esc(userName(user))}"></div>
      <div class="field"><label for="checkout-phone">Телефон *</label><input id="checkout-phone" name="contactPhone" required value="${esc(user.phone || '')}" placeholder="+7 (900) 000-00-00"></div>
      <div class="field full"><label for="checkout-email">Email для связи *</label><input id="checkout-email" name="contactEmail" type="email" required value="${esc(user.email || '')}"></div>
      <div class="field full"><label for="checkout-comment">Комментарий к заказу</label><textarea id="checkout-comment" name="comment" maxlength="1000" placeholder="Пожелания по доставке, срокам, документам"></textarea></div>
      <div class="field full"><label class="check-label"><input type="checkbox" name="consent" required> Согласен на обработку персональных данных и создание сделок</label></div>
    </div>
    <div class="admin-actions mt-3"><button class="btn btn-primary" type="submit">Создать заказы ${icon('arrow', 16)}</button><a class="btn btn-outline" href="#/cart">Вернуться в корзину</a></div>
  </form></div></div>`;
}

function cartPage() {
  const items = cartItems();
  const subtitle = items.length ? `${items.length} ${items.length === 1 ? 'объявление' : 'объявлений'} в корзине` : 'Пока пусто';
  const content = items.length ? `
    <div class="cart-list">${items.map(listing => {
      const available = canAddToCart(listing);
      return `<article class="card cart-item">
        <div class="cart-item-main">
          <a class="strong" href="#/listing/${esc(listing.id)}">${esc(listing.title)}</a>
          <span class="table-sub">${esc(listingTypeLabel(listing.type))} • ${esc(listing.category)} • ${esc(listing.location)}</span>
          ${promotionBadge(listing)}
        </div>
        <div class="cart-item-price">${priceLabel(listing)}</div>
        <div class="cart-item-actions">${available ? '' : '<span class="badge badge-gray">Недоступно</span>'}<button class="btn btn-sm btn-outline" type="button" data-action="remove-cart" data-id="${esc(listing.id)}">Удалить</button></div>
      </article>`;
    }).join('')}</div>
    <div class="card card-pad cart-summary">
      <h3>Что дальше</h3>
      <p class="small muted">Нажмите «Оформить демо-заказ», чтобы создать демо-сделки в «Мои заказы». Оплата не проводится.</p>
      <div class="admin-actions"><a class="btn btn-primary" href="#/checkout">Перейти к оформлению</a><a class="btn btn-outline" href="#/catalog/equipment/sale">Продолжить каталог</a><button class="btn btn-ghost" type="button" data-action="clear-cart">Очистить корзину</button></div>
    </div>` : emptyState('Корзина пуста', 'Добавляйте объявления о продаже или аренде оборудования и материалов.', '<a class="btn btn-primary" href="#/catalog/equipment/sale">Перейти в каталог</a>');
  return `<div class="page"><div class="container">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Корзина' }])}${pageHead('Корзина', subtitle)}${notice('info', 'Это демонстрационная корзина. Оформление создаёт демо-сделки в «Мои заказы», реальная оплата не проводится.')}${content}</div></div>`;
}

function listingPayloadFromForm(data) {
  const category = String(data.get('category') || '');
  const isMaterial = category === 'Материалы';
  const typeValue = String(data.get('type') || 'sale');
  return {
    type: typeValue,
    category,
    subcategory: String(data.get('subcategory') || ''),
    title: String(data.get('title') || '').trim(),
    description: String(data.get('description') || '').trim(),
    condition: String(data.get('condition') || 'Б/у'),
    specs: isMaterial
      ? { materialType: String(data.get('materialType') || ''), composition: String(data.get('composition') || ''), size: String(data.get('size') || '') }
      : { manufacturer: String(data.get('manufacturer') || ''), year: String(data.get('year') || ''), power: String(data.get('power') || ''), dimensions: String(data.get('dimensions') || '') },
    price: Number(data.get('price') || 0),
    rentPeriod: typeValue === 'rent' ? String(data.get('rentPeriod') || 'мес.') : '',
    deposit: typeValue === 'purchase' ? 0 : Number(data.get('deposit') || 0),
    location: String(data.get('location') || 'Рыбинск').trim(),
    delivery: Boolean(data.get('delivery')),
    instruction: isMaterial ? false : Boolean(data.get('instruction')),
    docs: isMaterial ? false : Boolean(data.get('docs')),
  };
}

function updatePublishForm() {
  const form = $('form[data-form="publish-listing"]');
  if (!form || typeof form.querySelector !== 'function') return;
  const category = $('#publish-category', form);
  const type = $('#publish-type', form);
  const isMaterial = category?.value === 'Материалы';
  const isPurchase = type?.value === 'purchase';
  const setGroup = (selector, hidden) => {
    $$(selector, form).forEach(field => {
      field.classList.toggle('hidden', hidden);
      field.hidden = hidden;
      $$('input, select, textarea', field).forEach(control => {
        if (hidden) {
          control.dataset.requiredBeforeHide = control.required ? '1' : '0';
          control.required = false;
        } else if (control.dataset.requiredBeforeHide) {
          control.required = control.dataset.requiredBeforeHide === '1';
        }
        control.disabled = hidden;
      });
    });
  };
  setGroup('[data-publish-equipment]', isMaterial);
  setGroup('[data-publish-material]', !isMaterial);
  setGroup('[data-publish-rent]', isPurchase);
  setGroup('[data-publish-promotion]', isPurchase);
  const subcategoryLabel = $('[data-publish-subcategory-label]', form);
  if (subcategoryLabel) subcategoryLabel.textContent = isMaterial ? 'Вид материала' : 'Подкатегория';
  const subcategory = $('#publish-subcategory', form);
  if (subcategory) subcategory.placeholder = isMaterial ? 'Например, текстиль' : 'Например, экскаваторы';
  const title = $('#publish-title', form);
  if (title) title.placeholder = isPurchase ? isMaterial ? 'Например, нужна ткань для спецодежды' : 'Например, нужен экскаватор CAT 320' : isMaterial ? 'Например, ткань для спецодежды' : 'Например, экскаватор CAT 320';
  const description = $('#publish-description', form);
  if (description) description.placeholder = isPurchase ? 'Опишите требуемые характеристики, количество и бюджет' : isMaterial ? 'Опишите состав, размер, расфасовку и условия сделки' : 'Опишите состояние, комплектацию и условия сделки';
  const conditionLabel = $('[data-publish-condition-label]', form);
  if (conditionLabel) conditionLabel.textContent = isPurchase ? 'Желаемое состояние *' : 'Состояние *';
  const priceLabel = $('[data-publish-price-label]', form);
  if (priceLabel) priceLabel.textContent = isPurchase ? 'Бюджет покупателя, ₽ *' : 'Цена, ₽ *';
  const photosLabel = $('[data-publish-photos-label]', form);
  if (photosLabel) photosLabel.textContent = isPurchase ? 'Фото / референс *' : isMaterial ? 'Фото материала *' : 'Фото оборудования *';
  const categoryHint = $('[data-publish-category-hint]', form);
  if (categoryHint) categoryHint.textContent = isPurchase ? isMaterial ? 'Заявка на покупку материала. Инструкции и договоры в неё не добавляются.' : 'Заявка на покупку оборудования. Продавцы смогут откликнуться.' : isMaterial ? 'Это обычное объявление о материале. Инструкции и договоры в него не добавляются.' : 'Выберите «Материалы», чтобы опубликовать ткань или другой материал.';
}

function publishPage() {
  const user = currentUser();
  if (!user) return authRequiredPage('Для публикации объявления необходимо войти в аккаунт компании.');
  if (user.role !== 'company') return authRequiredPage('Публикация объявлений доступна аккаунтам компаний. Вы можете откликаться на объявления как физическое лицо.');
  if (!user.verified) return `<div class="page"><div class="container">${pageHead('Публикация объявления', 'Проверка аккаунта компании')}${notice('warning', 'Ваш аккаунт проходит проверку. Чтобы публиковать объявления, укажите ИНН, юридическое название компании и контактный email. После проверки реквизитов публикация станет доступна.')}<a class="btn btn-outline mt-2" href="#/dashboard">Вернуться в кабинет</a></div></div>`;
  if (!user.package || user.packageStatus !== 'active') return `<div class="page"><div class="container">${pageHead('Публикация объявления', 'Сначала выберите пакет')}${notice('info', 'Публикация возможна только при активном пакете. Отдельной оплаты за размещение поста нет.')}<div class="mt-3">${packageCards('dashboard')}</div></div></div>`;
  const tariff = db.tariffs[user.package];
  const used = db.listings.filter(listing => listing.ownerId === user.id && ['active', 'pending'].includes(listing.status)).length;
  const requestedType = getRoute().query.get('type');
  const selectedType = ['purchase', 'sale', 'rent'].includes(requestedType) ? requestedType : 'sale';
  return `<div class="page"><div class="container" style="max-width:900px">${breadcrumb([{ label: 'Кабинет', href: '#/dashboard' }, { label: 'Новое объявление' }])}${pageHead('Новое объявление', `Пакет ${tariff.name} • использовано ${used} из ${tariff.listingsLimit}`)}<form class="card form-card" data-form="publish-listing">
    ${notice('info', apiEnabled ? 'Объявление будет отправлено в backend на модерацию. Загрузка фото пока демонстрационная.' : 'Это фронтенд-прототип. Объявление попадёт на модерацию; реальная публикация и оплата пакета требуют backend.')}
    <div class="form-grid mt-2">
      <div class="field"><label for="publish-type">Тип предложения *</label><select id="publish-type" name="type" required><option value="sale" ${selectedType === 'sale' ? 'selected' : ''}>Продажа</option><option value="rent" ${selectedType === 'rent' ? 'selected' : ''}>Аренда</option><option value="purchase" ${selectedType === 'purchase' ? 'selected' : ''}>Покупка (заявка)</option></select></div>
      <div class="field"><label for="publish-category">Категория *</label><select id="publish-category" name="category" required>${categoryOptions().replace('<option value="">Все категории</option>', '<option value="" disabled selected>Выберите категорию</option>')}</select><span class="field-hint" data-publish-category-hint>Выберите «Материалы», чтобы опубликовать ткань или другой материал.</span></div>
      <div class="field full"><label for="publish-subcategory"><span data-publish-subcategory-label>Подкатегория</span></label><input id="publish-subcategory" name="subcategory" placeholder="Например, экскаваторы"></div>
      <div class="field full"><label for="publish-title">Название объявления *</label><input id="publish-title" name="title" required placeholder="Например, экскаватор CAT 320"></div>
      <div class="field full"><label for="publish-description">Описание *</label><textarea id="publish-description" name="description" required placeholder="Опишите состояние, комплектацию и условия сделки"></textarea></div>
      <div class="field"><label for="publish-condition"><span data-publish-condition-label>Состояние *</span></label><select id="publish-condition" name="condition" required><option>Новое</option><option>Б/у</option><option>После ремонта</option></select></div>
      <div class="field"><label for="publish-price"><span data-publish-price-label>Цена, ₽ *</span></label><input id="publish-price" name="price" type="number" min="0" required placeholder="450000"></div>
      <div class="field" data-publish-rent><label for="publish-period">Период аренды</label><select id="publish-period" name="rentPeriod"><option value="день">За день</option><option value="мес." selected>За месяц</option><option value="нед.">За неделю</option></select><span class="field-hint">Заполняется для аренды</span></div>
      <div class="field" data-publish-rent><label for="publish-deposit">Залог, ₽</label><input id="publish-deposit" name="deposit" type="number" min="0" placeholder="Необязательно"></div>
      <div class="field" data-publish-equipment><label for="publish-manufacturer">Производитель</label><input id="publish-manufacturer" name="manufacturer" placeholder="Например, CAT"></div>
      <div class="field" data-publish-equipment><label for="publish-year">Год выпуска</label><input id="publish-year" name="year" type="number" min="1900" max="2026" placeholder="2018"></div>
      <div class="field" data-publish-equipment><label for="publish-power">Мощность</label><input id="publish-power" name="power" placeholder="150 л.с. / 11 кВт"></div>
      <div class="field" data-publish-equipment><label for="publish-dimensions">Габариты</label><input id="publish-dimensions" name="dimensions" placeholder="Д × Ш × В, мм"></div>
      <div class="field" data-publish-material hidden><label for="publish-material-type">Тип материала</label><input id="publish-material-type" name="materialType" placeholder="Например, ткань" disabled></div>
      <div class="field" data-publish-material hidden><label for="publish-composition">Состав / материал</label><input id="publish-composition" name="composition" placeholder="Например, 100% хлопок" disabled></div>
      <div class="field full" data-publish-material hidden><label for="publish-size">Размер / расфасовка</label><input id="publish-size" name="size" placeholder="Например, ширина 150 см, рулон 50 м" disabled></div>
      <div class="field full"><label for="publish-location">Город *</label><input id="publish-location" name="location" value="Рыбинск" list="publish-location-list" required><datalist id="publish-location-list">${locationChoices().map(location => `<option value="${esc(location)}"></option>`).join('')}</datalist><span class="field-hint">Выберите город из списка Ярославской области</span></div>
      ${!apiEnabled ? `<div class="field full" data-publish-promotion><label class="checkbox"><input type="checkbox" name="promotion" value="demo"> Продвинуть объявление (демо)</label><span class="field-hint">Прототип без реальных платежей: отметка не влияет на сортировку и не подключает оплату.</span></div>` : ''}
      <div class="field full"><label class="checkbox"><input type="checkbox" name="delivery"> Возможна доставка через партнёра</label></div>
      <div class="field full" data-publish-equipment><label class="checkbox"><input type="checkbox" name="instruction"> Есть инструктаж по эксплуатации</label></div>
      <div class="field full" data-publish-equipment><label class="checkbox"><input type="checkbox" name="docs"> Есть документация на оборудование</label></div>
      <div class="field full"><label for="publish-photos"><span data-publish-photos-label>Фото оборудования *</span></label><input id="publish-photos" name="photos" type="file" accept="image/*" multiple><span class="field-hint">Минимум 3 фото. В прототипе используются демонстрационные иллюстрации.</span></div>
    </div>
    <div class="form-actions"><a class="btn btn-outline" href="#/dashboard">Отмена</a><button class="btn btn-primary" type="submit">Отправить на модерацию ${icon('arrow', 16)}</button></div>
  </form></div></div>`;
}

function authRequiredPage(text) {
  return `<div class="page"><div class="container" style="max-width:700px">${emptyState('Требуется вход', text, '<a class="btn btn-primary" href="#/auth">Войти или зарегистрироваться</a>')}</div></div>`;
}

function dashboardSidebar(user, active) {
  const links = [
    ['overview', 'Обзор', 'home'], ['listings', 'Мои объявления', 'box'], ['deals', 'Мои заказы', 'briefcase'], ['rentals', 'Моя аренда', 'calendar'], ['chats', 'Чаты', 'chat'], ['partners', 'Заявки партнёрам', 'truck'],
  ];
  if (user.role === 'company') links.push(['packages', 'Подписка / пакет', 'package']);
  links.push(['payments', 'Платежи', 'money'], ['documents', 'Документы', 'file']);
  return `<aside class="card dashboard-sidebar"><div class="dashboard-user"><div class="avatar">${esc(initials(userName(user)))}</div><div><b>${esc(userName(user))}</b><span>${esc(roleLabel(user.role))} • ${esc(user.region || 'Рыбинск')}</span></div></div>${links.map(([key, label, iconName]) => `<a class="side-link ${active === key ? 'active' : ''}" href="#/dashboard/${key}">${icon(iconName, 17)} ${esc(label)}</a>`).join('')}${user.role === 'admin' ? `<a class="side-link" href="#/admin">${icon('settings', 17)} Админ-панель</a>` : ''}<a class="side-link" href="#/publish">${icon('plus', 17)} Новое объявление</a></aside>`;
}
function userDeals(user) { return db.deals.filter(deal => deal.sellerId === user.id || deal.buyerId === user.id); }
function userListings(user) { return db.listings.filter(listing => listing.ownerId === user.id); }
function userPartnerRequests(user) { const ids = userDeals(user).map(deal => deal.id); return db.partnerRequests.filter(request => ids.includes(request.dealId)); }
function rentalReminder(deal) {
  if (!deal.rental || deal.rental.paymentStatus === 'paid') return '';
  const diff = daysBetween(today(), deal.rental.nextPayment);
  if (diff < 0) return `<div class="reminder">${icon('alert', 16)} Платёж просрочен: ${formatDate(deal.rental.nextPayment)}</div>`;
  if (diff <= 3) return `<div class="reminder">${icon('clock', 16)} Напоминание: платёж ${formatDate(deal.rental.nextPayment)} — ${diff === 0 ? 'сегодня' : `через ${diff} дн.`}</div>`;
  return '';
}

function dashboardPage(subpage = 'overview') {
  const user = currentUser();
  if (!user) return authRequiredPage('Войдите, чтобы открыть личный кабинет.');
  if (user.role === 'partner') return partnerPage();
  let content = '';
  if (subpage === 'listings') content = dashboardListings(user);
  else if (subpage === 'deals') content = dashboardDeals(user);
  else if (subpage === 'rentals') content = dashboardRentals(user);
  else if (subpage === 'chats') content = dashboardChats(user);
  else if (subpage === 'partners') content = dashboardPartners(user);
  else if (subpage === 'packages') content = dashboardPackages(user);
  else if (subpage === 'payments') content = dashboardPayments(user);
  else if (subpage === 'documents') content = dashboardDocuments(user);
  else content = dashboardOverview(user);
  return `<div class="page"><div class="container">${pageHead('Личный кабинет', `${roleLabel(user.role)} • ${user.region || 'Рыбинск'}`, user.role === 'company' ? '<a class="btn btn-primary" href="#/publish">+ Новое объявление</a>' : '')}<div class="dashboard-layout">${dashboardSidebar(user, subpage)}<section class="dashboard-content">${content}</section></div></div></div>`;
}
function dashboardOverview(user) {
  const listings = userListings(user);
  const deals = userDeals(user);
  const rentals = deals.filter(deal => deal.rental);
  const requests = userPartnerRequests(user);
  const reminders = rentals.filter(deal => rentalReminder(deal));
  const packagePanel = user.role === 'company'
    ? `<div class="card data-card"><div class="data-card-head"><h3>Текущий пакет</h3><a class="btn btn-ghost btn-sm" href="#/dashboard/packages">Настроить</a></div><div class="card-pad"><div class="company-block"><div class="avatar">${icon('package', 20)}</div><div><b>${esc(packageLabel(user))}</b><p>Публикация в пределах лимита пакета</p></div></div><div class="notice notice-info mt-2"><div>Оплата за размещение постов отсутствует. Цены пакетов пока не фиксируются.</div></div></div></div>`
    : `<div class="card data-card"><div class="data-card-head"><h3>Личный раздел</h3></div><div class="card-pad"><p class="muted">Здесь отображаются личные объявления, заказы, аренда, чаты, заявки, платежи и документы.</p>${user.role === 'admin' ? `<a class="btn btn-outline btn-sm mt-2" href="#/admin">${icon('settings', 15)} Админ-панель</a>` : ''}</div></div>`;
  return `<div class="stat-grid"><div class="card stat-card"><div class="stat-icon">${icon('box', 18)}</div><b>${listings.length}</b><span>объявлений</span></div><div class="card stat-card"><div class="stat-icon">${icon('briefcase', 18)}</div><b>${deals.length}</b><span>сделок</span></div><div class="card stat-card"><div class="stat-icon">${icon('calendar', 18)}</div><b>${rentals.length}</b><span>аренд</span></div><div class="card stat-card"><div class="stat-icon">${icon('truck', 18)}</div><b>${requests.length}</b><span>заявок партнёрам</span></div></div>
    ${reminders.length ? `<div class="mb-2">${reminders.map(deal => `<div class="card rental-card mb-1"><div class="rental-top"><div><h3>${esc(getListing(deal.listingId)?.title || 'Аренда')}</h3><span class="small muted">Договор № ${esc(deal.id)}</span></div>${statusBadge(deal.status, 'deal')}</div>${rentalReminder(deal)}<div class="mt-2"><a class="btn btn-sm btn-outline" href="#/dashboard/rentals">Открыть аренду</a></div></div>`).join('')}</div>` : ''}
    <div class="grid-2"><div class="card data-card"><div class="data-card-head"><h3>Последние объявления</h3><a class="btn btn-ghost btn-sm" href="#/dashboard/listings">Все</a></div>${listings.length ? `<div class="data-table-wrap"><table class="data-table"><tbody>${listings.slice(0, 4).map(listing => `<tr><td><span class="table-title">${esc(listing.title)}</span><span class="table-sub">${esc(listing.category)}</span></td><td>${statusBadge(listing.status)}</td><td><a class="btn btn-sm btn-ghost" href="#/listing/${esc(listing.id)}">Открыть</a></td></tr>`).join('')}</tbody></table></div>` : emptyState('Пока нет объявлений', 'Создайте первое объявление в пакете.', '<a class="btn btn-primary btn-sm" href="#/publish">Добавить</a>')}</div>${packagePanel}</div>
    <div class="card data-card mt-2"><div class="data-card-head"><h3>Ближайшие сделки</h3><a class="btn btn-ghost btn-sm" href="#/dashboard/deals">Все сделки</a></div>${deals.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Сделка</th><th>Статус</th><th>Дата</th><th></th></tr></thead><tbody>${deals.slice(0, 4).map(deal => `<tr><td><span class="table-title">${esc(getListing(deal.listingId)?.title || 'Сделка')}</span><span class="table-sub">№ ${esc(deal.id)}</span></td><td>${statusBadge(deal.status, 'deal')}</td><td>${formatDate(deal.createdAt)}</td><td><a class="btn btn-sm btn-outline" href="#/deal/${esc(deal.id)}">Открыть</a></td></tr>`).join('')}</tbody></table></div>` : emptyState('Сделок пока нет', 'Откликнитесь на объявление, чтобы начать сделку.')}</div>`;
}
function dashboardListings(user) {
  const listings = userListings(user);
  return `<div class="card data-card"><div class="data-card-head"><div><h2>Мои объявления</h2><p class="small muted">Статусы и модерация</p></div><a class="btn btn-primary btn-sm" href="#/publish">+ Добавить</a></div>${listings.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Объявление</th><th>Тип</th><th>Цена / бюджет</th><th>Статус</th><th></th></tr></thead><tbody>${listings.map(listing => `<tr><td><span class="table-title">${esc(listing.title)}</span><span class="table-sub">${esc(listing.category)} • ${formatDate(listing.createdAt)}</span></td><td>${listingTypeLabel(listing.type)} ${promotionBadge(listing)}</td><td>${priceLabel(listing)}</td><td>${statusBadge(listing.status)}</td><td><div class="admin-actions"><a class="btn btn-sm btn-outline" href="#/listing/${esc(listing.id)}">Открыть</a>${listing.status === 'active' ? `<button class="btn btn-sm btn-ghost" data-action="archive-listing" data-id="${esc(listing.id)}">В архив</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>` : emptyState('Объявлений пока нет', 'Опубликуйте первое объявление в пределах активного пакета.', '<a class="btn btn-primary btn-sm" href="#/publish">Создать объявление</a>')}</div>`;
}
function dashboardDeals(user) {
  const deals = userDeals(user);
  return `<div class="card data-card"><div class="data-card-head"><div><h2>Мои заказы</h2><p class="small muted">Этапы, документы и участники</p></div></div>${deals.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Оборудование</th><th>Роль</th><th>Статус заказа</th><th>Создана</th><th></th></tr></thead><tbody>${deals.map(deal => `<tr><td><span class="table-title">${esc(getListing(deal.listingId)?.title || 'Объявление удалено')}</span><span class="table-sub">№ ${esc(deal.id)} • ${deal.type === 'rent' ? 'аренда' : 'продажа'}</span></td><td>${deal.sellerId === user.id ? 'Продавец / арендодатель' : 'Покупатель / арендатор'}</td><td>${statusBadge(deal.status, 'deal')}</td><td>${formatDate(deal.createdAt)}</td><td><a class="btn btn-sm btn-outline" href="#/deal/${esc(deal.id)}">Открыть</a></td></tr>`).join('')}</tbody></table></div>` : emptyState('Заказов пока нет', 'После отклика на объявление здесь появится заказ с этапами и чатом.')}</div>`;
}
function dashboardRentals(user) {
  const rentals = userDeals(user).filter(deal => deal.rental);
  return `<div>${rentals.length ? rentals.map(deal => { const listing = getListing(deal.listingId); const rental = deal.rental; return `<div class="card rental-card"><div class="rental-top"><div><h3>${esc(listing?.title || 'Оборудование')}</h3><span class="small muted">Договор аренды № ${esc(deal.id)}</span></div>${statusBadge(deal.status, 'deal')}</div><div class="rental-info"><div><span>Начало аренды</span><b>${formatDate(rental.start)}</b></div><div><span>Окончание</span><b>${formatDate(rental.end)}</b></div><div><span>Стоимость</span><b>${money(rental.amount)}</b></div><div><span>День перевода</span><b>${rental.paymentDay}-е число</b></div></div>${rentalReminder(deal)}<div class="admin-actions mt-2"><a class="btn btn-sm btn-outline" href="#/deal/${esc(deal.id)}">Детали сделки</a><a class="btn btn-sm btn-outline" href="#/chat/${esc(deal.id)}">Чат</a>${rental.paymentStatus !== 'paid' ? `<button class="btn btn-sm btn-primary" data-action="pay-rental" data-id="${esc(deal.id)}">Отметить оплату</button>` : '<span class="badge badge-green">Платёж оплачен</span>'}</div></div>`; }).join('') : emptyState('Активных аренд нет', 'После создания арендной сделки здесь появятся даты, сумма и напоминания о платежах.')}</div>`;
}
function dashboardChats(user) {
  const deals = userDeals(user);
  return `<div class="card data-card"><div class="data-card-head"><div><h2>Чаты</h2><p class="small muted">Переписка по сделкам</p></div></div>${deals.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Сделка</th><th>Последнее сообщение</th><th></th></tr></thead><tbody>${deals.map(deal => { const last = deal.messages[deal.messages.length - 1]; return `<tr><td><span class="table-title">${esc(getListing(deal.listingId)?.title || 'Сделка')}</span><span class="table-sub">№ ${esc(deal.id)}</span></td><td><span class="muted">${esc(last ? last.text : 'Сообщений пока нет')}</span></td><td><a class="btn btn-sm btn-primary" href="#/chat/${esc(deal.id)}">${icon('chat', 14)} Открыть чат</a></td></tr>`; }).join('')}</tbody></table></div>` : emptyState('Чатов пока нет', 'Чат открывается вместе со сделкой.')}</div>`;
}
function dashboardPartners(user) {
  const requests = userPartnerRequests(user);
  return `<div class="card data-card"><div class="data-card-head"><div><h2>Заявки партнёрам</h2><p class="small muted">Доставка, аудит, инструктаж и другие сервисы</p></div></div>${requests.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Услуга</th><th>Сделка</th><th>Статус</th><th>Создана</th></tr></thead><tbody>${requests.map(request => `<tr><td><span class="table-title">${esc(partnerServiceLabel(request.service))}</span>${request.comment ? `<span class="table-sub request-comment">${esc(request.comment)}</span>` : ''}</td><td>${esc(getListing(getDeal(request.dealId)?.listingId)?.title || request.dealId)}</td><td><span class="badge ${request.status === 'completed' ? 'badge-green' : request.status === 'new' ? 'badge-orange' : 'badge-blue'}">${esc(partnerStatusLabel(request.status))}</span></td><td>${formatDate(request.createdAt)}</td></tr>`).join('')}</tbody></table></div>` : emptyState('Заявок пока нет', 'Из карточки сделки можно запросить доставку, аудит или инструктаж.')}</div>`;
}
function dashboardPackages(user) {
  return `<div>${notice('info', apiEnabled ? 'Подписка использует существующие пакеты Базовый и Премиум. Демо-активация через backend без реальной оплаты; цены пока не фиксируются.' : 'Подписка использует существующие пакеты Базовый и Премиум. Это демо-активация без реальной оплаты; цены пока не фиксируются.')}<div class="mt-2">${packageCards('dashboard')}</div><div class="card card-pad mt-2"><h3>Текущая подписка</h3><p class="muted">${esc(packageLabel(user))}</p><p class="small muted">Лимит активных объявлений: ${db.tariffs[user.package]?.listingsLimit || '—'}. Пакет привязан к компании.</p></div></div>`;
}
function dashboardPayments(user) {
  const payments = db.payments.filter(payment => payment.userId === user.id);
  return `<div>${notice('warning', apiEnabled ? 'Реальные платежи не подключены. Ниже — демонстрационные операции backend.' : 'Реальные платежи в статическом прототипе не подключены. Ниже — демонстрационные операции.')}<div class="card data-card mt-2"><div class="data-card-head"><h2>История платежей</h2></div>${payments.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Операция</th><th>Дата</th><th>Сумма</th><th>Статус</th></tr></thead><tbody>${payments.map(payment => `<tr><td><span class="table-title">Пакет ${esc(db.tariffs[payment.package]?.name || payment.package)}</span><span class="table-sub">Демо-операция</span></td><td>${formatDate(payment.createdAt)}</td><td>${payment.amount ? money(payment.amount) : 'ТБД'}</td><td><span class="badge badge-gray">Демо</span></td></tr>`).join('')}</tbody></table></div>` : emptyState('Платежей пока нет', 'После подключения платёжной системы здесь будет история операций.')}</div></div>`;
}
function dashboardDocuments(user) {
  const deals = userDeals(user);
  return `<div class="card data-card"><div class="data-card-head"><div><h2>Документы</h2><p class="small muted">Договоры и акты по сделкам</p></div></div>${deals.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Документ</th><th>Сделка</th><th>Формат прототипа</th><th></th></tr></thead><tbody>${deals.map(deal => `<tr><td><span class="table-title">Договор ${deal.type === 'rent' ? 'аренды' : 'купли-продажи'}</span><span class="table-sub">Шаблон на основе данных сделки</span></td><td>№ ${esc(deal.id)}</td><td>TXT • демо</td><td><button class="btn btn-sm btn-outline" data-action="download-contract" data-id="${esc(deal.id)}">${icon('download', 14)} Скачать</button></td></tr>`).join('')}</tbody></table></div>` : emptyState('Документов пока нет', 'Договор можно сформировать из карточки сделки.')}</div>`;
}

function dealPage(id) {
  const deal = getDeal(id);
  const user = currentUser();
  if (!deal) return notFoundPage();
  if (!user || (deal.sellerId !== user.id && deal.buyerId !== user.id && user.role !== 'admin')) return authRequiredPage('У вас нет доступа к этой сделке.');
  const listing = getListing(deal.listingId);
  const isPurchaseListing = listing?.type === 'purchase';
  const seller = getUser(deal.sellerId);
  const buyer = getUser(deal.buyerId);
  const stages = [
    ['new', 'Новая сделка', 'Отклик и старт общения'],
    ['agreed', 'Согласование условий', 'Цена, сроки и комплектность'],
    ['contract', 'Договор подписан', 'Шаблон и подписанные сканы'],
    ['paid', 'Оплата / залог', 'Подтверждение платежа'],
    ['transfer', 'Передача', 'Замер и фото-/видео-фиксация'],
    [deal.type === 'rent' ? 'active' : 'completed', deal.type === 'rent' ? 'Аренда активна' : 'Сделка завершена', deal.type === 'rent' ? 'Напоминания о платежах' : 'Акт приёма-передачи'],
  ];
  const currentIndex = Math.max(0, stages.findIndex(stage => stage[0] === deal.status));
  const requests = db.partnerRequests.filter(request => request.dealId === deal.id);
  return `<div class="page"><div class="container">${breadcrumb([{ label: 'Мои заказы', href: '#/dashboard/deals' }, { label: `Заказ № ${deal.id}` }])}${pageHead(listing?.title || 'Сделка', `Договор № ${deal.id} • создан ${formatDate(deal.createdAt)}`, `<div class="deal-status"><span class="tiny muted">Статус заказа</span>${statusBadge(deal.status, 'deal')}</div>`)}<nav class="order-nav" aria-label="Разделы заказа"><button type="button" data-action="scroll-order" data-target="order-status">Статус</button><button type="button" data-action="scroll-order" data-target="order-finance">Финансы</button><button type="button" data-action="scroll-order" data-target="order-equipment">Оборудование</button><a href="#/chat/${esc(deal.id)}">Чат</a><button type="button" data-action="scroll-order" data-target="order-support">Поддержка</button></nav><div class="deal-layout">
    <div><div class="card card-pad" id="order-status"><div class="company-block"><div class="avatar">${icon('briefcase', 20)}</div><div><b>Участники сделки</b><p>${esc(seller?.legalName || userName(seller))} → ${esc(buyer?.legalName || userName(buyer))}</p></div></div><ul class="timeline">${stages.map((stage, index) => `<li class="${index < currentIndex ? 'done' : index === currentIndex ? 'current' : ''}"><span class="timeline-dot">${index < currentIndex ? '✓' : index + 1}</span><div><b>${esc(stage[1])}</b><span>${esc(stage[2])}</span></div></li>`).join('')}</ul><div class="admin-actions">${deal.status !== 'completed' && deal.status !== 'active' ? `<button class="btn btn-primary btn-sm" data-action="advance-deal" data-id="${esc(deal.id)}">Перейти к следующему этапу ${icon('arrow', 14)}</button>` : deal.status === 'active' && deal.type === 'rent' ? `<span class="badge badge-green">Аренда активна</span>` : ''}<button class="btn btn-outline btn-sm" data-action="download-contract" data-id="${esc(deal.id)}">${icon('download', 14)} Договор (демо)</button><a class="btn btn-outline btn-sm" href="#/chat/${esc(deal.id)}">${icon('chat', 14)} Чат сделки</a></div></div>
    <div class="card card-pad mt-2" id="order-services"><h3>Заявки партнёрам</h3><p class="small muted">Платформа организует сервисы через партнёров.</p>${requests.length ? requests.map(request => `<div class="notice notice-info mt-1"><div><b>${esc(partnerServiceLabel(request.service))}</b><br><span class="small">${esc(partnerStatusLabel(request.status))} • ${esc(getUser(request.partnerId)?.name || 'Партнёр')}</span>${request.comment ? `<p class="request-comment small mt-1">${esc(request.comment)}</p>` : ''}${requestFilesHtml(request)}</div></div>`).join('') : '<p class="small muted">Заявок пока нет.</p>'}<button class="btn btn-outline btn-sm mt-2" data-action="open-partner-request" data-id="${esc(deal.id)}">${icon('plus', 14)} Запросить услугу</button></div>
    </div><aside><div class="card sidebar-card" id="order-equipment"><h3>${isPurchaseListing ? 'Заявка на покупку' : 'Оборудование'}</h3><a class="strong mt-1" href="#/listing/${esc(listing?.id || '')}">${esc(listing?.title || 'Объявление')}</a><p class="small muted">${esc(listing?.location || 'Рыбинск')}</p><a class="btn btn-outline btn-sm btn-block mt-2" href="#/listing/${esc(listing?.id || '')}">Открыть объявление</a></div>${deal.rental ? `<div class="card sidebar-card" id="order-finance"><h3>Финансовые показатели аренды</h3><table class="spec-table"><tr><td>Начало</td><td>${formatDate(deal.rental.start)}</td></tr><tr><td>Окончание</td><td>${formatDate(deal.rental.end)}</td></tr><tr><td>Сумма</td><td>${money(deal.rental.amount)}</td></tr><tr><td>День перевода</td><td>${deal.rental.paymentDay}-е число</td></tr><tr><td>Платёж</td><td>${deal.rental.paymentStatus === 'paid' ? 'Оплачен' : `Ожидает ${formatDate(deal.rental.nextPayment)}`}</td></tr></table>${rentalReminder(deal)}<button class="btn btn-primary btn-sm btn-block mt-2" data-action="pay-rental" data-id="${esc(deal.id)}">Отметить оплату</button></div>` : ''}${!deal.rental ? `<div class="card sidebar-card" id="order-finance"><h3>Финансовые показатели</h3><table class="spec-table"><tr><td>Тип заказа</td><td>Продажа</td></tr><tr><td>Стоимость</td><td>${money(listing?.price || 0)}</td></tr><tr><td>Залог</td><td>${listing?.deposit ? money(listing.deposit) : 'Не указан'}</td></tr></table></div>` : ''}<div class="card sidebar-card" id="order-support"><h3>Поддержка заказа</h3><p class="small muted">Текущие каналы связи: заявка партнёру и чат сделки.</p><div class="admin-actions mt-2"><button class="btn btn-outline btn-sm" data-action="open-partner-request" data-id="${esc(deal.id)}">Заявка партнёру</button><a class="btn btn-outline btn-sm" href="#/chat/${esc(deal.id)}">Чат</a></div></div><div class="notice notice-warning mt-2"><div>${icon('info', 16)} В прототипе договор скачивается в TXT. PDF и ЭДО — следующий этап.</div></div></aside>
  </div></div></div>`;
}

function chatPage(id) {
  const deal = getDeal(id);
  const user = currentUser();
  if (!deal) return notFoundPage();
  if (!user || (deal.sellerId !== user.id && deal.buyerId !== user.id && user.role !== 'admin')) return authRequiredPage('У вас нет доступа к этому чату.');
  const deals = userDeals(user);
  const listing = getListing(deal.listingId);
  const other = getUser(deal.sellerId === user.id ? deal.buyerId : deal.sellerId);
  return `<div class="page"><div class="container">${breadcrumb([{ label: 'Чаты', href: '#/dashboard/chats' }, { label: listing?.title || 'Чат' }])}<div class="chat-layout"><aside class="card chat-list"><div class="strong mb-2">Мои чаты</div>${deals.map(item => `<a class="chat-list-item ${item.id === deal.id ? 'active' : ''}" href="#/chat/${esc(item.id)}"><b>${esc(getListing(item.listingId)?.title || 'Сделка')}</b><span>${esc(item.messages[item.messages.length - 1]?.text || 'Нет сообщений')}</span></a>`).join('')}</aside><section class="card chat-panel"><div class="chat-head"><b>${esc(listing?.title || 'Сделка')} • ${esc(other?.legalName || userName(other))}</b><span>Участники видят реальные названия и контакты • <a class="strong" href="#/deal/${esc(deal.id)}">Открыть сделку</a></span></div><div class="messages">${deal.messages.map(message => { const mine = message.from === user.id; const sender = message.from === 'system' ? 'Система' : userName(getUser(message.from)); return `<div class="message ${mine ? 'mine' : ''}"><div class="message-bubble">${message.from === 'system' ? `<span class="tiny muted">${esc(message.text)}</span>` : esc(message.text)}</div><span class="message-time">${esc(sender)} • ${formatDateTime(message.at)}</span></div>`; }).join('')}</div><form class="chat-form" data-form="send-message" data-id="${esc(deal.id)}"><textarea name="message" required placeholder="Написать сообщение…" aria-label="Сообщение"></textarea><button class="btn btn-primary" type="submit" aria-label="Отправить">${icon('send', 18)}</button></form></section></div></div></div>`;
}

function verifyEmailPage(pending) {
  return `<div class="page"><div class="container" style="max-width:560px">${pageHead('Подтверждение email', 'Аккаунт создан. Чтобы оформлять заказы и публиковать объявления, подтвердите почту.')}<div class="card auth-card mt-3"><p>${pending.delivered !== false ? `На ${esc(pending.email)} отправлен код. Введите его ниже.` : `Не удалось отправить письмо на ${esc(pending.email)}. Нажмите «Отправить код повторно» или попробуйте позже.`}</p>${pending.demoCode ? `<div class="notice notice-warning mt-2"><div><b>Демо-режим:</b> код показан здесь: <b>${esc(pending.demoCode)}</b></div></div>` : ''}<form data-form="api-verify-email" class="mt-2"><div class="field"><label for="api-verify-email">Email</label><input id="api-verify-email" name="email" type="email" required value="${esc(pending.email)}"></div><div class="field mt-2"><label for="api-verify-code">Код из письма (6 цифр)</label><input id="api-verify-code" name="code" inputmode="numeric" pattern="[0-9]{6}" required value="${esc(pending.demoCode || '')}"></div><button class="btn btn-primary btn-block mt-2" type="submit">Подтвердить email</button></form><button class="btn btn-ghost btn-block mt-2" type="button" data-action="resend-verification" data-email="${esc(pending.email)}">Отправить код повторно</button><button class="btn btn-outline btn-block mt-2" type="button" data-action="logout">Выйти</button></div></div></div>`;
}

function authPage() {
  const user = currentUser();
  if (apiEnabled && !user) return apiLoginPage();
  if (user && apiEnabled && user.emailVerified === false) {
    const pending = ui.pendingVerification && ui.pendingVerification.email === user.email ? ui.pendingVerification : { email: user.email, demoCode: '', delivered: true };
    return verifyEmailPage(pending);
  }
  if (user) return `<div class="page"><div class="container" style="max-width:760px">${pageHead('Профиль', apiEnabled ? 'Аккаунт backend API' : 'Демонстрационный аккаунт')}<div class="card card-pad"><div class="company-block"><div class="avatar">${esc(initials(userName(user)))}</div><div><b>${esc(userName(user))}</b><p>${esc(roleLabel(user.role))} • ${esc(user.region || 'Рыбинск')}</p></div></div><div class="grid-2 mt-3"><div><span class="muted small">Верификация</span><div class="mt-1">${user.verified ? '<span class="badge badge-green">✓ Верифицирован</span>' : '<span class="badge badge-orange">На проверке</span>'}</div></div><div><span class="muted small">Пакет</span><div class="mt-1 strong">${esc(packageLabel(user))}</div></div></div><div class="admin-actions mt-3"><a class="btn btn-primary" href="#/${dashboardPath(user)}">Открыть кабинет</a><button class="btn btn-outline" data-action="logout">Выйти</button></div></div></div></div>`;
  const demoRoles = [
    ['u_company', 'company', 'Компания', 'Публикация и пакеты'],
    ['u_individual', 'individual', 'Физическое лицо', 'Отклики и аренда'],
    ['u_partner', 'partner', 'Партнёр', 'Заявки и услуги'],
    ['u_admin', 'admin', 'Администратор', 'Модерация и верификация'],
  ];
  return `<div class="page"><div class="container"><div class="auth-layout"><div class="auth-intro"><span class="badge badge-blue">Демонстрационный вход</span><h1>Войдите в платформу</h1><p>Выберите роль, чтобы посмотреть ключевые сценарии MVP. Пароль не требуется — это фронтенд-прототип.</p><div class="demo-roles">${demoRoles.map(([id, role, title, text]) => `<button class="demo-role" data-action="demo-login" data-user="${id}"><span class="avatar">${icon(role === 'admin' ? 'settings' : role === 'partner' ? 'truck' : role === 'company' ? 'briefcase' : 'user', 18)}</span><span><b>${title}</b><span>${text}</span></span></button>`).join('')}</div><div class="notice notice-info mt-3"><div>${icon('info', 17)} Данные сохраняются только в localStorage вашего браузера. Реальная авторизация будет реализована в серверной части.</div></div></div><div class="card auth-card"><h2>Регистрация</h2><p>Создайте демо-аккаунт для проверки сценариев.</p><form data-form="register"><div class="form-grid"><div class="field full"><label for="reg-role">Тип аккаунта</label><select id="reg-role" name="role"><option value="company">Компания (ЮЛ / ИП)</option><option value="individual">Физическое лицо</option></select></div><div class="field full"><label for="reg-name">Имя или название *</label><input id="reg-name" name="name" required placeholder="Ваше имя или название"></div><div class="field"><label for="reg-email">Email *</label><input id="reg-email" name="email" type="email" required placeholder="name@company.ru"></div><div class="field"><label for="reg-phone">Телефон</label><input id="reg-phone" name="phone" placeholder="+7 (900) 000-00-00"></div><div class="field"><label for="reg-type">Тип компании</label><select id="reg-type" name="companyType"><option>Строительная</option><option>Производственная</option><option>Торговая</option><option>Транспортная</option><option>Сервисная</option><option>Прочая</option></select></div><div class="field"><label for="reg-inn">ИНН компании</label><input id="reg-inn" name="inn" placeholder="10 или 12 цифр"></div><div class="field full"><label for="reg-legal">Юридическое название</label><input id="reg-legal" name="legalName" placeholder="ООО «Название»"></div></div><button class="btn btn-primary btn-block mt-2" type="submit">Создать демо-аккаунт ${icon('arrow', 16)}</button><p class="tiny muted center mt-2">После регистрации компания получит статус «На верификации».</p></form></div></div></div></div>`;
}

function adminPage() {
  const user = currentUser();
  if (!user || user.role !== 'admin') return authRequiredPage('Административный раздел доступен только администратору.');
  const pendingUsers = db.users.filter(item => item.role === 'company' && !item.verified);
  const pendingListings = db.listings.filter(listing => listing.status === 'pending');
  const partners = db.users.filter(item => item.role === 'partner');
  return `<div class="page"><div class="container">${pageHead('Административная панель', 'Модерация, верификация, тарифы и отчёты', `<div class="admin-actions"><a class="btn btn-outline btn-sm" href="#/dashboard">Личный кабинет</a><span class="badge badge-dark">${apiEnabled ? 'API-админ' : 'Демо-админ'}</span></div>`)}<div class="report-grid"><div class="card stat-card"><b>${db.users.length}</b><span>пользователей</span></div><div class="card stat-card"><b>${pendingListings.length}</b><span>на модерации</span></div><div class="card stat-card"><b>${db.deals.length}</b><span>сделок</span></div><div class="card stat-card"><b>${db.partnerRequests.length}</b><span>заявок партнёрам</span></div></div><div class="admin-grid">
    <section class="card admin-section"><div class="data-card-head"><div><h2>Верификация компаний</h2><p class="small muted">Проверка реквизитов и документов</p></div><span class="badge badge-orange">${pendingUsers.length} новых</span></div>${db.users.filter(item => item.role === 'company').map(item => `<div class="data-table-wrap"><table class="data-table"><tbody><tr><td><span class="table-title">${esc(item.legalName || item.name)}</span><span class="table-sub">${esc(item.display)} • ИНН ${esc(item.inn || '—')}</span></td><td>${item.verified ? '<span class="badge badge-green">Верифицирована</span>' : '<span class="badge badge-orange">На проверке</span>'}</td><td>${!item.verified ? `<button class="btn btn-sm btn-primary" data-action="verify-user" data-id="${esc(item.id)}">Подтвердить</button>` : ''}</td></tr></tbody></table></div>`).join('')}</section>
    <section class="card admin-section"><div class="data-card-head"><div><h2>Модерация объявлений</h2><p class="small muted">Публикация после проверки</p></div></div>${pendingListings.length ? pendingListings.map(listing => `<div class="card-pad" style="border-bottom:1px solid var(--line)"><div class="admin-actions" style="justify-content:space-between"><div><span class="table-title">${esc(listing.title)}</span><span class="table-sub">${esc(getUser(listing.ownerId)?.display || 'Компания')} • ${esc(listing.category)}</span></div><div class="admin-actions"><button class="btn btn-sm btn-primary" data-action="moderate-listing" data-id="${esc(listing.id)}" data-decision="active">Принять</button><button class="btn btn-sm btn-danger" data-action="moderate-listing" data-id="${esc(listing.id)}" data-decision="rejected">Отклонить</button></div></div></div>`).join('') : emptyState('Модерация завершена', 'Новых объявлений на проверке нет.')}</section>
    ${apiEnabled ? `<section class="card admin-section"><div class="data-card-head"><div><h2>Пользователи</h2><p class="small muted">Удаляются только аккаунты без объявлений, сделок и заявок. Администраторы не удаляются.</p></div><button class="btn btn-sm btn-outline" type="button" data-action="cleanup-users">Очистить мусорные аккаунты</button></div><div class="data-table-wrap"><table class="data-table"><thead><tr><th>Пользователь</th><th>Роль</th><th>Email</th><th></th></tr></thead><tbody>${db.users.map(item => `<tr><td><span class="table-title">${esc(item.display || item.name)}</span></td><td>${esc(roleLabel(item.role))}</td><td>${esc(item.email || '')} ${item.emailVerified === false ? '<span class="badge badge-orange">не подтверждён</span>' : ''}</td><td>${item.role === 'admin' || item.id === user.id ? '' : `<button class="btn btn-sm btn-danger" type="button" data-action="delete-user" data-id="${esc(item.id)}" data-email="${esc(item.email || '')}">Удалить</button>`}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
    <section class="card admin-section"><div class="data-card-head"><div><h2>Тарифы пакетов</h2><p class="small muted">Цены можно оставить неопределёнными</p></div></div><form class="card-pad" data-form="save-tariffs"><div class="form-grid"><div class="field"><label>Базовый • цена / мес.</label><input name="basicPrice" type="number" min="0" placeholder="ТБД" value="${db.tariffs.basic.priceMonthly || ''}"></div><div class="field"><label>Премиум • цена / мес.</label><input name="premiumPrice" type="number" min="0" placeholder="ТБД" value="${db.tariffs.premium.priceMonthly || ''}"></div><div class="field"><label>Базовый • лимит</label><input name="basicLimit" type="number" min="1" value="${db.tariffs.basic.listingsLimit}"></div><div class="field"><label>Премиум • лимит</label><input name="premiumLimit" type="number" min="1" value="${db.tariffs.premium.listingsLimit}"></div></div><div class="notice notice-info mt-2"><div>${apiEnabled ? 'Оплата за размещение постов отсутствует. Сохранение через backend API.' : 'Оплата за размещение постов отсутствует. Сохранение здесь только меняет демо-данные.'}</div></div><button class="btn btn-primary btn-sm mt-2" type="submit">${apiEnabled ? 'Сохранить тарифы' : 'Сохранить демо-тарифы'}</button></form></section>
    <section class="card admin-section"><div class="data-card-head"><div><h2>Партнёры и отчёты</h2><p class="small muted">Логистика, аудит, инструктаж</p></div></div><div class="card-pad">${partners.map(partner => `<div class="company-block mb-2"><div class="avatar">${icon('truck', 18)}</div><div><b>${esc(partner.name)}</b><p>${esc((partner.services || []).map(partnerServiceLabel).join(', '))}</p></div></div>`).join('')}<hr style="border:0;border-top:1px solid var(--line)"><p class="small muted">Платежи: ${db.payments.length} демо-операций • Сделки: ${db.deals.length} • Аренда: ${db.deals.filter(deal => deal.rental).length}</p></div></section>
  </div></div></div>`;
}
function partnerServiceLabel(service) { return ({ delivery: 'Доставка', audit: 'Финансовый аудит', instruction: 'Инструктаж', selection: 'Подбор оборудования' })[service] || service; }
function partnerStatusLabel(status) { return ({ new: 'Новая', accepted: 'Принята', completed: 'Завершена', rejected: 'Отклонена' })[status] || status; }
function partnerPage() {
  const user = currentUser();
  if (!user || user.role !== 'partner') return authRequiredPage('Раздел партнёра доступен только для аккаунта партнёра.');
  const requests = db.partnerRequests.filter(request => request.partnerId === user.id);
  return `<div class="page"><div class="container">${pageHead('Кабинет партнёра', `${user.name} • ${user.region || 'Рыбинск'}`, '<span class="badge badge-green">Партнёр платформы</span>')}<div class="stat-grid"><div class="card stat-card"><b>${requests.length}</b><span>заявок</span></div><div class="card stat-card"><b>${requests.filter(request => request.status === 'new').length}</b><span>новых</span></div><div class="card stat-card"><b>${requests.filter(request => request.status === 'accepted').length}</b><span>в работе</span></div><div class="card stat-card"><b>${requests.filter(request => request.status === 'completed').length}</b><span>завершено</span></div></div><div class="card data-card"><div class="data-card-head"><div><h2>Входящие заявки</h2><p class="small muted">Услуги, заказанные через сделки</p></div></div>${requests.length ? `<div class="data-table-wrap"><table class="data-table"><thead><tr><th>Услуга / сделка</th><th>Клиент</th><th>Статус</th><th>Действия</th></tr></thead><tbody>${requests.map(request => { const deal = getDeal(request.dealId); const listing = getListing(deal?.listingId); const client = getUser(deal?.buyerId); return `<tr><td><span class="table-title">${esc(partnerServiceLabel(request.service))}</span><span class="table-sub">${esc(listing?.title || request.dealId)}</span>${request.comment ? `<span class="table-sub request-comment">${esc(request.comment)}</span>` : ''}${requestFilesHtml(request)}</td><td>${esc(client?.legalName || client?.name || 'Клиент')}</td><td><span class="badge ${request.status === 'completed' ? 'badge-green' : request.status === 'new' ? 'badge-orange' : 'badge-blue'}">${esc(partnerStatusLabel(request.status))}</span></td><td><div class="admin-actions">${request.status === 'new' ? `<button class="btn btn-sm btn-primary" data-action="partner-request-status" data-id="${esc(request.id)}" data-status="accepted">Принять</button>` : ''}${request.status === 'accepted' ? `<button class="btn btn-sm btn-primary" data-action="partner-request-status" data-id="${esc(request.id)}" data-status="completed">Завершить</button>` : ''}</div></td></tr>`; }).join('')}</tbody></table></div>` : emptyState('Заявок пока нет', 'Новые заявки от компаний будут появляться здесь.')}</div></div></div>`;
}
function packagesPage() {
  const user = currentUser();
  const subscriptionPanel = user?.role === 'company' ? `<div class="card card-pad mt-3"><h3>Ваша подписка</h3><p class="muted">${esc(packageLabel(user))}</p><a class="btn btn-outline btn-sm" href="#/dashboard/packages">Управление пакетом</a></div>` : '';
  return `<div class="page subscription-page"><div class="container">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Подписка' }])}${pageHead('Подписка и пакеты услуг для компаний', 'Подписка использует существующие пакеты Базовый и Премиум. Реальная оплата не подключена.')}${notice('info', apiEnabled ? 'Цены пока не фиксируются. Демо-активация через backend без реальной оплаты.' : 'Цены пока не фиксируются. Демо-кнопки активируют пакет без реальной оплаты.')}<div class="mt-3">${packageCards()}</div>${subscriptionPanel}<div class="card card-pad mt-3"><h3>Что входит в сервисы</h3><div class="grid-3 mt-2"><div><b>Договор</b><p class="small muted">Шаблоны sale / rent и акты</p></div><div><b>Партнёры</b><p class="small muted">Доставка, аудит, инструктаж</p></div><div><b>Контроль</b><p class="small muted">Замеры и фото-/видео-фиксация</p></div></div></div></div></div>`;
}
function instructionsPage() {
  const articles = CONTENT_ITEMS.filter(item => item.kind === 'article');
  const articleCard = item => `<article class="card card-pad material-card"><span class="tag">${esc(item.category)}</span><h2 class="mt-2">${esc(item.title)}</h2><p class="muted">${esc(item.description)}</p><details class="material-details"><summary class="btn btn-ghost btn-sm">Читать инструкцию</summary><div class="material-content mt-2">${esc(item.content).replace(/\n/g, '<br>')}</div></details></article>`;
  return `<div class="page"><div class="container">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Инструкции' }])}${pageHead('Инструкции', 'Практические рекомендации перед продажей, арендой и приёмкой оборудования')}<section class="section"><div class="grid-2">${articles.map(articleCard).join('')}</div></section></div></div>`;
}

function documentsPage() {
  const documents = CONTENT_ITEMS.filter(item => item.kind === 'document');
  const documentCard = item => `<article class="card card-pad material-card"><span class="tag">${esc(item.category)} • ${esc(item.format)}</span><h3 class="mt-2">${esc(item.title)}</h3><p class="muted small">${esc(item.description)}</p><button class="btn btn-outline btn-sm mt-2" type="button" data-action="download-material" data-id="${esc(item.id)}">${icon('download', 15)} Скачать ${esc(item.format)}</button></article>`;
  return `<div class="page"><div class="container">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Документы' }])}${pageHead('Документы и шаблоны', 'Договоры, акты и чек-листы для сделок')}${notice('warning', 'Шаблоны не являются юридически значимыми документами. Перед использованием проверьте условия сделки и применимые правовые требования.')}<section class="section"><div class="grid-3">${documents.map(documentCard).join('')}</div></section></div></div>`;
}

function jobsPage() {
  return `<div class="page"><div class="container">${pageHead('Вакансии и специалисты', 'Раздел второй очереди по ТЗ')}${emptyState('Раздел скоро появится', 'В первой версии платформы фокус на продаже и аренде промышленного оборудования. Вакансии и резюме будут добавлены во второй очереди.', '<a class="btn btn-primary" href="#/catalog">Перейти в каталог</a>')}</div></div>`;
}
function notFoundPage() { return `<div class="page"><div class="container">${emptyState('Страница не найдена', 'Возможно, ссылка устарела или объявление удалено.', '<a class="btn btn-primary" href="#/home">На главную</a>')}</div></div>`; }


async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (apiToken) headers.Authorization = `Bearer ${apiToken}`;
  const response = await fetch(`${apiUrl}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `API error ${response.status}`);
  return data;
}

function normalizeApiUser(user) {
  if (!user) return null;
  return {
    id: user.id, role: user.role, name: user.name, legalName: user.legalName || '', display: user.displayName || user.name,
    companyType: user.companyType || '', region: user.region || 'Рыбинск', publicId: user.publicId, verified: Boolean(user.verified), emailVerified: user.emailVerified !== false,
    rating: Number(user.rating) || 0, dealsCount: Number(user.dealsCount) || 0, email: user.email || '', phone: user.phone || '', inn: user.inn || '',
    package: user.packageKey || null, packageStatus: user.packageStatus || 'none', packageExpires: user.packageExpires || null,
  };
}

function mergeApiUser(user) {
  const normalized = normalizeApiUser(user);
  if (!normalized) return;
  const index = db.users.findIndex(item => item.id === normalized.id);
  if (index < 0) { db.users.push(normalized); return; }
  Object.entries(normalized).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) db.users[index][key] = value;
  });
}

function mergeApiListing(listing) {
  if (!listing || !listing.id) return;
  const index = db.listings.findIndex(item => item.id === listing.id);
  if (index < 0) db.listings.push(listing); else db.listings[index] = { ...db.listings[index], ...listing };
}

function mergeApiDeal(deal) {
  if (!deal || !deal.id) return;
  if (deal.seller) mergeApiUser(deal.seller);
  if (deal.buyer) mergeApiUser(deal.buyer);
  if (deal.listing) mergeApiListing(deal.listing);
  const normalized = {
    ...deal,
    messages: (deal.messages || []).map(message => ({ from: message.fromUserId || 'system', text: message.text, at: message.createdAt })),
  };
  delete normalized.seller;
  delete normalized.buyer;
  delete normalized.listing;
  const index = db.deals.findIndex(item => item.id === normalized.id);
  if (index < 0) {
    db.deals.push(normalized);
  } else {
    const previous = db.deals[index];
    // Some related endpoints return a deal without its message collection.
    // Do not erase an already loaded chat when that happens.
    if (!normalized.messages.length && previous.messages?.length) normalized.messages = previous.messages;
    db.deals[index] = { ...previous, ...normalized };
  }
}

function mergeApiRequest(request) {
  if (!request || !request.id) return;
  if (request.deal) mergeApiDeal(request.deal);
  if (request.listing) mergeApiListing(request.listing);
  if (request.client) mergeApiUser(request.client);
  if (request.seller) mergeApiUser(request.seller);
  const normalized = { id: request.id, dealId: request.dealId, partnerId: request.partnerId, service: request.service, status: request.status, comment: request.comment, createdAt: request.createdAt, files: request.files || [] };
  const index = db.partnerRequests.findIndex(item => item.id === normalized.id);
  if (index < 0) db.partnerRequests.push(normalized); else db.partnerRequests[index] = { ...db.partnerRequests[index], ...normalized };
}

function setApiTariffs(items) {
  db.tariffs = {};
  (items || []).forEach(tariff => { db.tariffs[tariff.key] = { name: tariff.name, priceMonthly: tariff.priceMonthly, priceYearly: tariff.priceYearly, listingsLimit: tariff.listingsLimit }; });
}

async function loadApiData() {
  let me = null;
  if (apiToken) {
    try { me = await apiFetch('/auth/me'); }
    catch (error) { apiToken = ''; storageRemove(API_TOKEN_KEY); session = null; }
  }
  const [publicListings, publicUsers, tariffs] = await Promise.all([apiFetch('/listings'), apiFetch('/users/public'), apiFetch('/tariffs')]);
  db.listings = []; db.users = []; db.deals = []; db.partnerRequests = []; db.payments = []; db.tariffs = {};
  (publicUsers.items || []).forEach(mergeApiUser);
  (publicListings.items || []).forEach(mergeApiListing);
  setApiTariffs(tariffs.items);
  if (me) { session = { userId: me.user.id }; saveSession(); mergeApiUser(me.user); }
  if (session) {
    const [mine, deals, rentals, requests, payments] = await Promise.all([
      apiFetch('/listings/mine'), apiFetch('/deals/mine'), apiFetch('/rentals/mine'), apiFetch('/partner/requests/mine'), apiFetch('/payments/mine'),
    ]);
    (mine.items || []).forEach(mergeApiListing);
    (deals.items || []).forEach(mergeApiDeal);
    (rentals.items || []).forEach(item => { mergeApiDeal(item); if (item.listing) mergeApiListing(item.listing); });
    (requests.items || []).forEach(mergeApiRequest);
    (payments.items || []).forEach(payment => db.payments.push({ id: payment.id, userId: payment.userId, package: payment.package, amount: payment.amount, status: payment.status, createdAt: payment.createdAt }));
    if (currentUser()?.role === 'admin') {
      const overview = await apiFetch('/admin/overview');
      (overview.users || []).forEach(mergeApiUser);
      (overview.pendingUsers || []).forEach(mergeApiUser);
      (overview.pendingListings || []).forEach(mergeApiListing);
    }
  }
}

async function refreshApiData() {
  apiDataLoaded = false;
  await loadApiData();
  apiDataLoaded = true;
  render();
}

function passwordField(id, name, label, extra = '') {
  return `<div class="field"><label for="${id}">${label}</label><div class="password-wrap"><input id="${id}" name="${name}" type="password" ${extra}><button class="password-toggle" type="button" data-action="toggle-password" aria-label="Показать пароль">${icon('eye', 16)}</button></div></div>`;
}

function apiLoginPage() {
  const demo = !apiIsRemote;
  const loginEmail = demo ? 'company@demo.ru' : '';
  const loginPassword = demo ? 'demo1234' : '';
  return `<div class="page"><div class="container" style="max-width:460px">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Вход' }])}
  ${pageHead('Вход', 'Войдите в свой аккаунт на платформе')}
  <div class="card auth-card mt-3">
    <form data-form="api-login">
      <div class="field"><label for="login-email">Email</label><input id="login-email" name="email" type="email" required autocomplete="email" value="${loginEmail}"></div>
      ${passwordField('login-password', 'password', 'Пароль', `required autocomplete="current-password" value="${loginPassword}"`)}
      <button class="btn btn-primary btn-block mt-3" type="submit">Войти ${icon('arrow', 16)}</button>
    </form>
    <p class="small muted center mt-3">Нет аккаунта? <a href="#/register" class="strong">Зарегистрироваться</a></p>
    ${demo ? '<div class="notice notice-info mt-3"><div><b>Демо-доступ:</b> company@demo.ru / demo1234, admin@demo.ru / demo1234</div></div>' : ''}
  </div></div></div>`;
}

function apiRegisterPage() {
  return `<div class="page"><div class="container" style="max-width:560px">${breadcrumb([{ label: 'Главная', href: '#/home' }, { label: 'Регистрация' }])}
  ${pageHead('Регистрация', 'Создайте аккаунт. После регистрации подтвердите email, если это требуется.')}
  <div class="card auth-card mt-3">
    <form data-form="api-register">
      <div class="form-grid">
        <div class="field full"><label for="reg-role">Тип аккаунта</label><select id="reg-role" name="role"><option value="company">Компания (ЮЛ / ИП)</option><option value="individual">Физическое лицо</option></select></div>
        <div class="field full"><label for="reg-name">Имя или название *</label><input id="reg-name" name="name" required placeholder="Ваше имя или название компании"></div>
        <div class="field"><label for="reg-email">Email *</label><input id="reg-email" name="email" type="email" required autocomplete="email" placeholder="name@company.ru"></div>
        <div class="field"><label for="reg-phone">Телефон</label><input id="reg-phone" name="phone" autocomplete="tel" placeholder="+7 (900) 000-00-00"></div>
        ${passwordField('reg-password', 'password', 'Пароль (мин. 8 символов) *', 'required minlength="8" autocomplete="new-password"').replace('<div class="field">', '<div class="field full">')}
        <div class="field"><label for="reg-type">Тип компании</label><select id="reg-type" name="companyType"><option>Строительная</option><option>Производственная</option><option>Торговая</option><option>Транспортная</option><option>Сервисная</option><option>Прочая</option></select></div>
        <div class="field"><label for="reg-inn">ИНН компании</label><input id="reg-inn" name="inn" inputmode="numeric" pattern="[0-9]{10}|[0-9]{12}" placeholder="10 или 12 цифр"></div>
        <div class="field full"><label for="reg-legal">Юридическое название</label><input id="reg-legal" name="legalName" placeholder="ООО «Название»"></div>
      </div>
      <label class="check-label mt-3"><input type="checkbox" name="consent" required> Согласен на обработку персональных данных</label>
      <button class="btn btn-primary btn-block mt-3" type="submit">Создать аккаунт ${icon('arrow', 16)}</button>
    </form>
    <p class="small muted center mt-3">Уже есть аккаунт? <a href="#/login" class="strong">Войти</a></p>
  </div></div></div>`;
}

function render() {
  if (apiEnabled && !apiDataLoaded && !apiLoading) {
    apiLoading = true;
    $('#app').innerHTML = layout(`<div class="page"><div class="container">${emptyState('Загрузка данных API', 'Подождите, frontend получает данные от backend.')}</div></div>`);
    paintToasts();
    loadApiData().then(() => { apiLoading = false; apiDataLoaded = true; render(); }).catch(error => {
      apiLoading = false;
      $('#app').innerHTML = layout(`<div class="page"><div class="container">${emptyState('API недоступен', error.message, '<button class="btn btn-primary" data-action="retry-api">Повторить</button>')}</div></div>`);
      paintToasts();
    });
    return;
  }
  const { segments } = getRoute();
  const route = segments[0] || 'home';
  let content = '';
  if (route === 'home') content = homePage();
  else if (route === 'catalog') content = catalogPage(segments);
  else if (route === 'listing') content = listingPage(segments[1]);
  else if (route === 'cart') content = cartPage();
  else if (route === 'checkout') content = checkoutPage();
  else if (route === 'support') content = supportPage();
  else if (route === 'publish') content = publishPage();
  else if (route === 'dashboard') content = dashboardPage(segments[1] || 'overview');
  else if (route === 'deal') content = dealPage(segments[1]);
  else if (route === 'chat') content = chatPage(segments[1]);
  else if (route === 'login') content = apiEnabled && !currentUser() ? apiLoginPage() : authPage();
  else if (route === 'register') content = apiEnabled && !currentUser() ? apiRegisterPage() : authPage();
  else if (route === 'auth') content = apiEnabled && !currentUser() && getRoute().query.get('register') === '1' ? apiRegisterPage() : authPage();
  else if (route === 'admin') content = adminPage();
  else if (route === 'partner') content = partnerPage();
  else if (route === 'packages') content = packagesPage();
  else if (route === 'instructions' || route === 'materials') content = instructionsPage();
  else if (route === 'documents') content = documentsPage();
  else if (route === 'jobs') content = jobsPage();
  else content = notFoundPage();
  $('#app').innerHTML = layout(content);
  if (route === 'publish') updatePublishForm();
  paintToasts();
  const routeKey = location.hash;
  if (ui.lastRoute !== routeKey) {
    ui.lastRoute = routeKey;
    window.scrollTo(0, 0);
  }
  setTimeout(() => { const messages = $('.messages'); if (messages) messages.scrollTop = messages.scrollHeight; }, 0);
}

async function checkoutCart(comment = '') {
  const user = currentUser();
  if (!user) { toast('Войдите, чтобы оформить демо-заказ', 'error'); navigate('/auth'); return; }
  if (['admin', 'partner'].includes(user.role)) return toast('Эта роль не может оформлять заказы', 'error');
  if (apiEnabled && user.emailVerified === false) { toast('Сначала подтвердите email', 'error'); navigate('/auth'); return; }
  const items = cartItems();
  if (!items.length) return toast('Корзина пуста', 'error');
  if (items.some(listing => !canAddToCart(listing))) return toast('В корзине есть недоступные объявления', 'error');
  if (items.some(listing => listing.ownerId === user.id)) return toast('Нельзя оформить собственное объявление', 'error');
  if (items.some(listing => db.deals.some(deal => deal.listingId === listing.id && (deal.sellerId === user.id || deal.buyerId === user.id)))) return toast('По одному из объявлений уже есть сделка', 'error');
  const cleanComment = String(comment || '').trim().slice(0, 1000);

  if (apiEnabled) {
    try {
      const created = [];
      for (const listing of items) {
        const result = await apiFetch('/deals', { method: 'POST', body: JSON.stringify({ listingId: listing.id, comment: cleanComment }) });
        if (result.item) { mergeApiDeal(result.item); created.push(result.item); }
      }
      cart = [];
      saveCart();
      apiDataLoaded = false;
      toast(`Создано демо-заказов: ${created.length}. Оплата не проводилась`);
      navigate('/dashboard/deals');
    } catch (error) {
      toast(error.message || 'Не удалось оформить демо-заказ', 'error');
    }
    return;
  }

  const nextPayment = addDays(3);
  const created = items.map(listing => ({
    id: uid('d'), listingId: listing.id, sellerId: listing.ownerId, buyerId: user.id, type: listing.type, status: 'new', createdAt: today(),
    rental: listing.type === 'rent' ? { start: addDays(1), end: addDays(365), amount: listing.price, paymentDay: Number(nextPayment.slice(-2)), paymentStatus: 'pending', nextPayment } : null,
    messages: [{ from: 'system', text: cleanComment ? `Демо-заказ создан из корзины. Оплата не проводилась. Комментарий покупателя: ${cleanComment}` : 'Демо-заказ создан из корзины. Оплата не проводилась.', at: new Date().toISOString() }],
  }));
  db.deals.push(...created);
  cart = [];
  saveCart();
  saveDB();
  toast(`Создано демо-заказов: ${created.length}. Оплата не проводилась`);
  navigate('/dashboard/deals');
}

function startDeal(listingId, question = false) {
  const user = currentUser();
  const listing = getListing(listingId);
  if (!listing) return toast('Объявление не найдено', 'error');
  if (!user) { toast('Сначала войдите в демо-аккаунт', 'error'); navigate('/auth'); return; }
  if (['admin', 'partner'].includes(user.role)) return toast('Эта роль не может откликаться на объявления', 'error');
  if (user.id === listing.ownerId) return toast('Это ваше объявление', 'error');
  const existing = db.deals.find(deal => deal.listingId === listingId && (deal.sellerId === user.id || deal.buyerId === user.id));
  if (existing) { navigate(`/deal/${existing.id}`); return; }
  const isPurchase = listing.type === 'purchase';
  const sellerId = isPurchase ? user.id : listing.ownerId;
  const buyerId = isPurchase ? listing.ownerId : user.id;
  const dealType = isPurchase ? 'sale' : listing.type;
  const nextPayment = addDays(3);
  const deal = {
    id: uid('d'), listingId, sellerId, buyerId, type: dealType, status: 'new', createdAt: today(),
    rental: listing.type === 'rent' ? { start: addDays(1), end: addDays(365), amount: listing.price, paymentDay: Number(nextPayment.slice(-2)), paymentStatus: 'pending', nextPayment } : null,
    messages: [{ from: 'system', text: question ? 'Запрос на консультацию по объявлению.' : isPurchase ? 'Продавец откликнулся на заявку на покупку.' : 'Сделка создана после отклика на объявление.', at: new Date().toISOString() }],
  };
  db.deals.push(deal);
  saveDB();
  toast(question ? 'Вопрос отправлен в чат сделки' : isPurchase ? 'Предложение отправлено покупателю. Сделка создана' : 'Отклик отправлен. Сделка создана');
  navigate(`/deal/${deal.id}`);
}
function choosePackage(key) {
  const user = currentUser();
  if (!user) { toast('Войдите как компания', 'error'); navigate('/auth'); return; }
  if (user.role !== 'company') return toast('Пакеты доступны только компаниям', 'error');
  if (!user.verified) return toast('Сначала нужно подтвердить компанию', 'error');
  if (!db.tariffs[key]) return;
  user.package = key;
  user.packageStatus = 'active';
  user.packageExpires = addDays(30);
  db.payments.push({ id: uid('pay_demo'), userId: user.id, package: key, amount: null, status: 'demo', createdAt: today() });
  saveDB();
  toast(`Демо-пакет «${db.tariffs[key].name}» активирован`);
  render();
}
function advanceDeal(id) {
  const deal = getDeal(id);
  if (!deal) return;
  const order = ['new', 'agreed', 'contract', 'paid', 'transfer', deal.type === 'rent' ? 'active' : 'completed'];
  const index = order.indexOf(deal.status);
  if (index < 0 || index >= order.length - 1) return toast('Следующий этап недоступен', 'error');
  deal.status = order[index + 1];
  deal.messages.push({ from: 'system', text: `Статус сделки изменён: ${dealStatus(deal.status)[0]}.`, at: new Date().toISOString() });
  saveDB();
  toast('Этап сделки обновлён');
  render();
}
function downloadMaterial(id) {
  const material = CONTENT_ITEMS.find(item => item.id === id);
  if (!material) return toast('Материал не найден', 'error');
  const isCsv = material.format === 'CSV';
  const blob = new Blob([material.content], { type: isCsv ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `material-${material.id}.${isCsv ? 'csv' : 'txt'}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast(`Материал ${material.format} скачан`);
}
function downloadContract(id) {
  const deal = getDeal(id);
  if (!deal) return;
  const listing = getListing(deal.listingId);
  const seller = getUser(deal.sellerId);
  const buyer = getUser(deal.buyerId);
  const text = `ДОГОВОР ${deal.type === 'rent' ? 'АРЕНДЫ' : 'КУПЛИ-ПРОДАЖИ'} ОБОРУДОВАНИЯ\n\nДемонстрационный прототип — не является юридически значимым документом.\n\nСделка: ${deal.id}\nОборудование: ${listing?.title || '—'}\nПродавец / арендодатель: ${seller?.legalName || '—'}\nПокупатель / арендатор: ${buyer?.legalName || '—'}\nЦена: ${money(listing?.price || 0)}${deal.type === 'rent' ? ` / ${listing?.rentPeriod || 'мес.'}` : ''}\nДата создания: ${formatDate(deal.createdAt)}\n${deal.rental ? `\nАренда: ${formatDate(deal.rental.start)} — ${formatDate(deal.rental.end)}\nДень перевода: ${deal.rental.paymentDay}-е число` : ''}\n\nВ полноценной версии здесь будет PDF-шаблон с юридическими реквизитами и возможностью ЭДО.`;
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `contract-${deal.id}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast('Демо-договор скачан');
}
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(file);
  });
}
function requestFilesHtml(request) {
  const files = Array.isArray(request.files) ? request.files : [];
  if (!files.length) return '';
  return `<div class="request-files mt-1">${files.map(file => `<button class="btn btn-outline btn-sm" type="button" data-action="download-file" data-id="${esc(file.id)}" data-name="${esc(file.filename)}">Скачать: ${esc(file.filename)}</button>`).join(' ')}</div>`;
}
async function downloadApiFile(id, name) {
  try {
    const response = await fetch(`${apiUrl}/files/${encodeURIComponent(id)}`, { headers: apiToken ? { Authorization: `Bearer ${apiToken}` } : {} });
    if (!response.ok) throw new Error('Не удалось скачать файл');
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url; link.download = name || 'file'; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) { toast(error.message, 'error'); }
}
function partnerRequestPayload(data) {
  const service = String(data.get('service') || 'delivery');
  const comment = String(data.get('comment') || '').trim();
  if (service !== 'audit') return { service, comment: comment || null };
  const fields = {
    location: String(data.get('auditLocation') || '').trim(),
    dimensions: String(data.get('auditDimensions') || '').trim(),
    power: String(data.get('auditPower') || '').trim(),
    contactName: String(data.get('auditContactName') || '').trim(),
    email: String(data.get('auditEmail') || '').trim(),
    phone: String(data.get('auditPhone') || '').trim(),
    links: String(data.get('auditLinks') || '').trim(),
  };
  if (!fields.location || !fields.dimensions || !fields.power) {
    return { error: 'Заполните место установки, габариты и мощность для финаудита.' };
  }
  if (!fields.email && !fields.phone) return { error: 'Укажите email или телефон для связи.' };
  if (fields.email && !/^\S+@\S+\.\S+$/.test(fields.email)) return { error: 'Укажите корректный email для связи.' };
  if (fields.phone && fields.phone.replace(/\D/g, '').length < 10) return { error: 'Укажите телефон с кодом (минимум 10 цифр).' };
  const lines = [
    'Финансовый аудит:',
    `Место установки: ${fields.location}`,
    `Габариты: ${fields.dimensions}`,
    `Мощность: ${fields.power}`,
    `Контакт: ${fields.contactName || '—'}`,
    `Email: ${fields.email}`,
    `Телефон: ${fields.phone || '—'}`,
  ];
  if (fields.links) lines.push(`Ссылки на документы: ${fields.links}`);
  if (comment) lines.push(`Комментарий: ${comment}`);
  return { service, comment: lines.join('\n') };
}
function openPartnerRequest(dealId) {
  const deal = getDeal(dealId);
  if (!deal) return;
  const user = currentUser();
  const listing = getListing(deal.listingId);
  const specs = listing?.specs || {};
  const body = `<form data-form="partner-request" data-id="${esc(deal.id)}">
    <div class="field"><label for="partner-service">Услуга</label><select id="partner-service" name="service" data-change="partner-service"><option value="delivery">Доставка</option><option value="audit">Финансовый аудит</option><option value="instruction">Инструктаж</option><option value="selection">Подбор оборудования</option></select></div>
    <div id="audit-fields" class="audit-fields hidden">
      <div class="form-grid mt-2">
        <div class="field full"><label for="audit-location">Место установки *</label><input id="audit-location" name="auditLocation" value="${esc(listing?.location || user?.region || 'Рыбинск')}" data-required="true"></div>
        <div class="field"><label for="audit-dimensions">Габариты *</label><input id="audit-dimensions" name="auditDimensions" value="${esc(specs.dimensions || '')}" placeholder="Д × Ш × В, мм" data-required="true"></div>
        <div class="field"><label for="audit-power">Мощность *</label><input id="audit-power" name="auditPower" value="${esc(specs.power || '')}" placeholder="Например, 11 кВт" data-required="true"></div>
        <div class="field"><label for="audit-contact-name">Контактное лицо</label><input id="audit-contact-name" name="auditContactName" value="${esc(userName(user))}"></div>
        <div class="field"><label for="audit-email">Email для связи</label><input id="audit-email" name="auditEmail" type="email" value="${esc(user?.email || '')}"></div>
        <div class="field full"><label for="audit-phone">Телефон</label><input id="audit-phone" name="auditPhone" type="tel" value="${esc(user?.phone || '')}" placeholder="+7 (900) 000-00-00"></div>
        <div class="field full"><label for="audit-files">Файлы для аудита</label><input id="audit-files" name="auditFiles" type="file" multiple accept=".pdf,.xls,.xlsx,.doc,.docx,.jpg,.jpeg,.png"><span class="field-hint">PDF, Excel, Word, JPG или PNG. До 5 МБ на файл, не больше 10 файлов.</span></div>
        <div class="field full"><label for="audit-links">Ссылки на документы</label><textarea id="audit-links" name="auditLinks" placeholder="Ссылки на PDF, Excel или другие материалы"></textarea><span class="field-hint">Если файлы не получается загрузить, укажите ссылки на облачное хранилище.</span></div>
      </div>
      <div class="notice notice-info mt-2"><div>Платформа передаст параметры аудитору. При необходимости после заявки можно продолжить общение в чате.</div></div>
    </div>
    <div class="field mt-2"><label for="partner-comment">Комментарий</label><textarea id="partner-comment" name="comment" placeholder="Уточните условия и адрес"></textarea></div>
    <div class="notice notice-info mt-2"><div>Платформа организует заявку. Исполнитель — партнёр, платформа не является перевозчиком или аудитором.</div></div>
    <div class="form-actions"><button class="btn btn-outline" type="button" data-action="close-modal">Отмена</button><button class="btn btn-primary" type="submit">Создать заявку</button></div>
  </form>`;
  openModal('Запросить услугу партнёра', body);
}


async function handleApiClick(action, element) {
  try {
    if (action === 'retry-api') { apiDataLoaded = false; apiLoading = false; render(); return; }
    if (action === 'cleanup-users') {
      const preview = await apiFetch('/admin/users/cleanup', { method: 'POST', body: JSON.stringify({}) });
      if (!preview.count) { toast('Мусорных аккаунтов нет'); return; }
      const list = preview.items.map(item => item.email).join('\n');
      if (!window.confirm(`Удалить ${preview.count} неподтверждённых аккаунтов без активности?\n\n${list}`)) return;
      const result = await apiFetch('/admin/users/cleanup', { method: 'POST', body: JSON.stringify({ dryRun: false }) });
      apiDataLoaded = false; toast(`Удалено аккаунтов: ${result.count}`); render(); return;
    }
    if (action === 'delete-user') {
      const email = element.dataset.email || '';
      if (!window.confirm(`Удалить пользователя ${email}? Действие необратимо.`)) return;
      await apiFetch(`/admin/users/${element.dataset.id}`, { method: 'DELETE' });
      apiDataLoaded = false; toast('Пользователь удалён'); render(); return;
    }
    if (action === 'resend-verification') {
      const email = element.dataset.email || ui.pendingVerification?.email;
      if (!email) return;
      const result = await apiFetch('/auth/resend-verification', { method: 'POST', body: JSON.stringify({ email }) });
      const demoCode = result.emailVerification?.demoCode || '';
      ui.pendingVerification = { email, demoCode, delivered: result.emailVerification?.delivered !== false };
      apiDataLoaded = false; toast('Код отправлен повторно'); render(); return;
    }
    if (action === 'respond-listing' || action === 'question-listing') {
      const result = await apiFetch('/deals', { method: 'POST', body: JSON.stringify({ listingId: element.dataset.id }) });
      if (action === 'question-listing') {
        const questionText = result.item.listing?.type === 'purchase' ? 'Здравствуйте! Хочу задать вопрос о заявке на покупку.' : 'Здравствуйте! Хочу задать вопрос об оборудовании.';
        await apiFetch(`/deals/${result.item.id}/messages`, { method: 'POST', body: JSON.stringify({ text: questionText }) });
      }
      apiDataLoaded = false;
      toast(action === 'question-listing' ? 'Вопрос отправлен через API' : 'Отклик создан через API');
      navigate(`/deal/${result.item.id}`);
      return;
    }
    if (action === 'choose-package') {
      await apiFetch('/packages/activate', { method: 'POST', body: JSON.stringify({ packageKey: element.dataset.package }) });
      apiDataLoaded = false; toast('Пакет активирован через API'); render(); return;
    }
    if (action === 'advance-deal') {
      const deal = getDeal(element.dataset.id);
      if (!deal) return;
      const order = deal.type === 'rent' ? ['new', 'agreed', 'contract', 'paid', 'transfer', 'active', 'completed'] : ['new', 'agreed', 'contract', 'paid', 'transfer', 'completed'];
      const next = order[order.indexOf(deal.status) + 1];
      if (!next) return toast('Следующий этап недоступен', 'error');
      await apiFetch(`/deals/${deal.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: next }) });
      apiDataLoaded = false; toast('Этап обновлён через API'); render(); return;
    }
    if (action === 'pay-rental') {
      await apiFetch(`/rentals/${element.dataset.id}/pay`, { method: 'POST' });
      apiDataLoaded = false; toast('Платёж отмечен через API'); render(); return;
    }
    if (action === 'promote-listing') {
      await apiFetch(`/listings/${element.dataset.id}/promotion`, { method: 'POST', body: JSON.stringify({ plan: element.dataset.plan }) });
      apiDataLoaded = false; toast('Продвижение активировано (демо, без оплаты)'); render(); return;
    }
    if (action === 'archive-listing') {
      await apiFetch(`/listings/${element.dataset.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'archived' }) });
      apiDataLoaded = false; toast('Объявление перенесено в архив через API'); render(); return;
    }
    if (action === 'verify-user') {
      await apiFetch(`/admin/users/${element.dataset.id}/verify`, { method: 'PATCH' });
      apiDataLoaded = false; toast('Компания верифицирована через API'); render(); return;
    }
    if (action === 'moderate-listing') {
      await apiFetch(`/admin/listings/${element.dataset.id}/moderate`, { method: 'PATCH', body: JSON.stringify({ status: element.dataset.decision }) });
      apiDataLoaded = false; toast('Модерация обновлена через API'); render(); return;
    }
    if (action === 'partner-request-status') {
      await apiFetch(`/partner/requests/${element.dataset.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: element.dataset.status }) });
      apiDataLoaded = false; toast('Статус заявки обновлён через API'); render(); return;
    }
  } catch (error) { toast(error.message || 'Ошибка API', 'error'); }
}

async function handleApiSubmit(type, form, data) {
  try {
    if (type === 'api-login' || type === 'api-register') {
      const isLogin = type === 'api-login';
      const payload = isLogin
        ? { email: String(data.get('email') || ''), password: String(data.get('password') || '') }
        : { role: String(data.get('role') || 'individual'), name: String(data.get('name') || ''), email: String(data.get('email') || ''), password: String(data.get('password') || ''), companyType: String(data.get('companyType') || 'Прочая'), legalName: String(data.get('legalName') || data.get('name') || ''), inn: String(data.get('inn') || ''), phone: String(data.get('phone') || '') };
      const result = await apiFetch(isLogin ? '/auth/login' : '/auth/register', { method: 'POST', body: JSON.stringify(payload) });
      apiToken = result.token; storageSet(API_TOKEN_KEY, apiToken); session = { userId: result.user.id }; saveSession(); mergeApiUser(result.user);
      apiDataLoaded = false;
      if (result.emailVerification?.required) {
        ui.pendingVerification = { email: payload.email, demoCode: result.emailVerification.demoCode || '', delivered: result.emailVerification.delivered !== false };
        toast(isLogin ? 'Подтвердите email, чтобы продолжить' : 'Аккаунт создан. Подтвердите email кодом', 'info');
        navigate('/auth'); return;
      }
      ui.pendingVerification = null;
      toast(isLogin ? 'Вход выполнен' : 'Аккаунт создан'); navigate('/dashboard'); return;
    }
    if (type === 'api-verify-email') {
      const payload = { email: String(data.get('email') || ''), code: String(data.get('code') || '') };
      const result = await apiFetch('/auth/verify-email', { method: 'POST', body: JSON.stringify(payload) });
      if (result.token) { apiToken = result.token; storageSet(API_TOKEN_KEY, apiToken); }
      if (result.user) { session = { userId: result.user.id }; saveSession(); mergeApiUser(result.user); }
      ui.pendingVerification = null;
      apiDataLoaded = false; toast('Email подтверждён'); navigate('/dashboard'); return;
    }
    if (type === 'support-ticket') {
      if (!data.get('consent')) return toast('Отметьте согласие на обработку данных', 'error');
      const payload = { name: String(data.get('name') || ''), email: String(data.get('email') || ''), topic: String(data.get('topic') || 'other'), message: String(data.get('message') || '') };
      if (apiEnabled) {
        const result = await apiFetch('/support/tickets', { method: 'POST', body: JSON.stringify(payload) });
        toast(`Обращение отправлено. Номер: ${result.item.id}`);
      } else {
        const tickets = JSON.parse(storageGet('oborotaktiv_support_tickets') || '[]');
        tickets.push({ ...payload, id: uid('t'), status: 'new', createdAt: new Date().toISOString() });
        storageSet('oborotaktiv_support_tickets', JSON.stringify(tickets));
        toast('Обращение отправлено (демо, сохранено в браузере)');
      }
      form.reset(); return;
    }
    if (type === 'checkout') {
      if (!data.get('consent')) return toast('Отметьте согласие на обработку данных', 'error');
      const comment = String(data.get('comment') || '');
      await checkoutCart(comment); return;
    }
    if (type === 'publish-listing') {
      const payload = listingPayloadFromForm(data);
      await apiFetch('/listings', { method: 'POST', body: JSON.stringify(payload) });
      apiDataLoaded = false; toast('Объявление отправлено на модерацию через API'); navigate('/dashboard/listings'); return;
    }
    if (type === 'send-message') {
      const text = String(data.get('message') || '').trim();
      if (!text) return;
      await apiFetch(`/deals/${form.dataset.id}/messages`, { method: 'POST', body: JSON.stringify({ text }) });
      apiDataLoaded = false; render(); return;
    }
    if (type === 'partner-request') {
      const payload = partnerRequestPayload(data);
      if (payload.error) return toast(payload.error, 'error');
      const files = payload.service === 'audit' ? data.getAll('auditFiles').filter(file => file && file.size > 0) : [];
      if (files.some(file => file.size > MAX_UPLOAD_BYTES)) return toast('Каждый файл должен быть не больше 5 МБ', 'error');
      if (files.length) {
        payload.fileIds = [];
        for (const file of files) {
          const uploaded = await apiFetch(`/deals/${form.dataset.id}/files`, { method: 'POST', body: JSON.stringify({ filename: file.name, data: await readFileAsDataUrl(file) }) });
          payload.fileIds.push(uploaded.item.id);
        }
      }
      await apiFetch(`/deals/${form.dataset.id}/partner-requests`, { method: 'POST', body: JSON.stringify(payload) });
      closeModal(); apiDataLoaded = false; toast('Заявка партнёру создана через API'); render(); return;
    }
    if (type === 'save-tariffs') {
      const numberOrNull = value => value === '' || value === null ? null : Number(value);
      const payload = {
        basic: { priceMonthly: numberOrNull(data.get('basicPrice')), priceYearly: null, listingsLimit: Number(data.get('basicLimit') || 5) },
        premium: { priceMonthly: numberOrNull(data.get('premiumPrice')), priceYearly: null, listingsLimit: Number(data.get('premiumLimit') || 50) },
      };
      await apiFetch('/admin/tariffs', { method: 'PATCH', body: JSON.stringify(payload) });
      apiDataLoaded = false; toast('Тарифы сохранены через API'); render(); return;
    }
  } catch (error) { toast(error.message || 'Ошибка API', 'error'); }
}

/* Global events */
document.addEventListener('click', event => {
  const element = event.target.closest('[data-action]');
  if (!element) return;
  const action = element.dataset.action;
  if (action === 'close-modal' && event.target.closest('.modal') && !event.target.closest('button[data-action="close-modal"]')) return;
  if (element.tagName === 'A' || element.tagName === 'BUTTON') event.preventDefault();
  if (apiEnabled && ['respond-listing', 'question-listing', 'choose-package', 'advance-deal', 'pay-rental', 'archive-listing', 'verify-user', 'moderate-listing', 'partner-request-status', 'resend-verification', 'cleanup-users', 'delete-user', 'retry-api', 'promote-listing'].includes(action)) { handleApiClick(action, element); return; }
  if (action === 'scroll-order') {
    document.getElementById(element.dataset.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  else if (action === 'toggle-menu') $('#main-nav')?.classList.toggle('open');
  else if (action === 'toggle-password') { const input = element.closest('.password-wrap')?.querySelector('input'); if (input) input.type = input.type === 'password' ? 'text' : 'password'; }
  else if (action === 'close-modal') closeModal();
  else if (action === 'logout') { if (apiEnabled) { apiToken = ''; storageRemove(API_TOKEN_KEY); apiDataLoaded = false; } session = null; saveSession(); toast(apiEnabled ? 'Вы вышли из API-аккаунта' : 'Вы вышли из демо-аккаунта'); navigate('/home'); }
  else if (action === 'demo-login') {
    const user = getUser(element.dataset.user);
    if (!user) return;
    session = { userId: user.id };
    saveSession();
    toast(`Демо-вход: ${roleLabel(user.role)}`);
    navigate(`/${dashboardPath(user)}`);
  }
  else if (action === 'reset-demo') {
    if (!window.confirm('Сбросить все демо-данные и вернуть исходный набор?')) return;
    if (apiEnabled) { apiToken = ''; storageRemove(API_TOKEN_KEY); apiDataLoaded = false; } storageRemove(DB_KEY); storageRemove(SESSION_KEY); storageRemove(CART_KEY); cart = []; db = defaultDB(); session = null; ui.filters = defaultFilters(); ui.specialistFilters = defaultSpecialistFilters(); saveDB(); navigate('/home'); render(); toast('Демо-данные сброшены');
  }
  else if (action === 'catalog-section') { const section = ['equipment', 'materials', 'specialists'].includes(element.dataset.section) ? element.dataset.section : 'equipment'; ui.filters = { ...defaultFilters(), section }; navigate(section === 'specialists' ? `/catalog/${section}` : `/catalog/${section}/sale`); }
  else if (action === 'catalog-deal-type') { const section = ['equipment', 'materials'].includes(element.dataset.section) ? element.dataset.section : 'equipment'; const allowedTypes = section === 'materials' ? ['purchase', 'sale'] : ['purchase', 'sale', 'rent']; const type = allowedTypes.includes(element.dataset.type) ? element.dataset.type : 'sale'; ui.filters = { ...ui.filters, section, type }; navigate(`/catalog/${section}/${type}`); }
  else if (action === 'category-filter') { ui.filters = { ...defaultFilters(), section: 'equipment', category: element.dataset.category }; navigate('/catalog/equipment/sale'); }
  else if (action === 'reset-filters') { const section = element.dataset.section || ui.filters.section || 'equipment'; const type = element.dataset.type || ui.filters.type || 'sale'; ui.filters = { ...defaultFilters(), section, type }; navigate(`/catalog/${section}/${type}`); render(); }
  else if (action === 'reset-specialist-filters') { ui.specialistFilters = defaultSpecialistFilters(); render(); }
  else if (action === 'toggle-cart') toggleCart(element.dataset.id);
  else if (action === 'remove-cart') removeFromCart(element.dataset.id);
  else if (action === 'clear-cart') clearCart();
  else if (action === 'checkout-cart') checkoutCart();
  else if (action === 'respond-listing') startDeal(element.dataset.id, false);
  else if (action === 'question-listing') startDeal(element.dataset.id, true);
  else if (action === 'choose-package') choosePackage(element.dataset.package);
  else if (action === 'advance-deal') advanceDeal(element.dataset.id);
  else if (action === 'download-material') downloadMaterial(element.dataset.id);
  else if (action === 'download-contract') downloadContract(element.dataset.id);
  else if (action === 'open-partner-request') openPartnerRequest(element.dataset.id);
  else if (action === 'pay-rental') {
    const deal = getDeal(element.dataset.id);
    if (!deal || !deal.rental) return;
    deal.rental.paymentStatus = 'paid';
    const next = addDays(30, new Date(`${deal.rental.nextPayment}T00:00:00`));
    deal.rental.nextPayment = next;
    deal.rental.paymentDay = Number(next.slice(-2));
    deal.messages.push({ from: 'system', text: 'Платёж аренды отмечен оплаченным (демо).', at: new Date().toISOString() });
    saveDB(); toast('Платёж отмечен оплаченным'); render();
  }
  else if (action === 'archive-listing') {
    const listing = getListing(element.dataset.id);
    if (listing) { listing.status = 'archived'; saveDB(); toast('Объявление перенесено в архив'); render(); }
  }
  else if (action === 'verify-user') {
    const user = getUser(element.dataset.id);
    if (user) { user.verified = true; saveDB(); toast('Компания верифицирована'); render(); }
  }
  else if (action === 'moderate-listing') {
    const listing = getListing(element.dataset.id);
    if (listing) { listing.status = element.dataset.decision; saveDB(); toast(element.dataset.decision === 'active' ? 'Объявление опубликовано' : 'Объявление отклонено'); render(); }
  }
  else if (action === 'download-file') downloadApiFile(element.dataset.id, element.dataset.name);
  else if (action === 'promote-listing') {
    const listing = getListing(element.dataset.id);
    if (listing) {
      const days = element.dataset.plan === '30d' ? 30 : 7;
      listing.promotion = 'demo';
      listing.promotedUntil = new Date(Date.now() + days * 86400000).toISOString();
      saveDB(); toast('Продвижение активировано (демо, без оплаты)'); render();
    }
  }
  else if (action === 'partner-request-status') {
    const request = db.partnerRequests.find(item => item.id === element.dataset.id);
    if (request) { request.status = element.dataset.status; saveDB(); toast('Статус заявки обновлён'); render(); }
  }
});

document.addEventListener('change', event => {
  if (event.target.closest('#publish-category, #publish-type')) updatePublishForm();
  const element = event.target.closest('[data-change]');
  if (!element) return;
  if (element.dataset.change === 'catalog-sort') { ui.filters.sort = element.value; render(); }
  if (element.dataset.change === 'partner-service') {
    const isAudit = element.value === 'audit';
    const fields = $('#audit-fields');
    if (fields) {
      fields.classList.toggle('hidden', !isAudit);
      $$('[data-required="true"]', fields).forEach(field => { field.required = isAudit; });
    }
  }
});

document.addEventListener('submit', event => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const type = form.dataset.form;
  const data = new FormData(form);
  if (type === 'publish-listing' && !LOCATION_CITIES.includes(String(data.get('location') || '').trim())) {
    toast('Выберите город из списка Ярославской области', 'error');
    return;
  }
  if (apiEnabled && ['api-login', 'api-register', 'api-verify-email', 'publish-listing', 'send-message', 'partner-request', 'save-tariffs'].includes(type)) { handleApiSubmit(type, form, data); return; }
  if (['support-ticket', 'checkout'].includes(type)) { handleApiSubmit(type, form, data); return; }
  if (type === 'home-search') {
    const section = String(data.get('section') || 'equipment') === 'materials' ? 'materials' : 'equipment';
    const allowedTypes = section === 'materials' ? ['purchase', 'sale'] : ['purchase', 'sale', 'rent'];
    const dealType = allowedTypes.includes(String(data.get('type'))) ? String(data.get('type')) : 'sale';
    ui.filters = { ...defaultFilters(), section, q: String(data.get('q') || ''), type: dealType };
    navigate(`/catalog/${section}/${dealType}`);
  } else if (type === 'specialists-filters') {
    ui.specialistFilters = { q: String(data.get('q') || '').trim(), specialty: String(data.get('specialty') || '').trim(), location: String(data.get('location') || '') };
    render();
  } else if (type === 'catalog-filters') {
    const section = ['equipment', 'materials'].includes(String(data.get('section'))) ? String(data.get('section')) : 'equipment';
    const allowedTypes = section === 'materials' ? ['purchase', 'sale'] : ['purchase', 'sale', 'rent'];
    const dealType = allowedTypes.includes(String(data.get('type'))) ? String(data.get('type')) : 'sale';
    ui.filters = { section, q: String(data.get('q') || ''), type: dealType, category: section === 'materials' ? 'Материалы' : String(data.get('category') || ''), condition: String(data.get('condition') || ''), location: String(data.get('location') || ''), minPrice: String(data.get('minPrice') || ''), maxPrice: String(data.get('maxPrice') || ''), sort: String(data.get('sort') || 'date') };
    navigate(`/catalog/${section}/${dealType}`);
    render();
  } else if (type === 'demo-login') {
    // Reserved for a future email/password form.
  } else if (type === 'register') {
    const role = String(data.get('role') || 'individual');
    const name = String(data.get('name') || '').trim();
    const companyType = String(data.get('companyType') || 'Прочая');
    const user = {
      id: uid('u'), role, name, legalName: String(data.get('legalName') || name).trim(), display: role === 'company' ? `${companyType} компания` : name,
      companyType: role === 'company' ? companyType : '', region: 'Рыбинск', publicId: Math.floor(1000 + Math.random() * 9000), verified: false, rating: 0, dealsCount: 0,
      email: String(data.get('email') || ''), phone: String(data.get('phone') || ''), inn: String(data.get('inn') || ''), package: null, packageStatus: 'none'
    };
    db.users.push(user); session = { userId: user.id }; saveDB(); saveSession(); toast(role === 'company' ? 'Аккаунт создан. Верификация на модерации.' : 'Демо-аккаунт создан'); navigate('/dashboard');
  } else if (type === 'publish-listing') {
    const user = currentUser();
    if (!user || user.role !== 'company' || !user.verified || !user.package || user.packageStatus !== 'active') return toast('Нет доступа к публикации', 'error');
    const tariff = db.tariffs[user.package];
    const used = db.listings.filter(listing => listing.ownerId === user.id && ['active', 'pending'].includes(listing.status)).length;
    if (used >= tariff.listingsLimit) return toast('Лимит пакета исчерпан. Выберите другой пакет.', 'error');
    const payload = listingPayloadFromForm(data);
    const fileInput = form.querySelector('input[type="file"]');
    const listing = {
      id: uid('l'), ownerId: user.id, ...payload,
      promotion: payload.type !== 'purchase' && Boolean(data.get('promotion')) ? 'demo' : null,
      photoCount: Math.max(3, fileInput?.files?.length || 0), video: false, status: 'pending', createdAt: today()
    };
    db.listings.unshift(listing); saveDB(); toast('Объявление отправлено на модерацию'); navigate('/dashboard/listings');
  } else if (type === 'send-message') {
    const deal = getDeal(form.dataset.id);
    const user = currentUser();
    const text = String(data.get('message') || '').trim();
    if (!deal || !user || !text) return;
    if (deal.sellerId !== user.id && deal.buyerId !== user.id && user.role !== 'admin') return toast('Нет доступа к чату', 'error');
    deal.messages.push({ from: user.id, text, at: new Date().toISOString() }); saveDB(); render();
  } else if (type === 'partner-request') {
    const user = currentUser();
    const deal = getDeal(form.dataset.id);
    if (!user || !deal || (deal.sellerId !== user.id && deal.buyerId !== user.id)) return toast('Нет доступа к сделке', 'error');
    const payload = partnerRequestPayload(data);
    if (payload.error) return toast(payload.error, 'error');
    db.partnerRequests.push({ id: uid('pr'), dealId: deal.id, partnerId: 'u_partner', service: payload.service, status: 'new', createdAt: today(), comment: payload.comment });
    saveDB(); closeModal(); toast('Заявка партнёру создана'); render();
  } else if (type === 'save-tariffs') {
    const numberOrNull = value => value === '' || value === null ? null : Number(value);
    db.tariffs.basic.priceMonthly = numberOrNull(data.get('basicPrice'));
    db.tariffs.premium.priceMonthly = numberOrNull(data.get('premiumPrice'));
    db.tariffs.basic.listingsLimit = Number(data.get('basicLimit') || 5);
    db.tariffs.premium.listingsLimit = Number(data.get('premiumLimit') || 50);
    saveDB(); toast('Демо-тарифы сохранены'); render();
  }
});

document.addEventListener('keydown', event => { if (event.key === 'Escape') { closeModal(); $('#main-nav')?.classList.remove('open'); } });
window.addEventListener('hashchange', render);
render();

/* Sufra POS: one product, three apps (POS, Kitchen, Back office). Demo data only. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = v => 'AED ' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ---------- icons (line, 24px grid) ---------- */
const P = {
  pos: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  kitchen: '<path d="M6 13.9A4 4 0 0 1 7 6a5 5 0 0 1 10 0 4 4 0 0 1 1 7.9V20H6z"/><path d="M6 17h12"/>',
  office: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  table: '<rect x="4" y="8" width="16" height="8" rx="2"/><path d="M8 4v4M16 4v4M8 16v4M16 16v4"/>',
  orders: '<path d="M8 3h8l1 2h3v16H4V5h3z"/><path d="M8 11h8M8 15h5"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  split: '<path d="M16 3h5v5M8 3H3v5M21 3l-7 7M3 3l7 7M12 22v-8"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', check: '<path d="m5 12 5 5 9-10"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 1-9Z"/>',
  bowl: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7c1-2 3-2 4 0s3 2 4 0"/>',
  wrap: '<path d="m4 20 9-16 7 4-9 16z"/><path d="m8 13 7 4"/>',
  leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15z"/><path d="M5 19 13 11"/>',
  egg: '<circle cx="12" cy="13" r="8"/><circle cx="12" cy="13" r="3"/>',
  cake: '<path d="M4 21V11h16v10z"/><path d="M4 15c2 1 4 1 6 0s4-1 6 0 3 1 4 0M12 8V5"/>',
  cup: '<path d="M5 8h12v6a6 6 0 0 1-12 0z"/><path d="M17 10h1a3 3 0 0 1 0 6h-1M8 2v3M12 2v3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-5-6.7"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  receipt: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  del: '<path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6-7z"/><path d="m12 9 6 6M18 9l-6 6"/>',
  arrowr: '<path d="M5 12h14M13 6l6 6-6 6"/>', arrowl: '<path d="M19 12H5M11 6l-6 6 6 6"/>', chevd: '<path d="m6 9 6 6 6-6"/>',
  bag: '<path d="M6 7h12l1 14H5z"/><path d="M9 7a3 3 0 0 1 6 0"/>', bike: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17h4l3-7h3l2 7M9 7h3"/>',
  dine: '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 3v18M17 3c-2 0-3 2-3 6s1 5 3 5v7"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>', bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  note: '<path d="M4 4h16v12l-4 4H4z"/><path d="M16 20v-4h4"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  serve: '<path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 8V6M10 6h4"/>', energy: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>', tag: '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  hold: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
const LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13" fill="#E4572E"/><g fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><rect x="12" y="12" width="24" height="24" rx="3"/><rect x="12" y="12" width="24" height="24" rx="3" transform="rotate(45 24 24)"/><circle cx="24" cy="24" r="7"/></g></svg>';

/* ---------- photos (TheMealDB / TheCocktailDB, free to use) ---------- */
const M = 'https://www.themealdb.com/images/media/meals/', D = 'https://www.thecocktaildb.com/images/media/drink/';
const ph = k => k.startsWith('d:') ? D + k.slice(2) + '.jpg' : M + k + '.jpg/medium';
const phL = k => k.startsWith('d:') ? D + k.slice(2) + '.jpg' : M + k + '.jpg/large';

/* ---------- menu ---------- */
const CATS = [['Grills', 'flame'], ['Rice', 'bowl'], ['Wraps', 'wrap'], ['Starters', 'leaf'], ['Breakfast', 'egg'], ['Desserts', 'cake'], ['Drinks', 'cup']];
const MENU = [
  ['mg', 'Mixed Grill', 'Grills', 68, '04axct1763793018', 'Shish tawook, lamb kofta and lamb chops over charcoal, with grilled tomato, onion and garlic toum.', 680, 18, 2, 'Bestseller'],
  ['st', 'Shish Tawook', 'Grills', 42, '3um6il1763794322', 'Chicken thigh marinated overnight in yoghurt, lemon and seven spices, flame-grilled on skewers.', 520, 14, 1],
  ['lk', 'Lamb Kofta', 'Grills', 48, 'lgmnff1763789847', 'Hand-minced lamb with parsley, onion and baharat, grilled and served with tahini.', 610, 14, 1],
  ['lc', 'Lamb Chops', 'Grills', 92, '8xuvhj1763794991', 'Australian lamb cutlets, rosemary and sumac rub, cooked to order.', 740, 20, 1, 'Chef pick'],
  ['cw', 'Chicken Wings', 'Grills', 34, '4hzyvq1763792564', 'Charred wings with garlic, chilli and pomegranate molasses glaze.', 560, 12, 1],
  ['gp', 'Grilled Prawns', 'Grills', 88, 'jg4r991779916649', 'Jumbo Gulf prawns with lemon garlic butter and saffron rice.', 480, 15, 1],
  ['ml', 'Lamb Mandi', 'Rice', 62, 'cr2kyr1763793839', 'Slow-cooked lamb shoulder on smoked basmati with fried onion, almonds and raisins.', 890, 25, 1, 'Bestseller'],
  ['mc', 'Chicken Machboos', 'Rice', 45, 'utqnjv1763598650', 'Emirati spiced rice with dried lime, roasted half chicken and daqoos sauce.', 760, 22, 1],
  ['cb', 'Chicken Biryani', 'Rice', 42, 'qxytrx1511304021', 'Dum-cooked basmati layered with spiced chicken, mint and saffron.', 720, 20, 1],
  ['lb', 'Lamb Kabsa', 'Rice', 58, '0p7l6b1763813981', 'Saudi-style kabsa with tomato rice, lamb and roasted nuts.', 840, 24, 1],
  ['cs', 'Chicken Shawarma', 'Wraps', 16, 'hcg6l91763596970', 'Shaved chicken, garlic toum, pickles and fries in saj bread.', 540, 6, 1, 'Bestseller'],
  ['bs', 'Beef Shawarma', 'Wraps', 18, 'swo87v1763595282', 'Marinated beef, tahini, parsley and onion in saj bread.', 580, 6, 1],
  ['sp', 'Shawarma Plate', 'Wraps', 32, 'kcv6hj1598733479', 'Chicken shawarma plate with hummus, salad, pickles and fries.', 820, 8, 1],
  ['fw', 'Falafel Wrap', 'Wraps', 14, 'jyylmo1763790808', 'Crisp falafel, tahini, tomato, mint and turnip pickle.', 470, 6, 1, 'Vegan'],
  ['hu', 'Hummus', 'Starters', 18, 'gpon5u1763801180', 'Silky chickpea and tahini, olive oil, paprika and warm bread.', 310, 4, 2, 'Vegan'],
  ['fa', 'Fattoush', 'Starters', 22, '02s6gc1763799560', 'Crisp vegetables, purslane, toasted bread and pomegranate dressing.', 260, 5, 2, 'Vegan'],
  ['fl', 'Falafel (6)', 'Starters', 20, 'u5e9qq1763795441', 'Six falafel with tahini and pickles.', 390, 6, 2],
  ['ls', 'Lentil Soup', 'Starters', 16, '58oia61564916529', 'Red lentils, cumin and lemon with crispy bread.', 240, 3, 1],
  ['mu', 'Mutabbal', 'Starters', 18, '8c8m4q1763791156', 'Smoked aubergine, tahini, garlic and pomegranate.', 280, 4, 2],
  ['tb', 'Tabbouleh', 'Starters', 20, 'urtwux1486983078', 'Parsley, bulgur, tomato, mint and lemon.', 190, 5, 2, 'Vegan'],
  ['sh', 'Shakshuka', 'Breakfast', 26, 'g373701551450225', 'Eggs poached in spiced tomato and pepper sauce, with bread.', 420, 12, 1],
  ['fm', 'Foul Medames', 'Breakfast', 18, 'lvn2d51598732465', 'Slow-cooked fava beans, cumin, lemon and olive oil.', 380, 6, 1],
  ['zm', 'Zaatar Manakish', 'Breakfast', 12, '8825lo1763815264', 'Stone-baked flatbread with wild thyme, sesame and olive oil.', 350, 8, 1],
  ['ku', 'Kunafa', 'Desserts', 28, '76nffj1763593933', 'Shredded pastry, sweet cheese, rose syrup and pistachio.', 520, 10, 2, 'Bestseller'],
  ['ua', 'Umm Ali', 'Desserts', 24, 'jp09191782856005', 'Warm pastry pudding with milk, nuts and raisins.', 480, 12, 1],
  ['lq', 'Luqaimat', 'Desserts', 18, 'x6jqog1764359857', 'Crisp saffron dumplings with date syrup and sesame.', 410, 8, 2],
  ['ic', 'Saffron Ice Cream', 'Desserts', 20, 'y2irzl1585563479', 'Saffron and rose ice cream with pistachio.', 300, 2, 1],
  ['lm', 'Lemon Mint', 'Drinks', 14, 'd:5jdp5r1487603680', 'Fresh lemon and mint, blended with ice.', 120, 3, 1, 'Popular'],
  ['kc', 'Karak Chai', 'Drinks', 8, 'd:uyrpww1441246384', 'Strong black tea with cardamom, saffron and evaporated milk.', 140, 4, 1],
  ['ac', 'Arabic Coffee', 'Drinks', 10, 'd:rqpypv1441245650', 'Light-roast coffee with cardamom, served with dates.', 20, 3, 1],
  ['oj', 'Fresh Orange', 'Drinks', 16, 'd:ytsxxw1441167732', 'Freshly squeezed oranges.', 160, 3, 1],
  ['mlz', 'Mango Lassi', 'Drinks', 18, 'd:1bw6sd1487603816', 'Alphonso mango, yoghurt and cardamom.', 260, 3, 1]
].map(r => ({ id: r[0], n: r[1], cat: r[2], p: r[3], img: r[4], d: r[5], kcal: r[6], min: r[7], serves: r[8], tag: r[9] || '' }));
const byId = id => MENU.find(m => m.id === id);
const SOLD = new Set(['gp']);
const ADDONS = { Grills: [['Extra garlic toum', 3], ['Saffron rice', 9], ['Fries', 8], ['Grilled vegetables', 7]], Rice: [['Extra meat', 18], ['Daqoos sauce', 3], ['Laban', 6]], Wraps: [['Extra cheese', 4], ['Spicy', 0], ['Make it a meal', 9]], Starters: [['Extra bread', 3], ['Add olive oil', 2]], Breakfast: [['Extra egg', 4], ['Halloumi', 7]], Desserts: [['Extra pistachio', 5], ['Ice cream scoop', 8]], Drinks: [['Large', 4], ['Less sugar', 0], ['Extra ice', 0]] };
const INGR = { Grills: ['Charcoal', 'Garlic', 'Sumac', 'Lemon', 'Olive oil'], Rice: ['Basmati', 'Saffron', 'Dried lime', 'Cardamom', 'Ghee'], Wraps: ['Saj bread', 'Toum', 'Pickles', 'Parsley'], Starters: ['Chickpeas', 'Tahini', 'Lemon', 'Olive oil'], Breakfast: ['Eggs', 'Tomato', 'Cumin', 'Bread'], Desserts: ['Pistachio', 'Rose water', 'Saffron', 'Sugar syrup'], Drinks: ['Fresh fruit', 'Ice', 'Mint'] };

/* ---------- people, tables, orders ---------- */
const STAFF = [['Ravi Menon', 'Cashier', 'RM', '1234', 'On shift'], ['Aisha Rahman', 'Manager', 'AR', '1234', 'On shift'], ['Omar Haddad', 'Owner', 'OH', '1234', 'Off'], ['Joseph Mathew', 'Waiter', 'JM', '1234', 'On shift'], ['Sara Ali', 'Cashier', 'SA', '1234', 'Break'], ['Imran Qureshi', 'Head chef', 'IQ', '1234', 'On shift'], ['Fatima Noor', 'Waiter', 'FN', '1234', 'On shift'], ['Karim Saleh', 'Line cook', 'KS', '1234', 'On shift']];
const FLOORS = { 'Main hall': [['A1', 'q', 'busy', 4], ['A2', 'c', 'free', 2], ['A3', 'q', 'bill', 4], ['A4', 'l', 'busy', 8], ['A5', 'c', 'res', 2], ['A6', 'q', 'free', 4], ['A7', 'c', 'busy', 2], ['A8', 'q', 'free', 4], ['A9', 'l', 'free', 6], ['A10', 'q', 'busy', 4]], 'Terrace': [['T1', 'c', 'free', 2], ['T2', 'c', 'busy', 2], ['T3', 'q', 'free', 4], ['T4', 'q', 'res', 4], ['T5', 'l', 'busy', 6], ['T6', 'c', 'free', 2]], 'Majlis': [['M1', 'l', 'busy', 10], ['M2', 'l', 'free', 8], ['M3', 'q', 'bill', 6]] };
const now = Date.now();
let orderNo = 1048;
const mkLines = a => a.map(([id, q, note]) => ({ id, q, note: note || '' }));
const ORDERS = [
  { no: 1047, table: 'A1', type: 'Dine in', guest: 'Table of 4', st: 'prog', t: now - 9 * 6e4, lines: mkLines([['mg', 1], ['hu', 1], ['lm', 2]]), staff: 'Joseph' },
  { no: 1046, table: 'A4', type: 'Dine in', guest: 'Al Mansouri family', st: 'ready', t: now - 21 * 6e4, lines: mkLines([['ml', 2], ['fa', 1], ['kc', 4]]), staff: 'Fatima' },
  { no: 1045, table: null, type: 'Takeaway', guest: 'Hassan', st: 'pay', t: now - 26 * 6e4, lines: mkLines([['cs', 3], ['oj', 1]]), staff: 'Ravi' },
  { no: 1044, table: 'A7', type: 'Dine in', guest: 'Table of 2', st: 'prog', t: now - 4 * 6e4, lines: mkLines([['sh', 1], ['zm', 2], ['ac', 2]]), staff: 'Joseph' },
  { no: 1043, table: null, type: 'Delivery', guest: 'Talabat #TB-8812', st: 'prog', t: now - 13 * 6e4, lines: mkLines([['mc', 2], ['hu', 1], ['ku', 1]]), staff: 'Ravi' },
  { no: 1042, table: 'T2', type: 'Dine in', guest: 'Table of 2', st: 'ready', t: now - 17 * 6e4, lines: mkLines([['st', 1], ['tb', 1], ['mlz', 1]]), staff: 'Fatima' },
  { no: 1041, table: 'M1', type: 'Dine in', guest: 'Corporate booking', st: 'pay', t: now - 52 * 6e4, lines: mkLines([['lc', 3], ['ml', 2], ['fa', 2], ['ku', 3]]), staff: 'Aisha' }
];
const TICKETS = [
  { no: 1047, where: 'Table A1', t: now - 9 * 6e4, lines: [{ q: 1, n: 'Mixed Grill', m: 'Extra garlic toum', d: false }, { q: 1, n: 'Hummus', m: '', d: true }] },
  { no: 1043, where: 'Talabat', t: now - 13 * 6e4, lines: [{ q: 2, n: 'Chicken Machboos', m: 'No nuts', d: false }, { q: 1, n: 'Hummus', m: '', d: true }, { q: 1, n: 'Kunafa', m: '', d: false }] },
  { no: 1044, where: 'Table A7', t: now - 4 * 6e4, lines: [{ q: 1, n: 'Shakshuka', m: 'Spicy', d: false }, { q: 2, n: 'Zaatar Manakish', m: '', d: false }] },
  { no: 1040, where: 'Table A10', t: now - 15 * 6e4, lines: [{ q: 2, n: 'Lamb Kofta', m: 'Well done', d: false }, { q: 1, n: 'Fattoush', m: '', d: true }, { q: 2, n: 'Chicken Wings', m: '', d: false }] },
  { no: 1039, where: 'Deliveroo', t: now - 7 * 6e4, lines: [{ q: 3, n: 'Chicken Shawarma', m: '1 without pickles', d: false }] },
  { no: 1038, where: 'Table T5', t: now - 2 * 6e4, lines: [{ q: 1, n: 'Lamb Kabsa', m: '', d: false }, { q: 1, n: 'Lentil Soup', m: '', d: false }, { q: 2, n: 'Luqaimat', m: '', d: false }] }
];
const SALES = [['1041', 'Corporate booking', 'M1', 482.0, 10, 'Card', '8:12 pm'], ['1040', 'Table of 5', 'A10', 196.0, 5, 'Cash', '8:04 pm'], ['1039', 'Deliveroo #DR-3301', '—', 48.0, 3, 'Online', '7:58 pm'], ['1038', 'Walk-in', 'T5', 104.0, 4, 'Apple Pay', '7:51 pm'], ['1037', 'Talabat #TB-8790', '—', 87.0, 3, 'Online', '7:40 pm'], ['1036', 'Table of 3', 'A6', 151.0, 6, 'Card', '7:32 pm'], ['1035', 'Walk-in', '—', 32.0, 2, 'Cash', '7:20 pm'], ['1034', 'Table of 2', 'A2', 74.0, 3, 'Apple Pay', '7:11 pm'], ['1033', 'Careem #CF-5520', '—', 154.0, 4, 'Online', '6:58 pm'], ['1032', 'Table of 6', 'M3', 318.0, 9, 'Card', '6:45 pm']];

/* ---------- state ---------- */
const S = { user: null, app: 'pos', view: 'home', cat: 'Grills', q: '', cart: [], type: 'Dine in', table: 'A6', floor: 'Main hall', fil: 'all', method: 'card', tender: 0, paid: null, salesSel: '1041', range: 'week', officeSub: 'list', setSub: 'business', modal: null, toast: null, cash: 0, pin: '', who: 0 };
const VIEWS = {
  pos: [['home', 'Home', 'home'], ['order', 'New order', 'menu'], ['tables', 'Tables', 'table'], ['orders', 'Orders', 'orders']],
  kitchen: [['kds', 'Current orders', 'kitchen'], ['insights', 'Kitchen insights', 'chart']],
  office: [['dash', 'Dashboard', 'grid'], ['items', 'Menu items', 'menu'], ['sales', 'Sales', 'receipt'], ['staff', 'People', 'users'], ['settings', 'Settings', 'gear']]
};
const APPS = [['pos', 'POS', 'pos'], ['kitchen', 'Kitchen', 'kitchen'], ['office', 'Office', 'office']];
const APPNAME = { pos: 'Front of house', kitchen: 'Kitchen display', office: 'Back office' };

/* ---------- helpers ---------- */
const lineTotal = l => (byId(l.id).p + l.add.reduce((s, a) => s + a[1], 0)) * l.q;
const cartSum = () => { const sub = S.cart.reduce((s, l) => s + lineTotal(l), 0); const svc = S.type === 'Dine in' ? sub * .1 : 0; const vat = (sub + svc) * .05; return { sub, svc, vat, tot: sub + svc + vat }; };
const ordTotal = o => o.lines.reduce((s, l) => s + byId(l.id).p * l.q, 0) * 1.155;
const mins = t => Math.max(0, Math.floor((Date.now() - t) / 6e4));
const mmss = t => { const s = Math.max(0, Math.floor((Date.now() - t) / 1e3)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const ST = { prog: ['In progress', 'a'], ready: ['Ready to serve', 'K'], pay: ['Waiting payment', 'k'] };
const img = (m, cls = '') => `<img class="${cls}" src="${ph(m.img)}" alt="${esc(m.n)}" loading="lazy" decoding="async">`;
const toast = t => { S.toast = t; draw(); clearTimeout(toast.h); toast.h = setTimeout(() => { S.toast = null; draw(); }, 2600); };

/* ---------- shell ---------- */
function shell(inner, flush) {
  const u = STAFF[S.who];
  const tabs = VIEWS[S.app].map(([k, l, i]) => { const n = k === 'orders' ? ORDERS.length : k === 'kds' ? TICKETS.length : 0; return `<button data-go="${k}" aria-current="${S.view === k}">${ic(i)}<span>${l}</span>${n ? `<em>${n}</em>` : ''}</button>`; }).join('');
  return `<div class="shell ${S.app === 'kitchen' ? 'kitchen' : ''}">
  <nav class="rail" aria-label="Apps"><div class="logo">${LOGO}</div>
   <div class="apps">${APPS.map(([k, l, i]) => `<button data-app="${k}" aria-current="${S.app === k}">${ic(i)}${l}</button>`).join('')}</div>
   <div class="bot"><button data-act="notify" title="Notifications">${ic('bell')}</button><button data-act="logout" title="Lock till">${ic('logout')}</button></div></nav>
  <div class="main">
   <header class="top"><div class="ttl"><b>Al Bait Grill</b><span>${APPNAME[S.app]}</span></div>
    <nav class="tabs" aria-label="Sections">${tabs}</nav><div class="sp"></div>
    <span class="clk num" id="clk"></span>
    <div class="me"><span class="av t">${u[2]}</span><div><b>${u[0].split(' ')[0]}</b><span>${u[1]}</span></div></div></header>
   <section class="stage ${flush ? 'flush' : ''}"><div class="view" style="${flush ? 'height:100%' : ''}">${inner}</div></section>
  </div>
  <nav class="mbar" aria-label="Apps">${APPS.map(([k, l, i]) => `<button data-app="${k}" aria-current="${S.app === k}">${ic(i)}${l}</button>`).join('')}<button data-act="logout">${ic('logout')}Lock</button></nav>
 </div>`;
}

/* ---------- login ---------- */
function login() {
  const pics = [['ml', 'Lamb Mandi'], ['mg', 'Mixed Grill'], ['ku', 'Kunafa'], ['hu', 'Hummus'], ['cs', 'Shawarma']];
  return `<div class="login">
  <section class="lg-l"><div class="brand">${LOGO}<div><b>SUFRA</b><span>RESTAURANT OS</span></div></div>
   <h1>Every table, every ticket, <em>one screen.</em></h1>
   <p>Point of sale, kitchen display and back office in a single app, built for restaurants across the GCC.</p>
   <div class="mosaic">${pics.map(([id, n]) => `<figure>${img(byId(id))}<figcaption>${n}</figcaption></figure>`).join('')}</div>
  </section>
  <section class="lg-r"><div class="lg-card">
   <div><h1 style="font-size:22px">Employee login</h1><p class="mut" style="margin-top:4px">Choose your name and enter your 4-digit PIN to start your shift.</p></div>
   <label class="who"><span class="av t">${STAFF[S.who][2]}</span><select id="who" aria-label="Employee">${STAFF.map((s, i) => `<option value="${i}" ${i === S.who ? 'selected' : ''}>${s[0]} · ${s[1]}</option>`).join('')}</select>${ic('chevd')}</label>
   <div class="pins" id="pins">${[0, 1, 2, 3].map(i => `<i class="${S.pin.length > i ? 'on' : ''}"></i>`).join('')}</div>
   <div class="keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'c', '0', 'del'].map(k => `<button data-key="${k}" aria-label="${k === 'del' ? 'Delete' : k === 'c' ? 'Clear' : k}">${k === 'del' ? ic('del') : k === 'c' ? '<span style="font-size:14px;font-weight:600">Clear</span>' : k}</button>`).join('')}</div>
   <button class="btn p lg w" data-act="start">Start shift</button>
   <p class="mut sm" style="text-align:center">Demo PIN for every employee: 1234</p>
  </div></section></div>`;
}

/* ---------- POS: home ---------- */
function posHome() {
  const c = k => ORDERS.filter(o => o.st === k).length;
  const kp = [['Total sales today', money(8326), 'cash', 'hi', '+12% vs last Thursday'], ['In progress', c('prog'), 'timer', '', 'Avg 11 min in kitchen'], ['Ready to serve', c('ready'), 'serve', '', 'Waiting at the pass'], ['Waiting payment', c('pay'), 'card', '', money(ORDERS.filter(o => o.st === 'pay').reduce((s, o) => s + ordTotal(o), 0)) + ' open']];
  const top = ['ml', 'mg', 'cs', 'ku'].map((id, i) => [byId(id), [42, 36, 31, 24][i]]);
  return `<div class="hello"><div><p class="mut">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>${greet()}, ${STAFF[S.who][0].split(' ')[0]}</h1></div>
   <div class="row"><button class="btn o" data-go="tables">${ic('table')}Select table</button><button class="btn p" data-go="order">${ic('plus')}Create new order</button></div></div>
  <div class="kpis">${kp.map(k => `<div class="card kpi ${k[3]}"><div class="row"><span class="mut">${k[0]}</span><span class="ic">${ic(k[2])}</span></div><b class="num">${k[1]}</b><span class="sm mut">${k[4]}</span></div>`).join('')}</div>
  <div class="split2">
   <div class="card sec"><div class="row"><h2>In progress</h2><div class="sp"></div><button class="btn sm g" data-go="orders">See all orders ${ic('arrowr')}</button></div>
    ${ORDERS.filter(o => o.st !== 'pay').slice(0, 5).map(o => { const p = Math.min(100, mins(o.t) / 22 * 100); return `<div class="oc"><span class="ph">${o.table || (o.type === 'Takeaway' ? ic('bag') : ic('bike'))}</span>
     <div><div class="row"><b>#${o.no}</b><span class="mut sm">${esc(o.guest)}</span></div><div class="prog"><i style="width:${o.st === 'ready' ? 100 : p}%"></i></div></div>
     <div style="text-align:right"><span class="tag ${ST[o.st][1]}"><i></i>${ST[o.st][0]}</span><div class="sm mut num" style="margin-top:4px">${mins(o.t)} min · ${o.lines.reduce((s, l) => s + l.q, 0)} items</div></div></div>`; }).join('')}
   </div>
   <div class="card sec"><div class="row"><h2>Selling fast today</h2></div>
    ${top.map(([m, n]) => `<div class="mini">${img(m)}<div><b>${m.n}</b><div class="sm mut">${m.cat}</div></div><div style="text-align:right"><b class="num">${n}</b><div class="sm mut">sold</div></div></div>`).join('')}
    <div style="margin-top:14px;padding:14px;border-radius:12px;background:var(--a1);display:flex;gap:10px;color:var(--k)">${ic('bolt')}<span class="sm"><b>Lamb runs low by 8 pm.</b> 6 kg left at today's pace. Suggest Chicken Machboos as the special.</span></div>
   </div></div>`;
}

/* ---------- POS: new order ---------- */
function posOrder() {
  const q = S.q.trim().toLowerCase();
  const list = MENU.filter(m => q ? (m.n + ' ' + m.cat).toLowerCase().includes(q) : m.cat === S.cat);
  const inCart = id => S.cart.filter(l => l.id === id).reduce((s, l) => s + l.q, 0);
  const t = cartSum();
  return `<div class="order">
  <div class="menu">
   <div class="row"><div class="srch" style="flex:1">${ic('search')}<input class="in" id="q" placeholder="Search dishes, e.g. mandi or kunafa" value="${esc(S.q)}" autocomplete="off"></div><button class="btn o" data-act="custom">${ic('edit')}Custom item</button></div>
   <div class="cats" role="tablist">${CATS.map(([c, i]) => `<button class="cat" data-cat="${c}" aria-pressed="${!q && S.cat === c}"><span class="ic">${ic(i)}</span><div><b>${c}</b><br><span>${MENU.filter(m => m.cat === c).length} items</span></div></button>`).join('')}</div>
   <div class="row"><h2>${q ? `Results for “${esc(S.q)}”` : S.cat}</h2><span class="mut sm">${list.length} dishes</span></div>
   <div class="grid">${list.length ? list.map(m => { const n = inCart(m.id), out = SOLD.has(m.id); return `<button class="dish ${out ? 'out' : ''}" data-item="${m.id}">
     <div class="im">${img(m)}${out ? '<span class="tag K tg">Sold out</span>' : m.tag ? `<span class="tag ${m.tag === 'Bestseller' ? 'A' : 'K'} tg">${m.tag}</span>` : ''}${n ? `<span class="qn">${n}</span>` : ''}</div>
     <div class="bd"><b>${m.n}</b><span class="mut sm">${m.min} min · serves ${m.serves}</span><div class="ft"><span class="pr num">${money(m.p)}</span><span class="add" data-quick="${m.id}" title="Add">${ic('plus')}</span></div></div></button>`; }).join('') : `<div class="empty" style="grid-column:1/-1"><span class="ic">${ic('search')}</span><b>No dishes match</b><span class="sm">Try another name or pick a category.</span></div>`}</div>
  </div>
  <aside class="cart" aria-label="Current order">
   <div class="cart-h"><div class="row"><div><h2>Order #${orderNo}</h2><span class="mut sm">${S.type === 'Dine in' ? `Table ${S.table} · ` : ''}${STAFF[S.who][0].split(' ')[0]}</span></div><div class="sp"></div>${S.type === 'Dine in' ? `<button class="btn sm o" data-go="tables">${ic('table')}${S.table}</button>` : ''}</div>
    <div class="seg">${[['Dine in', 'dine'], ['Takeaway', 'bag'], ['Delivery', 'bike']].map(([k]) => `<button data-type="${k}" aria-pressed="${S.type === k}">${k}</button>`).join('')}</div></div>
   <div class="cart-l">${S.cart.length ? S.cart.map((l, i) => { const m = byId(l.id); return `<div class="cl">${img(m)}<div><b>${m.n}</b>${l.add.length || l.note ? `<div class="mods">${esc(l.add.map(a => a[0]).concat(l.note ? [l.note] : []).join(' · '))}</div>` : ''}
      <div class="qty"><button data-dec="${i}" aria-label="Less">${ic(l.q > 1 ? 'minus' : 'trash')}</button><span>${l.q}</span><button data-inc="${i}" aria-label="More">${ic('plus')}</button></div></div><b class="num">${money(lineTotal(l))}</b></div>`; }).join('')
      : `<div class="empty"><span class="ic">${ic('orders')}</span><b>No items yet</b><span class="sm">Tap a dish to add it to this order.</span></div>`}</div>
   <div class="cart-f"><div class="tot"><span>Subtotal</span><span class="num">${money(t.sub)}</span>${S.type === 'Dine in' ? `<span>Service 10%</span><span class="num">${money(t.svc)}</span>` : ''}<span>VAT 5%</span><span class="num">${money(t.vat)}</span><span class="g">Total</span><span class="g num">${money(t.tot)}</span></div>
    <div class="two"><button class="btn o" data-act="hold" ${S.cart.length ? '' : 'disabled'}>${ic('hold')}Hold</button><button class="btn d" data-act="kitchen" ${S.cart.length ? '' : 'disabled'}>Send to kitchen</button></div>
    <button class="btn p lg w" data-act="pay" ${S.cart.length ? '' : 'disabled'}>Charge ${money(t.tot)}</button></div>
  </aside></div>`;
}

/* ---------- POS: item detail ---------- */
function itemModal(id) {
  const m = byId(id), rel = MENU.filter(x => x.cat === m.cat && x.id !== id).slice(0, 3);
  return `<div class="ov" data-close><div class="md item-md" role="dialog" aria-label="${esc(m.n)}">
  <div class="hero"><img src="${phL(m.img)}" alt="${esc(m.n)}"><button class="ib x" data-close aria-label="Close">${ic('x')}</button>
   <div class="facts"><div><span>Serves</span><b>${m.serves} ${m.serves > 1 ? 'people' : 'person'}</b></div><div><span>Cook time</span><b>${m.min} min</b></div><div><span>Energy</span><b>${m.kcal} kcal</b></div></div></div>
  <div class="pane"><div><span class="mut sm">${m.cat}${m.tag ? ' · ' + m.tag : ''}</span><div class="row" style="margin-top:4px"><h1 style="font-size:24px">${m.n}</h1><div class="sp"></div><b class="num" style="font-size:20px">${money(m.p)}</b></div>
   <p class="mut" style="margin-top:8px">${m.d}</p></div>
   <div><h3 style="margin-bottom:8px">Ingredients</h3><div class="ingr">${INGR[m.cat].map(x => `<span class="tag k">${x}</span>`).join('')}</div></div>
   <div><h3 style="margin-bottom:8px">Add options</h3><div style="display:grid;gap:8px">${(ADDONS[m.cat] || []).map((a, i) => `<label class="opt"><input type="checkbox" data-add="${i}"><span style="flex:1">${a[0]}</span><span class="mut num">${a[1] ? '+' + money(a[1]) : 'Free'}</span></label>`).join('')}</div></div>
   <input class="in" id="note" placeholder="Note for the kitchen, e.g. no onion">
   <div class="row"><div class="qty" style="margin:0"><button data-mq="-1" aria-label="Less">${ic('minus')}</button><span id="mq">1</span><button data-mq="1" aria-label="More">${ic('plus')}</button></div><button class="btn p lg" style="flex:1" data-addcart="${m.id}">Add to order</button></div>
   <div><h3 style="margin-bottom:10px">Goes well with</h3><div class="rel">${rel.map(r => `<button data-item="${r.id}">${img(r)}${r.n}<span class="mut num" style="font-weight:500">${money(r.p)}</span></button>`).join('')}</div></div>
  </div></div></div>`;
}

/* ---------- POS: tables ---------- */
function posTables() {
  const tb = FLOORS[S.floor], c = k => tb.filter(t => t[2] === k).length;
  const sel = tb.find(t => t[0] === S.table) || tb[0];
  const lbl = { free: 'Available', busy: 'Occupied', bill: 'Bill requested', res: 'Reserved 8:30 pm' };
  const chairs = t => t[1] === 'l' ? '<i class="ch t"></i><i class="ch b"></i><i class="ch l"></i><i class="ch r"></i>' : t[3] <= 2 ? '<i class="ch t"></i><i class="ch b"></i>' : '<i class="ch t"></i><i class="ch b"></i><i class="ch l"></i><i class="ch r"></i>';
  const o = ORDERS.find(x => x.table === sel[0]);
  return `<div class="floor-wrap">
  <div class="floor"><div class="row" style="flex-wrap:wrap"><h2>Select table</h2><div class="sp"></div>${Object.keys(FLOORS).map(f => `<button class="chip" data-floor="${f}" aria-pressed="${S.floor === f}">${f}</button>`).join('')}</div>
   <div class="legend"><span><i></i>Available ${c('free')}</span><span><i style="background:var(--k);border-color:var(--k)"></i>Occupied ${c('busy')}</span><span><i style="background:var(--a);border-color:var(--a)"></i>Bill requested ${c('bill')}</span><span><i style="border-style:dashed;border-color:var(--a)"></i>Reserved ${c('res')}</span></div>
   <div class="plan">${tb.map(t => `<button class="tb ${t[1]} ${t[2]} ${t[0] === sel[0] ? 'sel' : ''}" data-table="${t[0]}" style="${t[1] === 'l' ? 'grid-column:span 2' : ''}"><div class="top4">${chairs(t)}<b>${t[0]}</b><small>${t[3]} seats</small></div></button>`).join('')}</div></div>
  <aside class="tside"><div class="card sec"><span class="mut sm">${S.floor}</span><h1 style="margin:2px 0 10px">Table ${sel[0]}</h1>
   <div class="row" style="gap:8px;flex-wrap:wrap"><span class="tag ${sel[2] === 'free' ? 'k' : sel[2] === 'busy' ? 'K' : 'a'}"><i></i>${lbl[sel[2]]}</span><span class="tag k">${sel[3]} seats</span></div>
   ${o ? `<div style="margin-top:16px;display:grid;gap:8px">${o.lines.map(l => `<div class="row sm"><span class="num">${l.q}×</span><span style="flex:1">${byId(l.id).n}</span><span class="num">${money(byId(l.id).p * l.q)}</span></div>`).join('')}<div class="row" style="border-top:1px solid var(--k1);padding-top:10px"><b>Total</b><div class="sp"></div><b class="num">${money(ordTotal(o))}</b></div></div>` : `<p class="mut sm" style="margin-top:14px">${sel[2] === 'res' ? 'Reserved for Mr Khalid, party of ' + sel[3] + ', 8:30 pm.' : 'No open order on this table.'}</p>`}
   <div style="display:grid;gap:8px;margin-top:18px">${o ? `<button class="btn d w" data-act="addmore">Add items</button><button class="btn p w" data-act="paytable">Take payment</button>` : `<button class="btn p w" data-act="seat">Seat guests and order</button><button class="btn o w" data-act="reserve">Reserve table</button>`}</div></div>
   <div class="card sec"><h3 style="margin-bottom:8px">Tonight</h3><div class="row sm"><span class="mut">Covers seated</span><div class="sp"></div><b>64</b></div><div class="row sm" style="margin-top:6px"><span class="mut">Avg table time</span><div class="sp"></div><b>48 min</b></div><div class="row sm" style="margin-top:6px"><span class="mut">Bookings left</span><div class="sp"></div><b>7</b></div></div>
  </aside></div>`;
}

/* ---------- POS: orders ---------- */
function posOrders() {
  const F = [['all', 'All'], ['prog', 'In progress'], ['ready', 'Ready to serve'], ['pay', 'Waiting payment']];
  const list = ORDERS.filter(o => S.fil === 'all' || o.st === S.fil);
  return `<div class="row" style="margin-bottom:18px;flex-wrap:wrap">${F.map(([k, l]) => `<button class="chip" data-fil="${k}" aria-pressed="${S.fil === k}">${l} <b>${k === 'all' ? ORDERS.length : ORDERS.filter(o => o.st === k).length}</b></button>`).join('')}<div class="sp"></div><button class="btn p" data-go="order">${ic('plus')}New order</button></div>
  <div class="board">${list.map(o => `<div class="card ocard"><div class="hd"><span class="no">${o.table || (o.type === 'Takeaway' ? ic('bag') : ic('bike'))}</span><div style="flex:1"><b>Order #${o.no}</b><div class="sm mut">${o.type} · ${esc(o.guest)}</div></div><span class="tag ${ST[o.st][1]}"><i></i>${ST[o.st][0]}</span></div>
   <ul>${o.lines.map(l => `<li><span>${l.q}× ${byId(l.id).n}</span><span class="num">${money(byId(l.id).p * l.q)}</span></li>`).join('')}</ul>
   <div class="row"><span class="sm mut num">${ic('clock')} ${mins(o.t)} min · ${o.staff}</span><div class="sp"></div><b class="num">${money(ordTotal(o))}</b></div>
   <div class="row">${o.st === 'ready' ? `<button class="btn d w" data-serve="${o.no}">Mark served</button>` : o.st === 'pay' ? `<button class="btn p w" data-payorder="${o.no}">Pay bill</button>` : `<button class="btn o w" data-detail="${o.no}">See details</button>`}</div></div>`).join('')}</div>`;
}

/* ---------- POS: payment ---------- */
function posPay() {
  const t = cartSum();
  if (S.paid) return `<div class="card" style="max-width:520px;margin:20px auto"><div class="done"><span class="ok">${ic('check')}</span><h1>Payment successful</h1><p class="mut">Order #${S.paid.no} is paid. The receipt has been printed and sent by WhatsApp.</p>
   <div class="rcpt" style="width:100%;text-align:left;background:var(--k0);padding:16px;border-radius:14px"><div class="ln"><span class="mut">Total payment</span><b class="num">${money(S.paid.tot)}</b></div><div class="ln"><span class="mut">Payment method</span><b>${S.paid.m}</b></div><div class="ln"><span class="mut">Customer paid</span><b class="num">${money(S.paid.given)}</b></div><div class="ln"><span class="mut">Change</span><b class="num">${money(Math.max(0, S.paid.given - S.paid.tot))}</b></div></div>
   <div class="row" style="width:100%"><button class="btn o" style="flex:1" data-act="print">${ic('print')}Print again</button><button class="btn p" style="flex:1" data-act="neworder">New order</button></div></div></div>`;
  const ms = [['card', 'Card', 'card'], ['cash', 'Cash', 'cash'], ['apple', 'Apple Pay', 'phone'], ['split', 'Split bill', 'split']];
  const given = S.method === 'cash' ? S.cash : t.tot;
  return `<div class="pay"><div class="card sec" style="padding:24px;display:grid;gap:20px;align-content:start">
   <div class="row"><button class="ib" data-go="order" aria-label="Back">${ic('arrowl')}</button><h1>Payment</h1></div>
   <div><h3 style="margin-bottom:10px">Payment method</h3><div class="methods">${ms.map(([k, l, i]) => `<button data-method="${k}" aria-pressed="${S.method === k}">${ic(i)}${l}</button>`).join('')}</div></div>
   ${S.method === 'cash' ? `<div><h3 style="margin-bottom:10px">Cash received</h3><div class="in num" style="height:60px;display:flex;align-items:center;font-size:26px;font-weight:600">${money(S.cash)}</div>
    <div class="tender" style="margin-top:10px">${[Math.ceil(t.tot), 50, 100, 200, 500].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4).map(v => `<button data-cash="${v}" class="num">${v === Math.ceil(t.tot) ? 'Exact' : 'AED ' + v}</button>`).join('')}</div>
    <div class="row sm" style="margin-top:12px"><span class="mut">Change to give</span><div class="sp"></div><b class="num" style="font-size:16px">${money(Math.max(0, S.cash - t.tot))}</b></div></div>`
    : S.method === 'split' ? `<div class="sm mut">Split ${money(t.tot)} equally: <b style="color:var(--k)">2 guests · ${money(t.tot / 2)} each</b>, or open the guest QR to split by item.</div>`
    : `<div style="padding:18px;border-radius:14px;background:var(--k0);display:flex;gap:14px;align-items:center">${ic(S.method === 'card' ? 'card' : 'phone')}<div><b>${S.method === 'card' ? 'Tap, insert or swipe on the terminal' : 'Hold the phone near the terminal'}</b><div class="sm mut">Terminal 1 is ready · amount ${money(t.tot)}</div></div></div>`}
   <button class="btn p lg w" data-act="confirm" ${S.method === 'cash' && S.cash < t.tot ? 'disabled style="opacity:.5"' : ''}>Confirm payment</button></div>
  <div class="card sec" style="padding:22px"><h2>Order #${orderNo}</h2><p class="mut sm" style="margin-bottom:14px">${S.type}${S.type === 'Dine in' ? ' · Table ' + S.table : ''}</p>
   <div class="rcpt">${S.cart.map(l => `<div class="ln"><span>${l.q}× ${byId(l.id).n}</span><span class="num">${money(lineTotal(l))}</span></div>`).join('')}<hr>
   <div class="ln mut"><span>Subtotal</span><span class="num">${money(t.sub)}</span></div>${t.svc ? `<div class="ln mut"><span>Service 10%</span><span class="num">${money(t.svc)}</span></div>` : ''}<div class="ln mut"><span>VAT 5%</span><span class="num">${money(t.vat)}</span></div><hr><div class="ln" style="font-size:18px;font-weight:700"><span>Total</span><span class="num">${money(t.tot)}</span></div></div></div></div>`;
}

/* ---------- Kitchen: live tickets ---------- */
function kds() {
  const done = TICKETS.reduce((s, t) => s + t.lines.filter(l => l.d).length, 0), all = TICKETS.reduce((s, t) => s + t.lines.length, 0);
  return `<div class="kstat">${[['Open tickets', TICKETS.length, 'orders'], ['Items left', all - done, 'kitchen'], ['Avg ticket time', '11:40', 'timer'], ['Running late', TICKETS.filter(t => mins(t.t) >= 12).length, 'flame']].map(k => `<div class="c"><span class="ic">${ic(k[2])}</span><div><b class="num">${k[1]}</b><span>${k[0]}</span></div></div>`).join('')}</div>
  <div class="kds">${TICKETS.slice().sort((a, b) => a.t - b.t).map(t => { const m = mins(t.t); return `<article class="tk ${m >= 12 ? 'late' : m >= 8 ? 'mid' : ''}">
   <header><span>#${t.no} · ${t.where}</span><span class="num" data-timer="${t.t}">${mmss(t.t)}</span></header>
   <div class="meta">${ic('clock')}<span>${m >= 12 ? 'Over target by ' + (m - 12) + ' min' : 'Target 12 min'}</span></div>
   <ul>${t.lines.map((l, i) => `<li class="${l.d ? 'dn' : ''}" data-line="${t.no}:${i}"><span class="num" style="font-weight:700">${l.q}×</span><div><b>${l.n}</b>${l.m ? `<small>${esc(l.m)}</small>` : ''}</div></li>`).join('')}</ul>
   <footer><button class="btn g" data-recall="${t.no}">Recall</button><button class="btn p" data-bump="${t.no}">${ic('check')}Ready</button></footer></article>`; }).join('') || '<p style="color:#A3A3AB">All tickets cleared.</p>'}</div>`;
}

/* ---------- Kitchen: insights ---------- */
function kInsights() {
  const days = [['Thu', 96], ['Fri', 132], ['Sat', 148], ['Sun', 104], ['Mon', 88], ['Tue', 97], ['Wed', 118], ['Today', 124]];
  const mx = 160;
  const best = [['ml', 142], ['mg', 118], ['cs', 104], ['ku', 96]];
  return `<div class="kstat">${[['Total orders', 128, 'orders'], ['Items cooked', 698, 'kitchen'], ['Avg cook time', '7:15', 'timer'], ['Remakes', 3, 'flame']].map(k => `<div class="c"><span class="ic">${ic(k[2])}</span><div><b class="num">${k[1]}</b><span>${k[0]} today</span></div></div>`).join('')}</div>
  <div class="kpanel" style="margin-bottom:20px"><div class="row" style="margin-bottom:16px"><h2>Highest selling dishes</h2><div class="sp"></div><span style="color:#A3A3AB" class="sm">Last 7 days</span></div>
   <div class="best">${best.map(([id, n]) => `<figure>${img(byId(id))}<figcaption><b>${byId(id).n}</b><span>${n} times</span></figcaption></figure>`).join('')}</div></div>
  <div class="kpanel"><div class="row"><h2>Tickets per day</h2><div class="sp"></div><span style="color:#A3A3AB" class="sm">Peak Saturday · 148</span></div>
   <div class="bars">${days.map(([d, v]) => `<div class="${d === 'Today' ? 'hi' : ''}"><i style="height:${v / mx * 100}%" data-v="${v}"></i><span>${d}</span></div>`).join('')}</div><div style="height:30px"></div></div>`;
}

/* ---------- Office: dashboard ---------- */
function chartSvg(a, b, labels) {
  const W = 760, H = 260, mx = Math.max(...a, ...b) * 1.15, x = i => 40 + i * (W - 60) / (a.length - 1), y = v => H - 30 - v / mx * (H - 50);
  const path = s => s.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  const grid = [0, .25, .5, .75, 1].map(f => { const v = mx * f, yy = y(v); return `<line x1="40" x2="${W - 20}" y1="${yy}" y2="${yy}" stroke="#EEEEF1"/><text x="32" y="${yy + 4}" text-anchor="end" font-size="11" fill="#A3A3AB">${(v / 1000).toFixed(1)}k</text>`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Sales this period versus last period">${grid}
   <path d="${path(a)} L ${x(a.length - 1)} ${H - 30} L 40 ${H - 30} Z" fill="#E4572E" opacity=".08"/>
   <path d="${path(b)}" fill="none" stroke="#A3A3AB" stroke-width="2" stroke-dasharray="5 5"/>
   <path d="${path(a)}" fill="none" stroke="#E4572E" stroke-width="3" stroke-linejoin="round"/>
   ${a.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#fff" stroke="#E4572E" stroke-width="2.5"/>`).join('')}
   ${labels.map((l, i) => `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#6B6B75">${l}</text>`).join('')}</svg>`;
}
function office() {
  const R = { week: [[5.2, 6.8, 7.4, 6.1, 8.9, 11.2, 8.3], [4.8, 6.1, 6.6, 6.3, 8.1, 9.7, 7.9], ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu']], month: [[41, 46, 52, 58], [39, 44, 47, 50], ['Week 1', 'Week 2', 'Week 3', 'Week 4']], today: [[.4, .9, 1.6, 1.1, .8, 1.4, 2.1, 2.6], [.5, .8, 1.3, 1.2, .9, 1.2, 1.8, 2.2], ['12p', '2p', '4p', '6p', '7p', '8p', '9p', '10p']] }[S.range];
  const cats = [['Rice', 34], ['Grills', 28], ['Wraps', 16], ['Desserts', 12], ['Drinks', 10]];
  let acc = 0; const C = 2 * Math.PI * 54;
  const donut = cats.map(([c, v], i) => { const s = `<circle cx="70" cy="70" r="54" fill="none" stroke="${['#E4572E', '#1C1C21', '#EC7A58', '#6B6B75', '#F9D7CC'][i]}" stroke-width="18" stroke-dasharray="${C * v / 100 - 2} ${C}" stroke-dashoffset="${-C * acc / 100}" transform="rotate(-90 70 70)"/>`; acc += v; return s; }).join('');
  return `<div class="dash">
  <div class="live"><div><span class="mut sm">Realtime orders</span><div class="big num">8</div><span class="mut sm">31 items in the kitchen</span></div>
   <button class="btn p w" data-app-go="pos:orders">View order status</button><hr>
   <div><div class="big num" style="font-size:40px">62%</div><span class="mut sm">Tables occupied · 19 of 31</span></div><hr>
   <div><div class="num" style="font-size:28px;font-weight:600">${money(8326)}</div><span class="mut sm">Sales today</span></div></div>
  <div style="display:grid;gap:20px;align-content:start">
   <div class="card sec"><div class="row" style="flex-wrap:wrap"><div><h2>Sales</h2><span class="mut sm">This period vs previous · AED thousands</span></div><div class="sp"></div><div class="seg2">${[['today', 'Today'], ['week', 'Week'], ['month', 'Month']].map(([k, l]) => `<button data-range="${k}" aria-pressed="${S.range === k}">${l}</button>`).join('')}</div></div>
    <div class="chart">${chartSvg(R[0].map(v => v * 1000), R[1].map(v => v * 1000), R[2])}</div>
    <div class="row sm" style="gap:18px"><span class="row" style="gap:6px"><i style="width:14px;height:3px;background:var(--a);border-radius:2px"></i>This ${S.range === 'today' ? 'day' : S.range}</span><span class="row" style="gap:6px"><i style="width:14px;border-top:2px dashed var(--k4)"></i>Previous</span></div></div>
   <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px">
    <div class="card kpi"><div class="row"><span class="mut">Total orders</span><span class="ic">${ic('orders')}</span></div><b class="num">${S.range === 'month' ? '2,184' : S.range === 'week' ? '612' : '128'}</b><span class="sm" style="color:var(--a)">+8.4% on previous</span></div>
    <div class="card kpi"><div class="row"><span class="mut">Revenue</span><span class="ic">${ic('cash')}</span></div><b class="num">${S.range === 'month' ? 'AED 197k' : S.range === 'week' ? 'AED 53.9k' : 'AED 8.3k'}</b><span class="sm mut">Food cost 29%</span></div>
    <div class="card sec" style="display:flex;gap:16px;align-items:center"><svg viewBox="0 0 140 140" width="120" height="120" aria-label="Sales by category">${donut}<text x="70" y="66" text-anchor="middle" font-size="12" fill="#6B6B75">Top</text><text x="70" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#1C1C21">Rice</text></svg>
     <div style="display:grid;gap:5px;font-size:12.5px">${cats.map(([c, v], i) => `<span class="row" style="gap:7px"><i style="width:10px;height:10px;border-radius:3px;background:${['#E4572E', '#1C1C21', '#EC7A58', '#6B6B75', '#F9D7CC'][i]}"></i>${c}<b style="margin-left:auto">${v}%</b></span>`).join('')}</div></div></div>
  </div></div>`;
}

/* ---------- Office: items ---------- */
function items() {
  if (S.officeSub === 'upload') return upload();
  const q = S.q.trim().toLowerCase(), list = MENU.filter(m => !q || m.n.toLowerCase().includes(q));
  return `<div class="row" style="margin-bottom:18px;flex-wrap:wrap"><h1>Menu items</h1><span class="tag k">${MENU.length} items</span><div class="sp"></div><div class="srch" style="width:280px">${ic('search')}<input class="in" id="q" placeholder="Search items" value="${esc(S.q)}"></div><button class="btn p" data-sub="upload">${ic('plus')}Add item</button></div>
  <div class="card" style="overflow:auto"><table class="tbl"><thead><tr><th>Code</th><th>Item</th><th>Category</th><th>Options</th><th class="r">Price</th><th class="r">Sold (7d)</th><th>In stock</th><th class="r">Actions</th></tr></thead>
  <tbody>${list.map((m, i) => `<tr><td class="mut num">${18700 + i}</td><td><div class="it">${img(m)}<b>${m.n}</b></div></td><td>${m.cat}</td><td>${(ADDONS[m.cat] || []).length}</td><td class="r num">${money(m.p)}</td><td class="r num">${[142, 118, 96, 88, 74, 61, 52, 40][i % 8]}</td>
   <td><button class="sw" role="switch" aria-checked="${!SOLD.has(m.id)}" data-stock="${m.id}" aria-label="In stock"></button></td>
   <td><div class="acts"><button class="ib" data-item="${m.id}" title="Preview">${ic('eye')}</button><button class="ib" data-sub="upload" title="Edit">${ic('edit')}</button><button class="ib" data-act="del" title="Delete">${ic('trash')}</button></div></td></tr>`).join('')}</tbody></table></div>`;
}
function upload() {
  return `<div class="row" style="margin-bottom:18px"><button class="ib" data-sub="list" aria-label="Back">${ic('arrowl')}</button><h1>Upload an item</h1></div>
  <div class="upl"><div style="display:grid;gap:12px;align-content:start"><label class="drop" for="upf" id="dropz"><div>${ic('image')}<div style="font-weight:600;margin-top:6px">Upload item image</div><div class="sm">JPG or PNG, square works best</div></div></label><input type="file" id="upf" accept="image/*" hidden>
    <div class="drop" style="aspect-ratio:auto;padding:20px">${ic('play')}<div class="sm" style="font-weight:600">Add cooking video</div></div></div>
   <div class="card sec" style="padding:22px"><div class="fgrid">
    <label class="f full">Item name<input class="in" value="Saffron Chicken Mandi"></label>
    <label class="f">Item code<input class="in" value="18733"></label><label class="f">Price (AED)<input class="in" value="48.00"></label>
    <label class="f">Category<select class="in">${CATS.map(c => `<option ${c[0] === 'Rice' ? 'selected' : ''}>${c[0]}</option>`).join('')}</select></label>
    <label class="f">Kitchen station<select class="in"><option>Hot line</option><option>Grill</option><option>Cold</option><option>Bar</option></select></label>
    <label class="f full">Description<textarea class="in" rows="3">Smoked basmati with saffron, roasted half chicken, fried onions and toasted almonds.</textarea></label>
    <label class="f full">Ingredients<div class="ingr">${['Basmati', 'Saffron', 'Chicken', 'Almonds', 'Ghee'].map(x => `<span class="tag k">${x} ${ic('x', '')}</span>`).join('')}</div></label>
    <label class="f">Serves<select class="in"><option>1 person</option><option>2 people</option></select></label><label class="f">Cook time (min)<input class="in" value="22"></label>
   </div></div>
   <div class="card sec optcol" style="padding:22px;display:grid;gap:12px;align-content:start"><h2>Add options</h2><span class="mut sm">Optional extras the guest can pick</span>
    ${[['Extra chicken', '14'], ['Daqoos sauce', '3'], ['Laban', '6']].map(o => `<div class="row"><input class="in" value="${o[0]}"><input class="in num" style="width:90px" value="${o[1]}"></div>`).join('')}
    <button class="btn g">${ic('plus')}Add more</button>
    <div class="row" style="padding:14px 0;border-top:1px solid var(--k1);margin-top:6px"><b>Item in stock</b><div class="sp"></div><button class="sw" role="switch" aria-checked="true" data-flip></button></div>
    <button class="btn p lg w" data-act="saveitem">${ic('upload')}Upload item</button></div></div>`;
}

/* ---------- Office: sales + receipt ---------- */
function sales() {
  const s = SALES.find(x => x[0] === S.salesSel) || SALES[0];
  const o = ORDERS.find(x => String(x.no) === s[0]) || { lines: mkLines([['mg', 1], ['hu', 1], ['lm', 2]]) };
  const sub = s[3] / 1.155;
  return `<div style="display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:20px" class="salesg">
  <div><div class="row" style="margin-bottom:18px;flex-wrap:wrap"><h1>Sales</h1><span class="tag k">Today · ${SALES.length} bills</span><div class="sp"></div><button class="btn o">${ic('download')}Export</button></div>
   <div class="card" style="overflow:auto"><table class="tbl"><thead><tr><th>Order</th><th>Customer</th><th>Table</th><th>Payment</th><th>Time</th><th class="r">Items</th><th class="r">Amount</th></tr></thead>
   <tbody>${SALES.map(r => `<tr class="${r[0] === s[0] ? 'sel' : ''}" data-sale="${r[0]}" style="cursor:pointer"><td class="num"><b>#${r[0]}</b></td><td>${esc(r[1])}</td><td>${r[2]}</td><td>${r[5]}</td><td class="mut">${r[6]}</td><td class="r num">${r[4]}</td><td class="r num"><b>${money(r[3])}</b></td></tr>`).join('')}</tbody></table></div></div>
  <aside><div class="receipt"><div class="row"><h2>Receipt</h2><div class="sp"></div><button class="ib" title="Download">${ic('download')}</button><button class="ib" title="Print" data-act="print">${ic('print')}</button></div>
   <div style="text-align:center;margin:18px 0 14px"><b style="letter-spacing:.12em">AL BAIT GRILL</b><div class="mut sm">Jumeirah Beach Road, Dubai · TRN 100234567800003</div></div>
   <div class="row sm mut"><span>${esc(s[1])}</span><div class="sp"></div><span>Order #${s[0]}</span></div><div class="row sm mut" style="margin-bottom:10px"><span>10 Dec 2026 · ${s[6]}</span><div class="sp"></div><span>by ${o.staff || 'Ravi'}</span></div>
   <div class="rcpt">${o.lines.map(l => `<div class="ln"><span>${l.q} ${byId(l.id).n}</span><span class="num">${money(byId(l.id).p * l.q)}</span></div>`).join('')}<hr>
    <div class="ln mut"><span>Subtotal</span><span class="num">${money(sub)}</span></div><div class="ln mut"><span>Service + VAT 5%</span><span class="num">${money(s[3] - sub)}</span></div><hr>
    <div class="ln" style="font-weight:700;font-size:16px"><span>Total paid · ${s[5]}</span><span class="num">${money(s[3])}</span></div></div>
   <p class="mut sm" style="text-align:center;margin-top:16px">Thank you for dining with us</p></div></aside></div>`;
}

/* ---------- Office: people ---------- */
function staff() {
  return `<div class="row" style="margin-bottom:18px"><h1>People</h1><span class="tag k">${STAFF.length} staff</span><div class="sp"></div><button class="btn p">${ic('plus')}Add employee</button></div>
  <div class="staff">${STAFF.map(s => `<div class="card person"><div class="row"><span class="av t" style="width:56px;height:56px;border-radius:16px;font-size:17px;${s[4] === 'On shift' ? '' : 'background:var(--k4)'}">${s[2]}</span><div><b style="font-size:15px">${s[0]}</b><div class="sm mut">${s[1]}</div></div></div>
   <div class="row sm"><span class="tag ${s[4] === 'On shift' ? 'a' : 'k'}"><i></i>${s[4]}</span><div class="sp"></div><span class="mut">PIN ••••</span></div>
   <div class="row sm"><span class="mut">This week</span><div class="sp"></div><b>${[38, 42, 12, 40, 30, 44, 36, 41][STAFF.indexOf(s)]} h</b></div></div>`).join('')}</div>`;
}

/* ---------- Office: settings ---------- */
function settings() {
  const subs = [['business', 'Business', 'office'], ['receipt', 'Receipt', 'receipt'], ['payments', 'Payments', 'card'], ['tax', 'Tax and currency', 'tag']];
  const body = {
    business: `<div class="fgrid"><label class="f full">Restaurant name<input class="in" value="Al Bait Grill"></label><label class="f">Phone<input class="in" value="+971 4 345 6789"></label><label class="f">Email<input class="in" value="hello@albaitgrill.ae"></label><label class="f full">Address<input class="in" value="Jumeirah Beach Road, Dubai, UAE"></label><label class="f">Opening time<input class="in" value="11:00"></label><label class="f">Closing time<input class="in" value="01:00"></label></div>`,
    receipt: `<div class="fgrid"><label class="f full">Receipt header<textarea class="in" rows="3">AL BAIT GRILL
Jumeirah Beach Road, Dubai
TRN 100234567800003</textarea></label><label class="f full">Receipt footer<textarea class="in" rows="2">Thank you for dining with us</textarea></label><label class="f">Print copies<select class="in"><option>1</option><option>2</option></select></label><label class="f">Send by WhatsApp<select class="in"><option>Ask the guest</option><option>Always</option><option>Never</option></select></label></div>`,
    payments: `<div style="display:grid;gap:10px">${[['Card terminal', 'Network International · Terminal 1', true], ['Apple Pay and Google Pay', 'Through the card terminal', true], ['Cash drawer', 'Opens on cash sales only', true], ['Online orders', 'Talabat, Deliveroo, Careem, Jahez', true], ['Tips', 'Ask on the card terminal', false]].map(p => `<div class="row" style="padding:14px;border:1px solid var(--k1);border-radius:14px"><div style="flex:1"><b>${p[0]}</b><div class="sm mut">${p[1]}</div></div><button class="sw" role="switch" aria-checked="${p[2]}" data-flip></button></div>`).join('')}</div>`,
    tax: `<div class="fgrid"><label class="f">Currency<select class="in"><option>AED · UAE dirham</option><option>SAR · Saudi riyal</option><option>KWD · Kuwaiti dinar</option><option>QAR · Qatari riyal</option><option>INR · Indian rupee</option></select></label><label class="f">VAT rate<input class="in" value="5%"></label><label class="f">Service charge<input class="in" value="10% dine-in only"></label><label class="f">Tax registration number<input class="in" value="100234567800003"></label></div>`
  };
  return `<h1 style="margin-bottom:18px">Settings</h1><div class="sub"><nav class="subnav">${subs.map(([k, l, i]) => `<button data-set="${k}" aria-current="${S.setSub === k}">${ic(i)}${l}</button>`).join('')}</nav>
  <div class="card sec" style="padding:24px;display:grid;gap:20px;max-width:760px">${body[S.setSub]}<div class="row"><div class="sp"></div><button class="btn o">Cancel</button><button class="btn p" data-act="saveset">Save changes</button></div></div></div>`;
}

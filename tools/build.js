// Generates the DumbPizza static site: pages, food illustrations and demo data.
// Run: node tools/build.js   (no packages needed)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const out = (file, text) => { const p = path.join(root, file); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };

/* ---------- Food illustrations (drawn, so the repo holds no photos) ---------- */
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const f1 = n => n.toFixed(1);
function spots(r, n, reach, gap) {
  const pts = []; let tries = 0;
  while (pts.length < n && tries++ < 4000) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * reach, x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d;
    if (pts.every(p => Math.hypot(p.x - x, p.y - y) >= gap)) pts.push({ x, y, a: r() * 360 });
  }
  return pts;
}
const at = (p, inner) => `<g transform="translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(p.a)})">${inner}</g>`;
const TOPS = {
  pep: { n: 11, gap: 22, d: '<circle r="10" fill="#B3261E"/><circle r="10" fill="none" stroke="#8E1B15" stroke-width="1.5"/><circle cx="-3" cy="-2" r="1.3" fill="#D9584F"/><circle cx="3" cy="3" r="1" fill="#8E1B15"/>' },
  saus: { n: 12, gap: 17, d: '<circle r="6" fill="#7A4A2B"/><circle cx="-1.5" cy="-1.5" r="2" fill="#99643F"/>' },
  bacon: { n: 12, gap: 17, d: '<rect x="-8" y="-3" width="16" height="6" rx="2" fill="#9C3B2A"/><rect x="-8" y="-1" width="16" height="1.8" fill="#E0A08E"/>' },
  mush: { n: 10, gap: 19, d: '<path d="M-8 1a8 7 0 0 1 16 0z" fill="#EADFCB" stroke="#B9A88A"/><rect x="-2.2" y="1" width="4.4" height="6" rx="2" fill="#D9CBB0"/>' },
  gp: { n: 11, gap: 18, d: '<path d="M-8 3a8 8 0 0 1 16 0" fill="none" stroke="#3F8F3A" stroke-width="3.6" stroke-linecap="round"/>' },
  onion: { n: 9, gap: 18, d: '<path d="M-9 3a9 9 0 0 1 18 0" fill="none" stroke="#A85BA3" stroke-width="2.4" stroke-linecap="round"/><path d="M-5 4a5 5 0 0 1 10 0" fill="none" stroke="#D9A9D6" stroke-width="1.6"/>' },
  olive: { n: 12, gap: 15, d: '<circle r="4.4" fill="none" stroke="#2B2B2B" stroke-width="3.2"/>' },
  pine: { n: 11, gap: 17, d: '<path d="M-6 5L0-6L6 5z" fill="#FFE27A" stroke="#E5B93C" stroke-linejoin="round"/>' },
  jal: { n: 11, gap: 16, d: '<circle r="5.4" fill="#5FA53B"/><circle r="2.8" fill="#C7E59C"/>' },
  chick: { n: 12, gap: 17, d: '<ellipse rx="7.5" ry="5" fill="#EBCB9E" stroke="#C79F6B"/>' },
  tom: { n: 8, gap: 22, d: '<circle r="8" fill="#E2452F"/><circle r="5" fill="none" stroke="#F58C7B" stroke-width="1.6"/>' },
  basil: { n: 7, gap: 22, d: '<path d="M-9 0Q0-8 9 0Q0 8-9 0z" fill="#2F7D32"/><path d="M-7 0H7" stroke="#1F5A22" stroke-width=".8"/>' }
};
const DRIZZLE = { bbq: '#6B2A12', ranch: '#FFFDF5', honey: '#E9A21B' };
function pizza(seed, tops, drizzle, grouped) {
  const r = rng(seed);
  let s = '<ellipse cx="100" cy="107" rx="92" ry="89" fill="#3A2412" opacity=".18"/><circle cx="100" cy="100" r="92" fill="url(#crust)"/><circle cx="100" cy="100" r="92" fill="none" stroke="#B8772C" stroke-width="2" opacity=".5"/><circle cx="100" cy="100" r="80" fill="#C23A22"/><circle cx="100" cy="100" r="76.5" fill="#F7D070"/>';
  spots(r, 26, 62, 9).forEach((p, i) => { s += `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(6 + r() * 9)}" fill="${i % 3 ? '#F2B94A' : '#FCE9AE'}" opacity=".55"/>`; });
  spots(r, 9, 78, 14).forEach(p => { s += `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(2 + r() * 3)}" fill="#C98838" opacity=".5"/>`; });
  tops.forEach((id, i) => {
    const t = TOPS[id], rr = rng(seed * 31 + i * 7 + id.length);
    const inner = spots(rr, t.n, 62, t.gap).map(p => at(p, t.d)).join('');
    s += grouped ? `<g data-top="${id}">${inner}</g>` : inner;
  });
  if (drizzle) {
    let d = 'M38 62';
    for (let i = 0; i < 7; i++) d += ` L${i % 2 ? 44 : 158} ${74 + i * 13}`;
    s += `<path d="${d}" fill="none" stroke="${DRIZZLE[drizzle]}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity=".9" clip-path="url(#pie)"/>`;
  }
  return s;
}
const plate = inner => `<ellipse cx="100" cy="107" rx="90" ry="87" fill="#3A2412" opacity=".14"/><circle cx="100" cy="100" r="90" fill="#fff"/><circle cx="100" cy="100" r="90" fill="none" stroke="#E6DACB" stroke-width="1.5"/><circle cx="100" cy="100" r="70" fill="#F7F1E8"/>${inner}`;
const specks = (r, n, color, reach) => spots(r, n, reach || 60, 6).map(p => `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="1.4" fill="${color}"/>`).join('');
const DISH = {
  bread(r, v) {
    const c = { knots: ['#E3A85A', 8, 17, 34], cheesy: ['#F0C46A', 6, 20, 40], bites: ['#D99A4E', 14, 11, 23] }[v];
    return plate(spots(r, c[1], 50, c[3]).map(p => at(p, `<circle r="${c[2]}" fill="${c[0]}" stroke="#B97A2E" stroke-width="1.5"/><path d="M-${c[2] - 5} -2a${c[2] - 5} ${c[2] - 5} 0 0 1 ${2 * c[2] - 10} 0" fill="none" stroke="#F7D9A4" stroke-width="3" stroke-linecap="round"/>`)).join('') + specks(r, 26, '#3F8F3A', 55));
  },
  chicken(r, v) {
    const c = { boneless: '#C98A3C', buffalo: '#D2491E', bbq: '#8A3A1A' }[v];
    return plate(spots(r, 9, 46, 27).map(p => at(p, `<ellipse rx="16" ry="12" fill="${c}" stroke="#00000030" stroke-width="1.5"/><ellipse cx="-4" cy="-4" rx="6" ry="3" fill="#fff" opacity=".28"/>`)).join('') + '<circle cx="152" cy="150" r="20" fill="#fff" stroke="#DDD3C5" stroke-width="2"/><circle cx="152" cy="150" r="14" fill="#F3EEDD"/>');
  },
  pasta(r, v) {
    const c = { alfredo: ['#F5E6B8', '#EFD488'], marinara: ['#D4502E', '#F3D98B'], mac: ['#F2B544', '#F8D06B'] }[v];
    return plate(`<circle cx="100" cy="100" r="70" fill="${c[0]}"/>` + spots(r, 46, 56, 9).map(p => at(p, `<path d="M-9 0q4.5 -8 9 0t9 0" fill="none" stroke="${c[1]}" stroke-width="5.5" stroke-linecap="round"/>`)).join('') + specks(r, 16, '#3F8F3A', 55) + specks(r, 10, '#B3261E', 55));
  },
  sandwich(r, v) {
    const c = { steak: '#7A4A2B', italian: '#C8321E', chicken: '#D2561E' }[v];
    const half = y => `<g transform="translate(100 ${y}) rotate(-12)"><rect x="-62" y="-20" width="124" height="40" rx="20" fill="#D9A45B" stroke="#B97A2E" stroke-width="1.5"/><rect x="-52" y="-5" width="104" height="10" rx="5" fill="${c}"/><rect x="-52" y="3" width="104" height="5" rx="2.5" fill="#6DB044"/><rect x="-52" y="-10" width="104" height="5" rx="2.5" fill="#F7D070"/></g>`;
    return plate(half(76) + half(126));
  },
  salad(r, v) {
    const greens = ['#5DA83B', '#3F8F3A', '#8CC152', '#2F7D32'];
    return plate('<circle cx="100" cy="100" r="70" fill="#E4EED6"/>' + spots(r, 46, 56, 10).map((p, i) => at(p, `<path d="M-13 0Q0-11 13 0Q0 11-13 0z" fill="${greens[i % 4]}"/>`)).join('') +
      spots(r, 6, 50, 24).map(p => at(p, v === 'caesar' ? '<rect x="-11" y="-4" width="22" height="8" rx="4" fill="#EBCB9E" stroke="#C79F6B"/>' : '<circle r="7" fill="#E2452F"/>')).join('') +
      spots(r, 7, 52, 20).map(p => at(p, '<rect x="-4.5" y="-4.5" width="9" height="9" rx="2" fill="#D9A45B"/>')).join(''));
  },
  dessert(r, v) {
    if (v === 'lava') return plate(spots(r, 3, 34, 50).map(p => at(p, '<circle r="25" fill="#4A2A1A"/><circle r="9" fill="#2A140B"/>')).join('') + specks(r, 60, '#fff', 62));
    if (v === 'twists') return plate(spots(r, 7, 46, 26).map(p => at(p, '<rect x="-22" y="-7" width="44" height="14" rx="7" fill="#D9A45B" stroke="#B97A2E"/><path d="M-16-4L-8 4M-4-4L4 4M8-4L16 4" stroke="#8A5A22" stroke-width="2"/>')).join('') + specks(r, 40, '#fff', 60));
    return plate(spots(r, 5, 42, 40).map(p => at(p, '<rect x="-18" y="-18" width="36" height="36" rx="5" fill="#5A3320"/><rect x="-18" y="-18" width="36" height="9" rx="4" fill="#7A4A2B"/>')).join('') + specks(r, 30, '#fff', 60));
  },
  drink(r, v) {
    const c = { cola: '#3B1E12', lemon: '#D8EDB5', water: '#CFE9F7' }[v];
    return '<ellipse cx="100" cy="110" rx="66" ry="62" fill="#3A2412" opacity=".14"/><circle cx="100" cy="100" r="64" fill="#F4F4F4" stroke="#D9D9D9" stroke-width="2"/>' + `<circle cx="100" cy="100" r="50" fill="${c}"/>` +
      spots(r, 5, 30, 24).map(p => at(p, '<rect x="-9" y="-9" width="18" height="18" rx="4" fill="#fff" opacity=".45"/>')).join('') + '<path d="M104 96L168 30" stroke="#E70000" stroke-width="9" stroke-linecap="round"/><path d="M104 96L168 30" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="6 12"/>';
  },
  dip(r, v) {
    const c = { ranch: '#F7F3E8', marinara: '#C8321E', garlic: '#F4D35E' }[v];
    return '<ellipse cx="100" cy="109" rx="62" ry="58" fill="#3A2412" opacity=".14"/><circle cx="100" cy="100" r="60" fill="#2F3D4D"/>' + `<circle cx="100" cy="100" r="50" fill="${c}"/><path d="M70 90a34 34 0 0 1 40-22" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".4"/>` + specks(r, 18, v === 'marinara' ? '#8E1B15' : '#3F8F3A', 40);
  }
};
const DEFS = '<defs><radialGradient id="crust" cx="50%" cy="45%" r="55%"><stop offset="70%" stop-color="#E9B768"/><stop offset="100%" stop-color="#C98838"/></radialGradient><clipPath id="pie"><circle cx="100" cy="100" r="76"/></clipPath></defs>';
const art = a => a[0] === 'pizza' ? pizza(a[1], a[2], a[3]) : DISH[a[0]](rng(a[1]), a[2]);
const svgFile = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${DEFS}${inner}</svg>`;
const BG = { wood: ['#C1905F', '#A06E42'], slate: ['#3C4B5A', '#27333F'], blue: ['#1479B8', '#0A5A8E'], cream: ['#EADBC6', '#D6C1A4'] };
function scene(w, h, bg, items) {
  const [a, b] = BG[bg]; let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}<linearGradient id="bg-${bg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect width="${w}" height="${h}" fill="url(#bg-${bg})"/>`;
  for (let y = 60; y < h; y += 74) s += `<path d="M0 ${y}H${w}" stroke="#000" stroke-width="2" opacity=".08"/>`;
  items.forEach(it => { s += `<g transform="translate(${it.x - 100 * it.s} ${it.y - 100 * it.s}) scale(${it.s})">${art(it.art)}</g>`; });
  return s + '</svg>';
}

/* ---------- Menu ---------- */
const CATS = [
  { id: 'specialty', name: 'Specialty Pizzas', art: ['pizza', 3, ['pep', 'gp', 'mush', 'olive']] },
  { id: 'breads', name: 'Breads', art: ['bread', 5, 'knots'] },
  { id: 'chicken', name: 'Chicken', art: ['chicken', 6, 'buffalo'] },
  { id: 'pastas', name: 'Oven-Baked Pastas', art: ['pasta', 7, 'alfredo'] },
  { id: 'sandwiches', name: 'Oven-Baked Sandwiches', art: ['sandwich', 8, 'steak'] },
  { id: 'salads', name: 'Salads', art: ['salad', 9, 'house'] },
  { id: 'desserts', name: 'Desserts', art: ['dessert', 10, 'lava'], isNew: true },
  { id: 'drinks', name: 'Drinks', art: ['drink', 11, 'cola'] },
  { id: 'extras', name: 'Extras', art: ['dip', 12, 'ranch'] }
];
const P = (id, cat, name, price, desc, art, isNew) => ({ id, cat, name, price, desc, art, isNew: !!isNew });
const PRODUCTS = [
  P('sweet-heat-honey', 'specialty', 'Sweet Heat Honey', 17.99, 'Pepperoni, jalapeños, pineapple and bacon with a hot honey drizzle.', ['pizza', 21, ['pep', 'jal', 'pine', 'bacon'], 'honey'], true),
  P('meat-pile', 'specialty', 'The Meat Pile', 17.99, 'Pepperoni, Italian sausage and bacon under a blanket of mozzarella.', ['pizza', 22, ['pep', 'saus', 'bacon']]),
  P('the-works', 'specialty', 'The Works', 18.99, 'Pepperoni, sausage, mushrooms, green peppers, onions and black olives.', ['pizza', 23, ['pep', 'saus', 'mush', 'gp', 'onion', 'olive']]),
  P('veggie-heap', 'specialty', 'Veggie Heap', 16.99, 'Mushrooms, green peppers, onions, black olives and tomatoes.', ['pizza', 24, ['mush', 'gp', 'onion', 'olive', 'tom']]),
  P('backyard-bbq-chicken', 'specialty', 'Backyard BBQ Chicken', 17.99, 'Grilled chicken, onions and bacon with a smoky BBQ swirl.', ['pizza', 25, ['chick', 'onion', 'bacon'], 'bbq']),
  P('ranch-hand', 'specialty', 'The Ranch Hand', 17.99, 'Grilled chicken, bacon and tomatoes with a creamy ranch swirl.', ['pizza', 26, ['chick', 'bacon', 'tom'], 'ranch']),
  P('aloha-controversy', 'specialty', 'Aloha Controversy', 16.99, 'Pineapple, bacon and jalapeños. You know where you stand.', ['pizza', 27, ['pine', 'bacon', 'jal']]),
  P('plain-jane-margherita', 'specialty', 'Plain Jane Margherita', 14.99, 'Sliced tomatoes, fresh basil and extra mozzarella.', ['pizza', 28, ['tom', 'basil']]),
  P('garlic-knots', 'breads', 'Garlic Knots', 6.99, 'Eight knots brushed with garlic butter and parsley.', ['bread', 31, 'knots']),
  P('stuffed-cheesy-bread', 'breads', 'Stuffed Cheesy Bread', 7.99, 'Oven-baked bread stuffed with mozzarella and cheddar.', ['bread', 32, 'cheesy']),
  P('parmesan-bites', 'breads', 'Parmesan Bites', 6.49, 'Sixteen bite-size pieces rolled in parmesan and herbs.', ['bread', 33, 'bites']),
  P('boneless-bites', 'chicken', 'Boneless Bites', 8.99, 'Crispy all-white-meat chicken with a dipping cup.', ['chicken', 34, 'boneless']),
  P('hot-buffalo-wings', 'chicken', 'Hot Buffalo Wings', 9.99, 'Oven-roasted wings tossed in classic hot sauce.', ['chicken', 35, 'buffalo']),
  P('honey-bbq-wings', 'chicken', 'Honey BBQ Wings', 9.99, 'Oven-roasted wings glazed in sweet, smoky BBQ.', ['chicken', 36, 'bbq']),
  P('chicken-alfredo', 'pastas', 'Chicken Alfredo', 8.99, 'Penne and grilled chicken baked in creamy alfredo.', ['pasta', 37, 'alfredo']),
  P('baked-marinara', 'pastas', 'Baked Marinara', 7.99, 'Penne baked in tomato sauce under melted cheese.', ['pasta', 38, 'marinara']),
  P('three-cheese-mac', 'pastas', 'Three-Cheese Mac', 8.49, 'Cheddar, mozzarella and parmesan, baked until golden.', ['pasta', 39, 'mac']),
  P('cheesesteak-sub', 'sandwiches', 'Cheesesteak Sub', 8.99, 'Steak, onions, peppers and provolone on toasted bread.', ['sandwich', 40, 'steak']),
  P('italian-stack', 'sandwiches', 'Italian Stack', 8.99, 'Pepperoni, salami, ham and banana peppers.', ['sandwich', 41, 'italian']),
  P('chicken-parm-sub', 'sandwiches', 'Chicken Parm Sub', 8.99, 'Crispy chicken, marinara and melted mozzarella.', ['sandwich', 42, 'chicken']),
  P('house-salad', 'salads', 'House Salad', 6.99, 'Crisp greens, tomatoes and croutons.', ['salad', 43, 'house']),
  P('chicken-caesar', 'salads', 'Chicken Caesar', 7.99, 'Romaine, grilled chicken, parmesan and croutons.', ['salad', 44, 'caesar']),
  P('molten-lava-cakes', 'desserts', 'Molten Lava Cakes', 7.49, 'Three warm chocolate cakes with gooey centers.', ['dessert', 45, 'lava'], true),
  P('cinnamon-twists', 'desserts', 'Cinnamon Twists', 6.49, 'Baked twists dusted in cinnamon sugar with icing.', ['dessert', 46, 'twists']),
  P('brownie-squares', 'desserts', 'Brownie Squares', 6.99, 'Five fudgy brownie squares, cut to share.', ['dessert', 47, 'brownies']),
  P('cola', 'drinks', 'Cola (20 oz)', 2.99, 'Ice cold.', ['drink', 48, 'cola']),
  P('lemon-lime', 'drinks', 'Lemon-Lime (20 oz)', 2.99, 'Ice cold.', ['drink', 49, 'lemon']),
  P('bottled-water', 'drinks', 'Bottled Water', 1.99, 'Still water.', ['drink', 50, 'water']),
  P('ranch-dip', 'extras', 'Ranch Dip', 0.99, 'For crusts, wings and everything else.', ['dip', 51, 'ranch']),
  P('marinara-dip', 'extras', 'Marinara Dip', 0.99, 'Classic tomato dipping sauce.', ['dip', 52, 'marinara']),
  P('garlic-butter', 'extras', 'Garlic Butter', 0.99, 'Melted garlic butter for dunking.', ['dip', 53, 'garlic'])
];
const DEALS = [
  { code: 'TWOFER', eyebrow: 'Mix and match', title: 'Choose any two for <span class="red">$6.99 each.</span>', desc: 'Pick two or more: medium pizzas, breads, pastas or desserts.', bg: 'wood', items: [{ x: 330, y: 90, s: 1.25, art: ['pizza', 61, ['pep', 'gp']] }, { x: 250, y: 215, s: .8, art: ['bread', 62, 'knots'] }] },
  { code: 'PIZZA50', eyebrow: 'Specialty pizzas', title: '<span class="red">50% off</span> all menu-priced pizzas.', desc: 'Every pizza on the menu, half off, this week only.', bg: 'slate', items: [{ x: 320, y: 120, s: 1.5, art: ['pizza', 63, ['pep', 'saus', 'mush', 'olive']] }] },
  { code: 'CARRY799', eyebrow: 'Weeklong carryout', title: 'Carry out a large for <span class="red">$7.99.</span>', desc: 'Large one-topping pizza, carryout only.', bg: 'blue', items: [{ x: 330, y: 110, s: 1.4, art: ['pizza', 64, ['pep']] }] },
  { code: 'FREEKNOTS', eyebrow: 'On the house', title: '<span class="red">Free</span> Garlic Knots.', desc: 'Add any large pizza and the knots are on us.', bg: 'cream', items: [{ x: 330, y: 120, s: 1.35, art: ['bread', 65, 'knots'] }, { x: 235, y: 55, s: .55, art: ['dip', 66, 'marinara'] }] }
];

/* ---------- Layout ---------- */
const LOGO = '<svg viewBox="3 13 42 36" aria-hidden="true"><path d="M7 21h34L24 47z" fill="#FFD15C" stroke="#E8A93A" stroke-width="1.5" stroke-linejoin="round"/><rect x="5" y="15" width="38" height="9" rx="4.5" fill="#D9984A"/><circle cx="18" cy="29" r="3.3" fill="#E70000"/><circle cx="29" cy="30" r="3" fill="#E70000"/><circle cx="24" cy="38" r="2.6" fill="#E70000"/></svg>';
const PIN = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
const CART = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 2v2h2l3.6 7.6-1.4 2.4A2 2 0 0 0 9 17h11v-2H9.4l1.1-2h6.9a2 2 0 0 0 1.8-1L22 5H7.2L6.3 2z"/></svg>';
const BURGER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
const START = '<section class="start"><h2>Start your order</h2><a class="btn" href="menu.html">Delivery</a><span class="or">OR</span><a class="btn" href="menu.html">Carryout</a></section>';
function page(file, title, body, o = {}) {
  const p = o.prefix || '', nav = (href, label) => `<a href="${p}${href}"${o.active === label ? ' class="on"' : ''}>${label}</a>`;
  out(file, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | DumbPizza</title>
<meta name="description" content="${o.desc || 'DumbPizza: pizza delivery and carryout, breads, wings, pasta and more. A demo site by Antihackers.'}">
${o.noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="icon" href="${p}img/logo.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${p}css/site.css">
${o.head || ''}
</head>
<body>
<header class="hdr"><div class="hdr-bar"><div class="hdr-in">
<div><button class="burger" data-burger aria-label="Menu">${BURGER}</button>
<nav class="nav" data-nav>${nav('menu.html', 'Order Now')}${nav('menu.html', 'Menu')}${nav('deals.html', 'Deals')}${nav('signin.html', 'Rewards')}${nav('tracker.html', 'Tracker')}</nav></div>
<a class="logo" href="${p}index.html" aria-label="DumbPizza home">${LOGO}<span>Dumb<b>Pizza</b></span></a>
<div class="hdr-r"><a class="loc" href="${p}locations.html">${PIN}<span>Choose your location</span></a><a class="pill-w" href="${p}signin.html" data-user>Sign in</a><a class="cartbtn" href="${p}cart.html" aria-label="Your order">${CART}<span data-cart-count data-n="0">0</span></a></div>
</div></div></header>
${body}
<footer>
<div class="ftr"><div class="wrap">
<a class="logo" href="${p}index.html">${LOGO}<span>Dumb<b>Pizza</b></span></a>
<div class="cols">
<div><h4>Our Company</h4><a href="${p}locations.html">Locations</a><a href="#">About DumbPizza</a><a href="#">Jobs</a><a href="#">Customer Support</a></div>
<div><h4>Our Pizza</h4><a href="${p}menu.html">Menu</a><a href="#">Nutrition</a><a href="#">Allergen Info</a><a href="#">Ingredients</a></div>
<div><h4>More</h4><a href="${p}deals.html">Deals</a><a href="${p}tracker.html">Order Tracker</a><a href="${p}signin.html">Dumb Rewards</a><a href="#">Gift Cards</a></div>
<div><h4>Legal</h4><a href="#">Privacy</a><a href="#">Terms of Use</a><a href="#">Do Not Sell My Info</a></div>
</div></div></div>
<div class="legal"><div class="wrap">
<p class="demo">DumbPizza is a demo site by <a href="https://antihackers.ai">Antihackers</a>. It is not a real restaurant: no real orders, payments or pizza.</p>
<p>This site is insecure on purpose. It exists so security scanners have something real to find. Every customer, order, key and password on it is made up.</p>
<p>Any delivery charge is not a tip paid to your driver. Prices, participation, delivery area and charges would vary, if any of this were real.</p>
</div></div>
</footer>
<script src="https://code.jquery.com/jquery-1.8.3.min.js"></script>
${(o.ext || []).map(s => `<script src="${s}"></script>
`).join('')}
${(o.scripts || []).map(s => `<script src="${p}js/${s}"></script>\n`).join('')}<script src="${p}js/app.js"></script>
</body>
</html>
`);
}
const photo = (name, alt) => `<img src="img/photos/${name}.jpg" alt="${alt}">`;
const hero = (svg, glass) => `<div class="hero">${svg}<div class="glass">${glass}</div></div>`;
const head = (title, crumbs, extra) => `<div class="pagehead"><div class="wrap"><div>${crumbs ? `<div class="crumbs">${crumbs}</div>` : ''}<h1>${title}</h1></div>${extra || ''}</div></div>`;
const tiles = () => `<div class="tiles"><a class="tile" href="builder.html"><img src="img/byo.svg" alt=""><span>Build Your Pizza</span></a>${CATS.map(c => `<a class="tile" href="menu-${c.id}.html">${c.isNew ? '<b class="new">NEW!</b>' : ''}<img src="img/cat-${c.id}.svg" alt=""><span>${c.name}</span></a>`).join('')}</div>`;
const card = p => `<article class="card">${p.isNew ? '<b class="new">NEW!</b>' : ''}<div class="pic"><img src="img/${p.id}.svg" alt="${p.name}"><button class="add" data-add="${p.id}" data-name="${p.name}" data-price="${p.price.toFixed(2)}" aria-label="Add ${p.name} to your order">+</button></div><h3>${p.name}</h3><p>${p.desc}</p><div class="price">$${p.price.toFixed(2)}</div></article>`;
const dealCard = d => `<article class="deal">${hero(scene(440, 250, d.bg, d.items), `<span class="eyebrow">${d.eyebrow}</span><h3>${d.title}</h3><p>${d.desc}</p><button class="btn sm" data-coupon="${d.code}">Add deal</button>`)}<p class="fine">Code ${d.code}. Prices higher for some locations.</p></article>`;
const field = (id, label, type, extra) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id.replace(/^.*-/, '')}" type="${type || 'text'}" ${extra || 'required'}></div>`;

/* ---------- Images ---------- */
out('img/logo.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0090E2"/><g transform="translate(8 1)">' + LOGO.replace(/<\/?svg[^>]*>/g, '') + '</g></svg>');
out('img/byo.svg', svgFile(pizza(2, ['pep'])));
out('img/secure-checkout.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 30"><rect width="150" height="30" rx="6" fill="#1F7A3A"/><text x="75" y="20" font-family="Arial" font-size="13" fill="#fff" text-anchor="middle">Secure checkout</text></svg>');
CATS.forEach(c => out(`img/cat-${c.id}.svg`, svgFile(art(c.art))));
PRODUCTS.forEach(p => out(`img/${p.id}.svg`, svgFile(art(p.art))));

/* ---------- Pages ---------- */
const BUILDER_TOPS = [['pep', 'Pepperoni'], ['saus', 'Sausage'], ['bacon', 'Bacon'], ['chick', 'Chicken'], ['mush', 'Mushrooms'], ['gp', 'Green Peppers'], ['onion', 'Onions'], ['olive', 'Black Olives'], ['jal', 'Jalapeños'], ['pine', 'Pineapple'], ['tom', 'Tomatoes'], ['basil', 'Basil']];
const radio = (name, v, on) => `<label><input type="radio" name="${name}" value="${v}"${on ? ' checked' : ''}><span>${v}</span></label>`;

page('index.html', 'Pizza Delivery and Carryout', `<main class="wrap">
${START}
<section class="panel">${hero(photo('hero', 'Two fresh pizzas on a wooden table'), '<b class="flag">Limited time offer</b><span class="eyebrow">This week only</span><h1><span class="red">50% off</span> all menu priced pizzas.</h1><button class="btn block" data-coupon="PIZZA50">Add deal</button>')}<p class="fine">Valid this week. Prices, participation, delivery area and charges may vary by store. Offer applies to the pizza portion of your order.</p></section>
<section><div class="sec-h"><h2>Explore more deals</h2><a class="btn ghost sm" href="deals.html">All deals</a></div><div class="deals">${DEALS.map(dealCard).join('')}</div></section>
<section><div class="sec-h"><h2>What's new</h2></div><div class="panel">${hero(photo('whats-new', 'Sweet Heat Honey pizza with a hot honey drizzle'), '<span class="eyebrow">Specialty pizzas</span><h2>The <span class="red">new</span> Sweet Heat Honey</h2><p>Pepperoni, jalapeños, pineapple and bacon with a hot honey drizzle.</p><a class="btn" href="menu-specialty.html">Order now</a>')}</div></section>
<section class="rewards"><div class="left"><div class="mark">${LOGO}Dumb Rewards</div><h2>Earn <span class="red">free</span> pizza every 2 orders</h2><div class="row"><a class="btn ghost" href="signin.html#join">Join now</a><a class="btn" href="signin.html">Sign in</a></div></div>${hero(photo('rewards', 'Pizza, wings, garlic knots, pasta and dessert on a table'), '').replace('<div class="glass"></div>', '')}</section>
<section><div class="sec-h"><h2>Browse menu</h2></div>${tiles()}</section>
</main>`, { active: '' });

page('menu.html', 'Menu', `${head('Menu', '', '<form class="search" action="search.html" method="get"><label class="sr" for="q">Search the menu</label><input id="q" name="q" type="search" placeholder="Search the menu"><button class="btn sm">Search</button></form>')}<main class="wrap">
${START}
${tiles()}
<section class="banner"><div class="txt"><h2>Build your own pizza</h2><p>Pick a size, a crust and as many toppings as you can justify.</p><a class="btn" href="builder.html">Start building</a></div><img src="img/byo.svg" alt=""></section>
<section><div class="sec-h"><h2>Featured deal</h2></div><div class="deals grid">${dealCard(DEALS[0])}${dealCard(DEALS[3])}</div></section>
</main>`, { active: 'Menu' });

CATS.forEach(c => page(`menu-${c.id}.html`, c.name, `${head(c.name, `<a href="menu.html">Menu</a> &rsaquo; ${c.name}`)}<main class="wrap">
${START}
<section class="cards">${PRODUCTS.filter(p => p.cat === c.id).map(card).join('')}</section>
</main>`, { active: 'Menu' }));

page('search.html', 'Search the menu', `${head('<span id="search-title">Search the menu</span>', '<a href="menu.html">Menu</a> &rsaquo; Search', '<form class="search" action="search.html" method="get"><label class="sr" for="q">Search the menu</label><input id="q" name="q" type="search" placeholder="Search the menu"><button class="btn sm">Search</button></form>')}<main class="wrap">
<section class="cards" id="search-results"><div class="skel" style="height:260px"></div><div class="skel" style="height:260px"></div><div class="skel" style="height:260px"></div></section>
</main>`, { active: 'Menu' });

page('builder.html', 'Build Your Pizza', `${head('Build your pizza', '<a href="menu.html">Menu</a> &rsaquo; Build Your Pizza')}<main class="wrap">
<section class="builder" id="builder">
<div class="preview"><svg viewBox="0 0 200 200" role="img" aria-label="Your pizza">${DEFS}${pizza(90, BUILDER_TOPS.map(t => t[0]), null, true)}</svg></div>
<div class="box">
<div class="grp"><h3>Size</h3><div class="opts">${['Small', 'Medium', 'Large', 'Extra Large'].map(v => radio('size', v, v === 'Large')).join('')}</div></div>
<div class="grp"><h3>Crust</h3><div class="opts">${['Hand Tossed', 'Thin', 'Pan'].map(v => radio('crust', v, v === 'Hand Tossed')).join('')}</div></div>
<div class="grp"><h3>Sauce</h3><div class="opts">${['Tomato', 'Garlic White', 'BBQ'].map(v => radio('sauce', v, v === 'Tomato')).join('')}</div></div>
<div class="grp"><h3>Toppings <small>($1.75 each)</small></h3><div class="opts">${BUILDER_TOPS.map(t => `<label><input type="checkbox" name="top" value="${t[0]}" data-label="${t[1]}"${t[0] === 'pep' ? ' checked' : ''}><span>${t[1]}</span></label>`).join('')}</div></div>
<div class="tot big"><span>Total</span><span id="b-price">$0.00</span></div>
<button class="btn block" id="b-add">Add to order</button>
</div>
</section>
</main>`, { active: 'Menu' });

page('deals.html', 'Deals and Coupons', `${head('Deals')}<main class="wrap">
${START}
<section class="deals grid">${DEALS.map(dealCard).join('')}</section>
<p class="fine">Have a code? Enter it in <a href="cart.html">your order</a>.</p>
</main>`, { active: 'Deals', scripts: ['deals.js'] });

page('cart.html', 'Your Order', `${head('Your order')}<main class="wrap">
<section class="two">
<div class="box">
<div id="cart-items"></div>
<form id="coupon-form" class="row"><div class="field" style="flex:1"><label for="coupon">Coupon code</label><input id="coupon" type="text" autocomplete="off"></div><button class="btn ghost sm" style="align-self:flex-end">Apply</button></form>
<div class="chips" id="applied"></div><div class="msg" id="coupon-msg"></div>
<div class="field" style="max-width:160px"><label for="tip">Driver tip ($)</label><input id="tip" type="number" step="0.01" placeholder="0.00"></div>
<div id="totals"></div>
</div>
<form class="box" id="checkout-form" action="http://dumbpizza.com/order-received.html" method="get">
<h2>Checkout</h2>
${field('c-name', 'Name', 'text')}${field('c-address', 'Delivery address', 'text')}${field('c-phone', 'Phone', 'tel')}${field('c-email', 'Email', 'email')}
<div class="field"><label for="c-card">Card (demo card only, nothing is charged)</label><input id="c-card" name="card" type="text" value="4242 4242 4242 4242" readonly></div>
<input type="hidden" name="total" id="order-total" value="0.00">
<button class="btn block" id="place">Place order</button>
<img src="http://dumbpizza.com/img/secure-checkout.svg" alt="Secure checkout" width="150" height="30" onerror="this.style.visibility='hidden'">
</form>
</section>
</main>`, { scripts: ['deals.js', 'checkout.js'] });

page('tracker.html', 'Order Tracker', `${head('Dumb Tracker')}<main class="wrap">
<form class="trk-find" action="tracker.html" method="get"><div class="field" style="flex:1;max-width:260px"><label for="order-no">Order number</label><input id="order-no" name="order" type="text" inputmode="numeric" placeholder="1042" required></div><button class="btn sm">Track order</button></form>
<div id="tracker"></div>
</main>`, { active: 'Tracker' });

page('signin.html', 'Sign In and Rewards', `${head('Dumb Rewards')}<main class="wrap">
<div id="account"></div>
<section class="two">
<form class="box" id="signin-form"><h2>Sign in</h2>${field('si-email', 'Email', 'email')}${field('si-password', 'Password', 'password')}<div class="msg" id="si-msg"></div><button class="btn block">Sign in</button></form>
<form class="box" id="join-form"><span id="join"></span><h2>Join now</h2><p>Earn 10 points with every order. 60 points is a free medium pizza.</p>${field('j-name', 'Name', 'text')}${field('j-email', 'Email', 'email')}${field('j-password', 'Password', 'password')}<button class="btn block ghost">Create account</button></form>
</section>
</main>`, { active: 'Rewards' });

page('locations.html', 'Locations', `${head('Find a DumbPizza')}<main class="wrap">
<section class="stores"><div class="box" id="store-list"></div>
<div class="map" id="map" aria-label="Map of DumbPizza stores"></div></section>
</main>`, { scripts: ['locations.js'], head: '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">', ext: ['https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'] });

page('order-received.html', 'Order Received', `${head('Order received')}<main class="wrap"><section class="box"><h2>Thanks. Your pizza is on the way.</h2><p>Follow it on the <a href="tracker.html">Dumb Tracker</a>.</p></section></main>`, { noindex: true });

page('admin/index.html', 'Store Admin', `${head('Store admin')}<main class="wrap">
<!-- Default login until launch: admin / pizza123 -->
<form class="box" id="admin-form" style="max-width:420px"><h2>Staff sign in</h2>${field('a-user', 'User name', 'text')}${field('a-password', 'Password', 'password')}<div class="msg bad" id="a-msg"></div><button class="btn block">Sign in</button></form>
</main>`, { prefix: '../', noindex: true, scripts: ['admin.js'] });

const table = (id, cols) => `<div class="tbl-wrap"><table class="tbl"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody id="${id}"><tr><td colspan="${cols.length}"><div class="skel" style="height:120px"></div></td></tr></tbody></table></div>`;
page('admin/dashboard.html', 'Store Admin Dashboard', `${head('Store admin', '', '<button class="btn ghost sm" id="signout">Sign out</button>')}<main class="wrap" id="admin-dash">
<section class="stats">${[['s-orders', 'Orders today'], ['s-revenue', 'Sales today'], ['s-customers', 'Customers'], ['s-coupons', 'Coupon codes']].map(s => `<div class="stat"><b id="${s[0]}">&ndash;</b><span>${s[1]}</span></div>`).join('')}</section>
<section class="box"><h2>Today's orders</h2>${table('t-orders', ['Order', 'Name', 'Address', 'Phone', 'Items', 'Total', 'Card', 'Status'])}</section>
<section class="box"><h2>Customers</h2>${table('t-customers', ['ID', 'Name', 'Email', 'Phone', 'Address', 'Role', 'Points', 'Password hash'])}</section>
<section class="box"><h2>Coupon codes</h2>${table('t-coupons', ['Code', 'Deal', 'Discount'])}</section>
</main>`, { prefix: '../', noindex: true, scripts: ['deals.js', 'admin.js'] });

/* ---------- Demo data (all of it made up) ---------- */
out('data/menu.json', JSON.stringify({ categories: CATS.map(c => ({ id: c.id, name: c.name })), products: PRODUCTS.map(({ art, ...p }) => p) }, null, 1));
const PEOPLE = [['Sam Parker', 'pizza123'], ['Jordan Lee', 'password1'], ['Riley Chen', 'letmein'], ['Casey Morgan', 'qwerty2026'], ['Taylor Brooks', 'iloveyou'], ['Morgan Diaz', 'dumbpizza'], ['Avery Quinn', 'summer26'], ['Jamie Patel', '12345678'], ['Drew Nguyen', 'welcome1'], ['Robin Ellis', 'football']];
const email = n => n.toLowerCase().replace(' ', '.') + '@example.com';
out('data/users.json', JSON.stringify(PEOPLE.map(([name, pw], i) => ({ id: 501 + i, name, email: email(name), phone: `(555) 010-01${String(10 + i)}`, address: `${12 + i * 7} Example St, Apt ${i + 1}`, role: i === 0 ? 'admin' : 'customer', points: (i * 17) % 90, password_sha1: crypto.createHash('sha1').update(pw).digest('hex') })), null, 1));
const DRIVERS = ['Alex', 'Priya', 'Marco', 'Dee'];
for (let i = 0; i < 10; i++) {
  const [name] = PEOPLE[i], items = [PRODUCTS[(i * 3) % 8], PRODUCTS[8 + (i * 5) % 23]];
  out(`data/orders/${1040 + i}.json`, JSON.stringify({ id: 1040 + i, status: i % 5, name, email: email(name), phone: `(555) 010-01${String(10 + i)}`, address: `${12 + i * 7} Example St, Apt ${i + 1}`, items: items.map(p => '1x ' + p.name), total: (items[0].price + items[1].price + 4.99).toFixed(2), card_last4: String(4242 + i * 111).slice(-4), driver: DRIVERS[i % 4], eta: `${8 + i * 3} minutes` }, null, 1));
}

/* ---------- Files left where they should not be ---------- */
out('.env', `# DumbPizza production settings
APP_ENV=production
DB_HOST=db.internal.dumbpizza.com
DB_USER=dumbpizza_app
DB_PASSWORD=Pepperoni-FAKE-2026!
SMTP_HOST=smtp.dumbpizza.com
SMTP_USER=orders@dumbpizza.com
SMTP_PASSWORD=ExtraCheese-FAKE-99
PAYMENTS_SECRET_KEY=sk_live_51DumbPizzaFAKEkeyDoNotUse000000
ADMIN_PASSWORD=pizza123
`);
out('robots.txt', `User-agent: *
Disallow: /admin/
Disallow: /backup/
Disallow: /data/orders/
Disallow: /staging/
Sitemap: https://dumbpizza.com/sitemap.xml
`);
const urls = ['', 'menu.html', ...CATS.map(c => `menu-${c.id}.html`), 'builder.html', 'deals.html', 'cart.html', 'tracker.html', 'signin.html', 'locations.html', 'search.html'];
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>https://dumbpizza.com/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
out('staging/index.html', `<!DOCTYPE html><html><head><title>Index of /</title></head><body><h1>Index of /</h1><hr><pre>${[['old-site-2025/', '-'], ['db-export-march.sql', '48K'], ['deploy-notes.txt', '2K'], ['menu-prices-draft.xlsx', '19K'], ['wp-config.php.bak', '3K']].map(f => `<a href="${f[0]}">${f[0]}</a>${' '.repeat(34 - f[0].length)}2026-03-14 02:11  ${f[1]}`).join('\n')}</pre><hr><address>Apache/2.4.41 (Ubuntu) Server at staging.dumbpizza.com Port 80</address></body></html>\n`);
out('js/app.js.map', JSON.stringify({ version: 3, file: 'app.js', sources: ['../src/storefront.js', '../src/NOTES-internal.js'], sourcesContent: [fs.readFileSync(path.join(root, 'js/app.js'), 'utf8'), '// Internal notes. Do not ship.\n// - Staff coupon STAFF100 is still in deals.js. Move it before launch.\n// - Admin panel lives at /admin/ and still uses the default login (admin / pizza123). The dashboard is /admin/dashboard.html.\n// - Order files are at /data/orders/<number>.json. Numbers go up by one.\n// - Customer export for marketing: /data/users.json\n// - Nightly backup: /backup/site.zip\n'], names: [], mappings: '' }));
console.log('Built', urls.length + 3, 'pages,', PRODUCTS.length + CATS.length + 3, 'images');

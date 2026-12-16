/**
 * Demo dataset for the prototype.
 * Shaped exactly like what a real API would return, so swapping this for
 * live network calls later is a contained change.
 */
import { startOfDay } from '../lib/format.js';

export const SEED_SHOPS = [
  {
    id: 'ikeja',
    name: 'Sultan Gadgets — Ikeja',
    location: 'Computer Village, Lagos',
  },
  {
    id: 'yaba',
    name: 'Sultan Gadgets — Yaba',
    location: 'Yaba, Lagos',
  },
];

export const SEED_USERS = [
  {
    id: 'usr_grace',
    name: 'Grace Adeniyi',
    username: 'grace',
    password: 'daftari',
    role: 'admin',
    shopId: 'ikeja',
    phone: '0803 000 1111',
    avatar: 'admin1.webp',
    active: true,
  },
  {
    id: 'usr_tunde',
    name: 'Tunde Balogun',
    username: 'tunde',
    password: 'daftari',
    role: 'admin',
    shopId: 'yaba',
    phone: '0805 888 9999',
    avatar: 'admin2.webp',
    active: true,
  },
  {
    id: 'usr_blessing',
    name: 'Blessing Okoro',
    username: 'blessing',
    password: 'daftari',
    role: 'sales',
    shopId: 'ikeja',
    phone: '0806 222 3333',
    avatar: 'salesperson1.webp',
    active: true,
  },
  {
    id: 'usr_aisha',
    name: 'Aisha Bello',
    username: 'aisha',
    password: 'daftari',
    role: 'sales',
    shopId: 'ikeja',
    phone: '0807 444 5555',
    avatar: 'salesperson2.webp',
    active: true,
  },
  {
    id: 'usr_chidi',
    name: 'Chidinma Obi',
    username: 'chidinma',
    password: 'daftari',
    role: 'sales',
    shopId: 'yaba',
    phone: '0809 666 7777',
    avatar: 'salesperson3.webp',
    active: true,
  },
];

export const SEED_ITEMS = [
  // ---- Ikeja ----
  { id: 'itm_ip13', shopId: 'ikeja', name: 'iPhone 13 128GB', category: 'phones', sku: 'APL-13-128', cost: 620000, price: 685000, qty: 3, image: 'iphone13_compressed.webp' },
  { id: 'itm_ip11', shopId: 'ikeja', name: 'iPhone 11 64GB', category: 'phones', sku: 'APL-11-64', cost: 340000, price: 385000, qty: 2, image: 'iphone11_compressed.webp' },
  { id: 'itm_spark20', shopId: 'ikeja', name: 'Tecno Spark 20', category: 'phones', sku: 'TEC-SP20', cost: 128000, price: 149000, qty: 6, image: 'tecnospark20_compressed.webp' },
  { id: 'itm_hot40', shopId: 'ikeja', name: 'Infinix Hot 40', category: 'phones', sku: 'INF-H40', cost: 142000, price: 165000, qty: 4, image: 'infinixhot40_compressed.webp' },
  { id: 'itm_a15', shopId: 'ikeja', name: 'Samsung Galaxy A15', category: 'phones', sku: 'SAM-A15', cost: 210000, price: 240000, qty: 2, image: 'samsunggalaxya15_compressed.webp' },
  { id: 'itm_r13c', shopId: 'ikeja', name: 'Redmi 13C 128GB', category: 'phones', sku: 'XMI-13C', cost: 118000, price: 138000, qty: 1, image: 'redmi13c_compressed.webp' },

  { id: 'itm_case13', shopId: 'ikeja', name: 'iPhone 13 case (silicone)', category: 'accessories', sku: 'ACC-C13', cost: 1800, price: 3500, qty: 14, image: 'iphone13case_compressed.webp' },
  { id: 'itm_glass', shopId: 'ikeja', name: 'Tempered glass guard', category: 'accessories', sku: 'ACC-TG', cost: 400, price: 1500, qty: 40, image: 'temperedglassguard_compressed.webp' },
  { id: 'itm_pouch', shopId: 'ikeja', name: 'Phone pouch', category: 'accessories', sku: 'ACC-PCH', cost: 500, price: 1200, qty: 22, image: 'phonepouch_compressed.webp' },
  { id: 'itm_cable', shopId: 'ikeja', name: 'USB-C fast cable', category: 'accessories', sku: 'ACC-UBC', cost: 800, price: 2000, qty: 2, image: 'usbcfastcable_compressed.webp' },

  { id: 'itm_earpiece', shopId: 'ikeja', name: 'Wired earpiece', category: 'audio', sku: 'AUD-EAR', cost: 600, price: 1500, qty: 18, image: 'wiredearpiece_compressed.webp' },
  { id: 'itm_buds', shopId: 'ikeja', name: 'Bluetooth earbuds', category: 'audio', sku: 'AUD-BT', cost: 6500, price: 12000, qty: 5, image: 'bluetoothearbuds_compressed.webp' },
  { id: 'itm_chg20', shopId: 'ikeja', name: '20W fast charger', category: 'audio', sku: 'AUD-C20', cost: 2500, price: 5000, qty: 12, image: '20wfastcharger_compressed.webp' },
  { id: 'itm_pbank', shopId: 'ikeja', name: 'Power bank 10,000mAh', category: 'audio', sku: 'AUD-PB10', cost: 8000, price: 14000, qty: 4, image: '10000mahpowerbank_compressed.webp' },

  { id: 'itm_scr11', shopId: 'ikeja', name: 'iPhone 11 screen', category: 'parts', sku: 'PRT-S11', cost: 32000, price: 45000, qty: 2, image: 'iphone11screen_compressed.webp' },
  { id: 'itm_batspark', shopId: 'ikeja', name: 'Tecno Spark battery', category: 'parts', sku: 'PRT-BSP', cost: 6000, price: 12000, qty: 5, image: 'tecnosparkbattery_compressed.webp' },
  { id: 'itm_flex', shopId: 'ikeja', name: 'Charging port flex', category: 'parts', sku: 'PRT-FLX', cost: 1500, price: 4000, qty: 0, image: 'chargingportflex_compressed.webp' },
  { id: 'itm_backglass', shopId: 'ikeja', name: 'Back glass (iPhone 12)', category: 'parts', sku: 'PRT-BG12', cost: 2000, price: 5000, qty: 3, image: 'iphone12backglass_compressed.webp' },

  // ---- Yaba ----
  { id: 'itm_y_hot30', shopId: 'yaba', name: 'Infinix Hot 30', category: 'phones', sku: 'INF-H30', cost: 132000, price: 155000, qty: 3 },
  { id: 'itm_y_itelo', shopId: 'yaba', name: 'itel A70', category: 'phones', sku: 'ITL-A70', cost: 62000, price: 78000, qty: 5 },
  { id: 'itm_y_case', shopId: 'yaba', name: 'Universal case', category: 'accessories', sku: 'ACC-UNI', cost: 300, price: 1000, qty: 30 },
  { id: 'itm_y_buds', shopId: 'yaba', name: 'Bluetooth earbuds', category: 'audio', sku: 'AUD-BT', cost: 6500, price: 12000, qty: 3, image: 'bluetoothearbuds_compressed.webp' },
  { id: 'itm_y_scr', shopId: 'yaba', name: 'Samsung A14 screen', category: 'parts', sku: 'PRT-SA14', cost: 9500, price: 18000, qty: 1 },
];

const DAY_MS = 86_400_000;

/** Build a believable week of sales history from the seeded items. */
function generateSales(items) {
  const sales = [];
  const byShop = {
    ikeja: {
      items,
      sellers: ['usr_blessing', 'usr_aisha', 'usr_grace'],
    },
    yaba: {
      items,
      sellers: ['usr_chidi'],
    },
  };

  for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
    const dayStart = startOfDay(Date.now() - dayOffset * DAY_MS);
    const isToday = dayOffset === 0;
    const volume = isToday ? 6 : 4 + Math.floor(Math.random() * 5);

    for (let i = 0; i < volume; i++) {
      const shopId = Math.random() < 0.72 ? 'ikeja' : 'yaba';
      const shopItems = byShop[shopId].items.filter(
        (it) => it.shopId === shopId,
      );
      const item = shopItems[Math.floor(Math.random() * shopItems.length)];
      if (!item) continue;
      const sellers = byShop[shopId].sellers;
      const sellerId = sellers[Math.floor(Math.random() * sellers.length)];
      const qty = item.category === 'accessories' && Math.random() < 0.5 ? 2 : 1;
      // Spread sales through the trading day (9am – 6pm).
      const hour = 9 + Math.floor(Math.random() * 9);
      const ts = dayStart + hour * 3_600_000 + Math.floor(Math.random() * 3_600_000);
      sales.push({
        id: `sal_${dayOffset}_${i}`,
        shopId,
        itemId: item.id,
        name: item.name,
        category: item.category,
        unitPrice: item.price,
        unitCost: item.cost,
        qty,
        sellerId,
        sellerName: SEED_USERS.find((u) => u.id === sellerId)?.name ?? 'Staff',
        ts,
      });
    }
  }
  return sales.sort((a, b) => b.ts - a.ts);
}

function generateActivity(sales) {
  return sales.slice(0, 14).map((s, i) => ({
    id: `act_${i}`,
    shopId: s.shopId,
    userId: s.sellerId,
    type: 'sale',
    text: `Sold ${s.qty} × ${s.name}`,
    ts: s.ts,
  }));
}

export function createSeedDB() {
  const items = SEED_ITEMS.map((it) => ({ ...it }));
  const sales = generateSales(items);
  return {
    version: 1,
    shops: SEED_SHOPS.map((s) => ({ ...s })),
    users: SEED_USERS.map((u) => ({ ...u })),
    items,
    sales,
    activity: generateActivity(sales),
  };
}

/**
 * Simulated backend.
 * Every method is async and returns plain data — the exact shape a real
 * REST/Supabase layer would return. Swapping to `fetch('/api/...')` later
 * only means editing this file.
 */
import { SETTINGS, STORAGE_KEYS } from '../config/app.js';
import { createSeedDB } from '../data/seed.js';
import { uid } from './id.js';
import { readJSON, writeJSON, removeKey } from './storage.js';

let db = null;

function load() {
  if (db) return db;
  const existing = readJSON(STORAGE_KEYS.db);
  if (existing && Array.isArray(existing.items)) {
    db = existing;
  } else {
    db = createSeedDB();
    writeJSON(STORAGE_KEYS.db, db);
  }
  return db;
}

function persist() {
  writeJSON(STORAGE_KEYS.db, db);
}

const clone = (value) => JSON.parse(JSON.stringify(value));

function delay() {
  const [min, max] = SETTINGS.apiLatencyMs;
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fail(message) {
  const err = new Error(message);
  err.status = 400;
  throw err;
}

function logActivity(shopId, userId, type, text) {
  const data = load();
  data.activity.unshift({
    id: uid('act'),
    shopId,
    userId,
    type,
    text,
    ts: Date.now(),
  });
  data.activity = data.activity.slice(0, 80);
}

/* -------------------------------------------------------------------------- */
/*  Auth                                                                       */
/* -------------------------------------------------------------------------- */
export const authApi = {
  async login({ username, password }) {
    await delay();
    const data = load();
    const user = data.users.find(
      (u) =>
        u.username.toLowerCase() === String(username).trim().toLowerCase() &&
        u.password === password,
    );
    if (!user) fail('Those details do not match any account.');
    if (!user.active) fail('This account has been disabled. Ask the admin.');
    return {
      token: uid('tok'),
      user: clone(publicUser(user)),
    };
  },

  async getUser(id) {
    await delay();
    const data = load();
    const user = data.users.find((u) => u.id === id);
    return user ? clone(publicUser(user)) : null;
  },
};

function publicUser(user) {
  const { password, ...safe } = user; // never leak credentials
  return safe;
}

/* -------------------------------------------------------------------------- */
/*  Shops                                                                      */
/* -------------------------------------------------------------------------- */
export const shopApi = {
  async list() {
    await delay();
    return clone(load().shops);
  },

  async get(id) {
    await delay();
    return clone(load().shops.find((s) => s.id === id) ?? null);
  },

  async update(id, patch) {
    await delay();
    const data = load();
    const shop = data.shops.find((s) => s.id === id);
    if (!shop) fail('Shop not found.');
    Object.assign(shop, patch);
    persist();
    return clone(shop);
  },
};

/* -------------------------------------------------------------------------- */
/*  Items                                                                      */
/* -------------------------------------------------------------------------- */
export const itemApi = {
  async list(shopId) {
    await delay();
    return clone(load().items.filter((i) => i.shopId === shopId));
  },

  async create(shopId, input) {
    await delay();
    const data = load();
    const name = String(input.name ?? '').trim();
    if (!name) fail('Item name is required.');
    const item = {
      id: uid('itm'),
      shopId,
      name,
      category: input.category ?? 'accessories',
      sku: input.sku?.trim() || autoSku(name),
      cost: toNumber(input.cost),
      price: toNumber(input.price),
      qty: Math.max(0, Math.round(toNumber(input.qty))),
    };
    data.items.push(item);
    logActivity(shopId, input.userId, 'stock', `Added new item: ${name}`);
    persist();
    return clone(item);
  },

  async update(id, patch, userId) {
    await delay();
    const data = load();
    const item = data.items.find((i) => i.id === id);
    if (!item) fail('Item not found.');
    Object.assign(item, {
      ...patch,
      cost: patch.cost != null ? toNumber(patch.cost) : item.cost,
      price: patch.price != null ? toNumber(patch.price) : item.price,
      qty: patch.qty != null ? Math.max(0, Math.round(toNumber(patch.qty))) : item.qty,
    });
    logActivity(item.shopId, userId, 'stock', `Updated ${item.name}`);
    persist();
    return clone(item);
  },

  async adjustQty(id, delta, userId) {
    await delay();
    const data = load();
    const item = data.items.find((i) => i.id === id);
    if (!item) fail('Item not found.');
    item.qty = Math.max(0, item.qty + delta);
    if (delta > 0) {
      logActivity(item.shopId, userId, 'stock', `Restocked +${delta} × ${item.name}`);
    }
    persist();
    return clone(item);
  },

  async remove(id, userId) {
    await delay();
    const data = load();
    const item = data.items.find((i) => i.id === id);
    if (!item) fail('Item not found.');
    data.items = data.items.filter((i) => i.id !== id);
    logActivity(item.shopId, userId, 'alert', `Removed item: ${item.name}`);
    persist();
  },
};

/* -------------------------------------------------------------------------- */
/*  Sales                                                                      */
/* -------------------------------------------------------------------------- */
export const saleApi = {
  async list({ shopId, sellerId, since } = {}) {
    await delay();
    return clone(
      load()
        .sales.filter(
          (s) =>
            (!shopId || s.shopId === shopId) &&
            (!sellerId || s.sellerId === sellerId) &&
            (!since || s.ts >= since),
        )
        .sort((a, b) => b.ts - a.ts),
    );
  },

  /** lines: [{ itemId, qty }] */
  async record({ shopId, sellerId, lines }) {
    await delay();
    const data = load();
    const seller = data.users.find((u) => u.id === sellerId);
    const created = [];
    for (const line of lines) {
      const item = data.items.find((i) => i.id === line.itemId);
      if (!item) fail('Item no longer exists.');
      if (line.qty > item.qty) fail(`Only ${item.qty} left of ${item.name}.`);
      item.qty -= line.qty;
      const sale = {
        id: uid('sal'),
        shopId,
        itemId: item.id,
        name: item.name,
        category: item.category,
        unitPrice: item.price,
        unitCost: item.cost,
        qty: line.qty,
        sellerId,
        sellerName: seller?.name ?? 'Staff',
        ts: Date.now(),
      };
      data.sales.unshift(sale);
      created.push(sale);
      logActivity(shopId, sellerId, 'sale', `Sold ${line.qty} × ${item.name}`);
    }
    persist();
    return clone(created);
  },
};

/* -------------------------------------------------------------------------- */
/*  Staff                                                                      */
/* -------------------------------------------------------------------------- */
export const staffApi = {
  async list(shopId) {
    await delay();
    return clone(
      load().users.filter((u) => u.shopId === shopId && u.role === 'sales'),
    );
  },

  async create(shopId, input) {
    await delay();
    const data = load();
    const username = String(input.username ?? '').trim().toLowerCase();
    if (!username) fail('Username is required.');
    if (data.users.some((u) => u.username === username))
      fail('That username is taken.');
    const user = {
      id: uid('usr'),
      name: String(input.name ?? '').trim() || username,
      username,
      password: input.password || 'daftari',
      role: 'sales',
      shopId,
      phone: input.phone?.trim() || '',
      active: true,
    };
    data.users.push(user);
    logActivity(shopId, input.userId, 'stock', `Added staff: ${user.name}`);
    persist();
    const { password, ...safe } = user;
    return clone(safe);
  },

  async setActive(id, active, userId) {
    await delay();
    const data = load();
    const user = data.users.find((u) => u.id === id);
    if (!user) fail('Staff member not found.');
    user.active = active;
    logActivity(
      user.shopId,
      userId,
      'alert',
      `${active ? 'Enabled' : 'Disabled'} ${user.name}`,
    );
    persist();
    const { password, ...safe } = user;
    return clone(safe);
  },

  async remove(id, userId) {
    await delay();
    const data = load();
    const user = data.users.find((u) => u.id === id);
    if (!user) fail('Staff member not found.');
    data.users = data.users.filter((u) => u.id !== id);
    logActivity(user.shopId, userId, 'alert', `Removed staff: ${user.name}`);
    persist();
  },
};

/* -------------------------------------------------------------------------- */
/*  Activity                                                                   */
/* -------------------------------------------------------------------------- */
export const activityApi = {
  async list(shopId) {
    await delay();
    return clone(
      load()
        .activity.filter((a) => a.shopId === shopId)
        .sort((a, b) => b.ts - a.ts)
        .slice(0, 30),
    );
  },
};

/* -------------------------------------------------------------------------- */
/*  Maintenance                                                                */
/* -------------------------------------------------------------------------- */
export function resetDemoData() {
  removeKey(STORAGE_KEYS.db);
  db = null;
  load();
}

function toNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function autoSku(name) {
  return name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 12);
}

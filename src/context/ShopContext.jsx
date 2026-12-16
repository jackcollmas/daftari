import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  activityApi,
  itemApi,
  saleApi,
  shopApi,
  staffApi,
} from '../lib/api.js';
import { uid } from '../lib/id.js';
import { useAuth } from './AuthContext.jsx';

const ShopContext = createContext(null);

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside <ShopProvider>');
  return ctx;
}

const EMPTY = {
  items: [],
  sales: [],
  staff: [],
  activity: [],
};

export function ShopProvider({ children }) {
  const { user } = useAuth();
  const [shops, setShops] = useState([]);
  const [activeShopId, setActiveShopId] = useState(null);
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load the shop list once.
  useEffect(() => {
    let alive = true;
    shopApi.list().then((list) => {
      if (alive) setShops(list);
    });
    return () => {
      alive = false;
    };
  }, []);

  // A sales girl is pinned to her own shop; an admin can roam.
  useEffect(() => {
    if (!user) {
      setActiveShopId(null);
      setData(EMPTY);
      return;
    }
    setActiveShopId((current) => current ?? user.shopId);
  }, [user]);

  const loadShop = useCallback(async (shopId) => {
    if (!shopId) return;
    setLoading(true);
    setError(null);
    try {
      const [items, sales, staff, activity] = await Promise.all([
        itemApi.list(shopId),
        saleApi.list({ shopId }),
        staffApi.list(shopId),
        activityApi.list(shopId),
      ]);
      setData({ items, sales, staff, activity });
    } catch (err) {
      setError(err.message ?? 'Could not load shop data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShop(activeShopId);
  }, [activeShopId, loadShop]);

  const activeShop = useMemo(
    () => shops.find((s) => s.id === activeShopId) ?? null,
    [shops, activeShopId],
  );

  const pushActivity = useCallback((type, text) => {
    setData((prev) => ({
      ...prev,
      activity: [
        { id: uid('act'), shopId: activeShopId, userId: user?.id, type, text, ts: Date.now() },
        ...prev.activity,
      ].slice(0, 80),
    }));
  }, [activeShopId, user]);

  /* ------------------------------- Mutations ------------------------------ */

  const addItem = useCallback(
    async (input) => {
      const item = await itemApi.create(activeShopId, { ...input, userId: user?.id });
      setData((prev) => ({ ...prev, items: [...prev.items, item] }));
      pushActivity('stock', `Added new item: ${item.name}`);
      return item;
    },
    [activeShopId, user, pushActivity],
  );

  const updateItem = useCallback(
    async (id, patch) => {
      const item = await itemApi.update(id, patch, user?.id);
      setData((prev) => ({
        ...prev,
        items: prev.items.map((i) => (i.id === id ? item : i)),
      }));
      pushActivity('stock', `Updated ${item.name}`);
      return item;
    },
    [user, pushActivity],
  );

  const adjustQty = useCallback(
    async (id, delta) => {
      const item = await itemApi.adjustQty(id, delta, user?.id);
      setData((prev) => ({
        ...prev,
        items: prev.items.map((i) => (i.id === id ? item : i)),
      }));
      if (delta > 0) pushActivity('stock', `Restocked +${delta} × ${item.name}`);
      return item;
    },
    [user, pushActivity],
  );

  const removeItem = useCallback(
    async (id) => {
      const target = data.items.find((i) => i.id === id);
      await itemApi.remove(id, user?.id);
      setData((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.id !== id),
      }));
      if (target) pushActivity('alert', `Removed item: ${target.name}`);
    },
    [data.items, user, pushActivity],
  );

  const recordSale = useCallback(
    async (lines) => {
      const created = await saleApi.record({
        shopId: activeShopId,
        sellerId: user?.id,
        lines,
      });
      setData((prev) => {
        const soldMap = new Map(created.map((s) => [s.itemId, s.qty]));
        return {
          ...prev,
          sales: [...created, ...prev.sales],
          items: prev.items.map((i) =>
            soldMap.has(i.id) ? { ...i, qty: Math.max(0, i.qty - soldMap.get(i.id)) } : i,
          ),
        };
      });
      created.forEach((s) => pushActivity('sale', `Sold ${s.qty} × ${s.name}`));
      return created;
    },
    [activeShopId, user, pushActivity],
  );

  const addStaff = useCallback(
    async (input) => {
      const member = await staffApi.create(activeShopId, { ...input, userId: user?.id });
      setData((prev) => ({ ...prev, staff: [...prev.staff, member] }));
      pushActivity('stock', `Added staff: ${member.name}`);
      return member;
    },
    [activeShopId, user, pushActivity],
  );

  const setStaffActive = useCallback(
    async (id, active) => {
      const member = await staffApi.setActive(id, active, user?.id);
      setData((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? member : s)),
      }));
      pushActivity('alert', `${active ? 'Enabled' : 'Disabled'} ${member.name}`);
      return member;
    },
    [user, pushActivity],
  );

  const removeStaff = useCallback(
    async (id) => {
      const target = data.staff.find((s) => s.id === id);
      await staffApi.remove(id, user?.id);
      setData((prev) => ({ ...prev, staff: prev.staff.filter((s) => s.id !== id) }));
      if (target) pushActivity('alert', `Removed staff: ${target.name}`);
    },
    [data.staff, user, pushActivity],
  );

  const updateShop = useCallback(
    async (patch) => {
      const shop = await shopApi.update(activeShopId, patch);
      setShops((prev) => prev.map((s) => (s.id === shop.id ? shop : s)));
      return shop;
    },
    [activeShopId],
  );

  const value = useMemo(
    () => ({
      shops,
      activeShop,
      activeShopId,
      setActiveShopId,
      loading,
      error,
      refresh: () => loadShop(activeShopId),
      ...data,
      addItem,
      updateItem,
      adjustQty,
      removeItem,
      recordSale,
      addStaff,
      setStaffActive,
      removeStaff,
      updateShop,
    }),
    [
      shops,
      activeShop,
      activeShopId,
      loading,
      error,
      loadShop,
      data,
      addItem,
      updateItem,
      adjustQty,
      removeItem,
      recordSale,
      addStaff,
      setStaffActive,
      removeStaff,
      updateShop,
    ],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

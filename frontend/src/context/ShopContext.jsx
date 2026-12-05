import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../lib/api";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAuth } from "./AuthContext";

const ShopContext = createContext(null);

const FALLBACK_SETTINGS = {
  business: { store_name: "Whisk & Reverie", delivery_fee: 150, free_delivery_threshold: 3000, hours: "Tue–Sun · 9:00 AM – 7:00 PM" },
  content: { announcement: "Free delivery on orders over ₱3,000 within Metro Manila" },
  payments: [{ id: "cod", label: "Cash on Delivery / Pickup", enabled: true }],
  time_slots: ["9:00 AM – 12:00 NN", "12:00 NN – 3:00 PM", "3:00 PM – 6:00 PM", "6:00 PM – 8:00 PM"],
  gift_wrap_fee: 150,
  greeting_card_fee: 80,
};

const keyFor = (item) =>
  item.type === "custom" ? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` : `p${item.productId}|${item.size || ""}|${item.flavor || ""}|${item.message || ""}`;

export function ShopProvider({ children }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [cart, setCart] = useLocalStorage("wr_cart", []);
  const [wishlist, setWishlist] = useLocalStorage("wr_wishlist", []);
  const [cartOpen, setCartOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    api.get("/settings").then((r) => setSettings({ ...FALLBACK_SETTINGS, ...r.data })).catch(() => {});
  }, []);

  // Merge the browser wishlist into the account on sign-in, then mirror the account list.
  useEffect(() => {
    if (!user) return;
    api
      .post("/me/wishlist/sync", { ids: wishlist })
      .then((r) => setWishlist(r.data.ids))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Signing out leaves nothing of the account behind in this browser: bag and wishlist both empty.
  useEffect(() => {
    const clear = () => {
      setWishlist([]);
      setCart([]);
      setCartOpen(false);
      setLastAdded(null);
    };
    window.addEventListener("wr:logout", clear);
    return () => window.removeEventListener("wr:logout", clear);
  }, [setWishlist, setCart]);

  const addToCart = useCallback(
    (item, { silent = false, open = true } = {}) => {
      const entry = { quantity: 1, ...item, key: item.key || keyFor(item) };
      setCart((prev) => {
        const existing = prev.find((i) => i.key === entry.key);
        if (existing) return prev.map((i) => (i.key === entry.key ? { ...i, quantity: Math.min(20, i.quantity + entry.quantity) } : i));
        return [...prev, entry];
      });
      setLastAdded(entry);
      if (open) setCartOpen(true);
      else if (!silent) toast.success(`${entry.name} added to your bag`);
    },
    [setCart],
  );

  const updateQuantity = useCallback(
    (key, quantity) => setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, Math.min(20, quantity)) } : i))),
    [setCart],
  );
  const removeFromCart = useCallback((key) => setCart((prev) => prev.filter((i) => i.key !== key)), [setCart]);
  const clearCart = useCallback(() => setCart([]), [setCart]);

  const toggleWishlist = useCallback(
    async (product) => {
      const id = product.id;
      const saved = wishlist.includes(id);
      setWishlist((prev) => (saved ? prev.filter((x) => x !== id) : [...prev, id]));
      toast.success(saved ? "Removed from your wishlist" : "Saved to your wishlist", { id: `wish-${id}` });
      if (user) {
        try {
          const r = saved ? await api.delete(`/me/wishlist/${id}`) : await api.post("/me/wishlist", { product_id: id });
          setWishlist(r.data.ids);
        } catch {
          /* keep the optimistic state; it re-syncs on next sign-in */
        }
      }
    },
    [wishlist, setWishlist, user],
  );

  const cartCount = cart.reduce((n, i) => n + i.quantity, 0);
  const cartEstimate = cart.reduce((n, i) => n + (Number(i.unitPrice) || 0) * i.quantity, 0);

  /** Cart lines in the shape the API expects. */
  const apiItems = useMemo(
    () =>
      cart.map((i) =>
        i.type === "custom"
          ? { type: "custom", config: i.config, quantity: i.quantity, reference_media_id: i.referenceMediaId || null }
          : { type: "product", product_id: i.productId, size: i.size, flavor: i.flavor, message: i.message || null, quantity: i.quantity },
      ),
    [cart],
  );

  const value = {
    settings,
    cart,
    cartCount,
    cartEstimate,
    apiItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartOpen,
    setCartOpen,
    lastAdded,
    wishlist,
    isWished: (id) => wishlist.includes(id),
    toggleWishlist,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useShop = () => useContext(ShopContext);

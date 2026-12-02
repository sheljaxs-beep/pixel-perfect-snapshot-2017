import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useCatalog } from "./catalog-context";
import { effectivePrice, type Product } from "./catalog";

export interface CartLine {
  slug: string;
  qty: number;
}

interface StoreValue {
  cart: CartLine[];
  wishlist: string[];
  cartCount: number;
  cartItems: { product: Product; qty: number; lineTotal: number }[];
  subtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  removeFromCart: (slug: string) => void;
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
}

const StoreContext = createContext<StoreValue | null>(null);
const CART_KEY = "steilza.cart.v1";
const WISH_KEY = "steilza.wishlist.v1";

/** Clamp a requested quantity to what's in stock (min 1, max stock). */
export function clampQty(qty: number, stock: number) {
  return Math.max(1, Math.min(Math.floor(qty) || 1, Math.max(stock, 1)));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { getProduct } = useCatalog();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]");
      const w = JSON.parse(localStorage.getItem(WISH_KEY) ?? "[]");
      if (Array.isArray(c)) setCart(c.filter((l) => getProduct(l.slug)));
      if (Array.isArray(w)) setWishlist(w.filter((s) => getProduct(s)));
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, [getProduct]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const addToCart = useCallback((slug: string, qty = 1) => {
    const p = getProduct(slug);
    if (!p || p.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((l) => l.slug === slug);
      if (existing) return prev.map((l) => (l.slug === slug ? { ...l, qty: clampQty(l.qty + qty, p.stock) } : l));
      return [...prev, { slug, qty: clampQty(qty, p.stock) }];
    });
  }, [getProduct]);

  const setQty = useCallback((slug: string, qty: number) => {
    const p = getProduct(slug);
    if (!p) return;
    setCart((prev) => prev.map((l) => (l.slug === slug ? { ...l, qty: clampQty(qty, p.stock) } : l)));
  }, [getProduct]);

  const removeFromCart = useCallback((slug: string) => setCart((prev) => prev.filter((l) => l.slug !== slug)), []);

  const toggleWishlist = useCallback(
    (slug: string) => setWishlist((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug])),
    [],
  );

  const value = useMemo<StoreValue>(() => {
    const cartItems = cart
      .map((l) => {
        const product = getProduct(l.slug);
        return product ? { product, qty: l.qty, lineTotal: effectivePrice(product) * l.qty } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    return {
      cart,
      wishlist,
      cartItems,
      cartCount: cartItems.reduce((n, i) => n + i.qty, 0),
      subtotal: cartItems.reduce((n, i) => n + i.lineTotal, 0),
      cartOpen,
      setCartOpen,
      addToCart,
      setQty,
      removeFromCart,
      toggleWishlist,
      isWishlisted: (slug) => wishlist.includes(slug),
    };
  }, [cart, wishlist, cartOpen, addToCart, setQty, removeFromCart, toggleWishlist, getProduct]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

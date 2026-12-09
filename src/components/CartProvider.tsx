"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { products, type Product } from "@/lib/products";
import { site } from "@/lib/config";

export type CartItem = { productId: string; qty: number; shade?: string };

type CartLine = CartItem & { product: Product; unitPrice: number; lineTotal: number };

type CartContextValue = {
  items: CartItem[];
  lines: CartLine[];
  count: number;
  retailTotal: number;
  wholesaleTotal: number;
  isWholesale: boolean;
  total: number;
  toWholesale: number;
  getQty: (productId: string, shade?: string) => number;
  add: (productId: string, qty?: number, shade?: string) => void;
  setQty: (productId: string, qty: number, shade?: string) => void;
  remove: (productId: string, shade?: string) => void;
  clear: () => void;
  favorites: string[];
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  ready: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "glow-sklad-cart";
const FAV_KEY = "glow-sklad-favorites";

const sameLine = (a: CartItem, id: string, shade?: string) => a.productId === id && (a.shade ?? "") === (shade ?? "");

function saveStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const syncFromStorage = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        setItems(raw ? JSON.parse(raw) : []);
        const rawFav = localStorage.getItem(FAV_KEY);
        setFavorites(rawFav ? JSON.parse(rawFav) : []);
      } catch {}
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- загрузка из localStorage после гидрации
    syncFromStorage();
    setReady(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === FAV_KEY || e.key === null) syncFromStorage();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((productId: string, qty = 1, shade?: string) => {
    setItems((prev) => {
      const existing = prev.find((i) => sameLine(i, productId, shade));
      const next = existing
        ? prev.map((i) => (i === existing ? { ...i, qty: i.qty + qty } : i))
        : [...prev, { productId, qty, shade }];
      saveStorage(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const setQty = useCallback((productId: string, qty: number, shade?: string) => {
    setItems((prev) => {
      const next =
        qty <= 0
          ? prev.filter((i) => !sameLine(i, productId, shade))
          : prev.map((i) => (sameLine(i, productId, shade) ? { ...i, qty } : i));
      saveStorage(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const remove = useCallback((productId: string, shade?: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => !sameLine(i, productId, shade));
      saveStorage(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    saveStorage(STORAGE_KEY, []);
    setItems([]);
  }, []);

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId];
      saveStorage(FAV_KEY, next);
      return next;
    });
  }, []);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const resolved = items
      .map((i) => ({ ...i, product: products.find((p) => p.id === i.productId) }))
      .filter((i): i is CartItem & { product: Product } => Boolean(i.product));

    const retailTotal = resolved.reduce((s, i) => s + i.product.price * i.qty, 0);
    const wholesaleTotal = resolved.reduce((s, i) => s + i.product.wholesalePrice * i.qty, 0);
    const isWholesale = wholesaleTotal >= site.wholesaleMin;

    const lines = resolved.map((i) => {
      const unitPrice = isWholesale ? i.product.wholesalePrice : i.product.price;
      return { ...i, unitPrice, lineTotal: unitPrice * i.qty };
    });

    const validFavorites = favorites.filter((id) => products.some((p) => p.id === id));
    const getQty = (productId: string, shade?: string) =>
      resolved.find((i) => sameLine(i, productId, shade))?.qty ?? 0;
    const isFavorite = (productId: string) => validFavorites.includes(productId);

    return {
      items,
      lines,
      count: resolved.reduce((s, i) => s + i.qty, 0),
      retailTotal,
      wholesaleTotal,
      isWholesale,
      total: isWholesale ? wholesaleTotal : retailTotal,
      toWholesale: Math.max(0, site.wholesaleMin - wholesaleTotal),
      getQty,
      add,
      setQty,
      remove,
      clear,
      favorites: validFavorites,
      isFavorite,
      toggleFavorite,
      drawerOpen,
      openDrawer,
      closeDrawer,
      ready,
    };
  }, [items, favorites, add, setQty, remove, clear, toggleFavorite, drawerOpen, openDrawer, closeDrawer, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

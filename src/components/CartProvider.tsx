"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { calcBankFee, site } from "@/lib/config";

export type CartItem = {
  productId: string;
  qty: number;
  shade?: string;
  /** Снапшот товара для мгновенного отображения до подгрузки живого каталога */
  snapshot?: Product;
};

type CartLine = CartItem & { product: Product; unitPrice: number; lineTotal: number };

type CartContextValue = {
  items: CartItem[];
  lines: CartLine[];
  count: number;
  retailTotal: number;
  wholesaleTotal: number;
  hasWholesaleDiscount: boolean;
  isWholesale: boolean;
  /** Сумма товаров без комиссии банка */
  subtotal: number;
  /** Комиссия банка (0,95%) */
  bankFee: number;
  /** Итого к оплате (товары + комиссия банка) */
  total: number;
  toWholesale: number;
  getQty: (productId: string, shade?: string) => number;
  add: (productOrId: Product | string, qty?: number, shade?: string) => void;
  setQty: (productId: string, qty: number, shade?: string) => void;
  remove: (productId: string, shade?: string) => void;
  clear: () => void;
  favorites: string[];
  favoriteProducts: Product[];
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productOrId: Product | string) => void;
  catalogProducts: Product[];
  registerProducts: (list: Product[]) => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  ready: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "glow-sklad-cart-v2";
const FAV_KEY = "glow-sklad-favorites-v2";
const SNAPSHOTS_KEY = "glow-sklad-product-snapshots-v2";

const sameLine = (a: CartItem, id: string, shade?: string) => a.productId === id && (a.shade ?? "") === (shade ?? "");

function saveStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [snapshots, setSnapshots] = useState<Record<string, Product>>({});
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const catalogLoadedRef = useRef(false);

  // Живой словарь товаров: приоритет — свежий каталог Paloma365, затем сохранённые снапшоты
  const productById = useMemo(() => {
    const map = new Map<string, Product>();
    for (const [id, p] of Object.entries(snapshots)) {
      map.set(id, p);
    }
    for (const p of catalogProducts) {
      map.set(p.id, p);
    }
    return map;
  }, [snapshots, catalogProducts]);

  const registerProducts = useCallback((list: Product[]) => {
    if (!list.length) return;
    catalogLoadedRef.current = true;
    setCatalogProducts(list);
  }, []);

  useEffect(() => {
    const syncFromStorage = () => {
      setItems(readStorage<CartItem[]>(STORAGE_KEY, []));
      setFavorites(readStorage<string[]>(FAV_KEY, []));
      setSnapshots(readStorage<Record<string, Product>>(SNAPSHOTS_KEY, {}));
    };
    syncFromStorage();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- гидрация корзины из localStorage
    setReady(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === FAV_KEY || e.key === SNAPSHOTS_KEY || e.key === null) {
        syncFromStorage();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Если пользователь открыл сразу /cart, /checkout или /favorites без посещения главной,
  // подтягиваем актуальный каталог в фоне, чтобы цены и остатки обновились из Paloma365.
  useEffect(() => {
    if (!ready || catalogLoadedRef.current) return;
    if (items.length === 0 && favorites.length === 0) return;

    let cancelled = false;
    catalogLoadedRef.current = true;
    fetch("/api/catalog")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { products?: Product[] } | null) => {
        if (!cancelled && data?.products?.length) {
          setCatalogProducts(data.products);
        }
      })
      .catch(() => {
        catalogLoadedRef.current = false;
      });
    return () => {
      cancelled = true;
    };
  }, [ready, items.length, favorites.length]);

  const rememberSnapshot = useCallback((product: Product) => {
    setSnapshots((prev) => {
      const next = { ...prev, [product.id]: product };
      // Храним не больше 80 последних снапшотов, чтобы не раздувать localStorage
      const keys = Object.keys(next);
      if (keys.length > 80) {
        delete next[keys[0]];
      }
      saveStorage(SNAPSHOTS_KEY, next);
      return next;
    });
  }, []);

  const add = useCallback(
    (productOrId: Product | string, qty = 1, shade?: string) => {
      const product = typeof productOrId === "string" ? productById.get(productOrId) : productOrId;
      const productId = typeof productOrId === "string" ? productOrId : productOrId.id;
      if (product) rememberSnapshot(product);

      setItems((prev) => {
        const existing = prev.find((i) => sameLine(i, productId, shade));
        const next = existing
          ? prev.map((i) =>
              i === existing ? { ...i, qty: i.qty + qty, snapshot: product ?? i.snapshot } : i,
            )
          : [...prev, { productId, qty, shade, snapshot: product }];
        saveStorage(STORAGE_KEY, next);
        return next;
      });
    },
    [productById, rememberSnapshot],
  );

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

  const toggleFavorite = useCallback(
    (productOrId: Product | string) => {
      const product = typeof productOrId === "string" ? productById.get(productOrId) : productOrId;
      const productId = typeof productOrId === "string" ? productOrId : productOrId.id;
      if (product) rememberSnapshot(product);

      setFavorites((prev) => {
        const next = prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId];
        saveStorage(FAV_KEY, next);
        return next;
      });
    },
    [productById, rememberSnapshot],
  );

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const resolved = items
      .map((i) => ({ ...i, product: productById.get(i.productId) ?? i.snapshot }))
      .filter((i): i is CartItem & { product: Product } => Boolean(i.product));

    const retailTotal = resolved.reduce((s, i) => s + i.product.price * i.qty, 0);
    const wholesaleTotal = resolved.reduce((s, i) => s + i.product.wholesalePrice * i.qty, 0);
    const hasWholesaleDiscount = resolved.some((i) => i.product.wholesalePrice < i.product.price);
    const isWholesale = hasWholesaleDiscount && wholesaleTotal >= site.wholesaleMin;

    const lines = resolved.map((i) => {
      const unitPrice = isWholesale ? i.product.wholesalePrice : i.product.price;
      return { ...i, unitPrice, lineTotal: unitPrice * i.qty };
    });

    const favoriteProducts = favorites
      .map((id) => productById.get(id))
      .filter((p): p is Product => Boolean(p));

    const validFavorites = favoriteProducts.map((p) => p.id);

    const getQty = (productId: string, shade?: string) =>
      resolved.find((i) => sameLine(i, productId, shade))?.qty ?? 0;
    const isFavorite = (productId: string) => favorites.includes(productId);

    const subtotal = isWholesale ? wholesaleTotal : retailTotal;
    const bankFee = calcBankFee(subtotal);
    const total = subtotal + bankFee;

    return {
      items,
      lines,
      count: resolved.reduce((s, i) => s + i.qty, 0),
      retailTotal,
      wholesaleTotal,
      hasWholesaleDiscount,
      isWholesale,
      subtotal,
      bankFee,
      total,
      toWholesale: Math.max(0, site.wholesaleMin - wholesaleTotal),
      getQty,
      add,
      setQty,
      remove,
      clear,
      favorites: validFavorites,
      favoriteProducts,
      isFavorite,
      toggleFavorite,
      catalogProducts,
      registerProducts,
      drawerOpen,
      openDrawer,
      closeDrawer,
      ready,
    };
  }, [
    items,
    favorites,
    productById,
    catalogProducts,
    registerProducts,
    add,
    setQty,
    remove,
    clear,
    toggleFavorite,
    drawerOpen,
    openDrawer,
    closeDrawer,
    ready,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

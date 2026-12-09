"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { products, type Product } from "@/lib/products";
import { useCart } from "@/components/CartProvider";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";

export default function FavoritesPage() {
  const { favorites, toggleFavorite, ready } = useCart();
  const [pendingRemove, setPendingRemove] = useState<Product | null>(null);
  const [lastRemoved, setLastRemoved] = useState<Product | null>(null);

  useEffect(() => {
    if (!pendingRemove) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPendingRemove(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pendingRemove]);

  useEffect(() => {
    if (!lastRemoved) return;
    const timer = setTimeout(() => setLastRemoved(null), 5000);
    return () => clearTimeout(timer);
  }, [lastRemoved]);

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted">Загрузка…</div>;

  const saved = products.filter((p) => favorites.includes(p.id));

  const confirmRemove = () => {
    if (!pendingRemove) return;
    toggleFavorite(pendingRemove.id);
    setLastRemoved(pendingRemove);
    setPendingRemove(null);
  };

  const undoRemove = () => {
    if (!lastRemoved) return;
    toggleFavorite(lastRemoved.id);
    setLastRemoved(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-3 pb-28 pt-5 sm:px-4 sm:pt-8">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold sm:text-4xl">Избранное</h1>
        {saved.length > 0 && <span className="text-xs text-muted">Сохранено: {saved.length}</span>}
      </div>

      {saved.length ? (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} onRemoveFavorite={setPendingRemove} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-powder/60 bg-white p-12 text-center">
          <div className="text-5xl">🤍</div>
          <p className="mt-3 text-base font-semibold">Пока ничего не сохранено</p>
          <p className="mt-1 text-sm text-muted">Нажмите на сердечко на карточке товара, чтобы не потерять его</p>
          <Link href="/" className="btn btn-primary mt-6 px-6 py-2.5 text-sm">
            Перейти к товарам
          </Link>
        </div>
      )}

      {/* Окно подтверждения удаления из избранного */}
      {pendingRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={() => setPendingRemove(null)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-fav-title"
            className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center gap-3.5">
              <ProductVisual product={pendingRemove} className="h-16 w-12 shrink-0 rounded-xl" />
              <div className="min-w-0">
                <h2 id="remove-fav-title" className="text-base font-bold text-ink">
                  Убрать из избранного?
                </h2>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted">
                  {pendingRemove.brand} · {pendingRemove.name}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPendingRemove(null)}
                className="min-h-11 rounded-2xl border border-powder bg-cream px-4 text-sm font-semibold text-ink transition hover:border-ink"
              >
                Оставить
              </button>
              <button
                type="button"
                onClick={confirmRemove}
                className="min-h-11 rounded-2xl bg-berry px-4 text-sm font-semibold text-white transition hover:bg-berry-dark"
              >
                Убрать
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Плашка «Вернуть» на 5 секунд после удаления */}
      {lastRemoved && (
        <div className="fixed inset-x-4 bottom-24 z-40 mx-auto max-w-sm md:bottom-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-cream shadow-xl">
            <span className="truncate">Убрано: {lastRemoved.name}</span>
            <button
              type="button"
              onClick={undoRemove}
              className="shrink-0 font-semibold text-rose hover:underline"
            >
              Вернуть
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

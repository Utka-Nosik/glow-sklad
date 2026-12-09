"use client";

import Link from "next/link";
import { products } from "@/lib/products";
import { useCart } from "@/components/CartProvider";
import { ProductCard } from "@/components/ProductCard";

export default function FavoritesPage() {
  const { favorites, ready } = useCart();
  const saved = products.filter((p) => favorites.includes(p.id));

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted">Загрузка…</div>;

  return (
    <div className="mx-auto max-w-7xl px-3 pb-28 pt-5 sm:px-4 sm:pt-8">
      <h1 className="font-serif text-3xl font-semibold sm:text-4xl">Избранное</h1>
      {saved.length ? (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl bg-white p-12 text-center">
          <div className="text-5xl">🤍</div>
          <p className="mt-3 text-base font-semibold">Пока ничего не сохранено</p>
          <p className="mt-1 text-sm text-muted">Нажмите на сердечко на карточке товара, чтобы не потерять его</p>
          <Link href="/" className="btn btn-primary mt-6 px-6 py-2.5 text-sm">
            Перейти к товарам
          </Link>
        </div>
      )}
    </div>
  );
}

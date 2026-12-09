"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { ProductVisual } from "@/components/ProductVisual";
import { formatPrice, site } from "@/lib/config";

export default function CartPage() {
  const { lines, ready, total, retailTotal, isWholesale, toWholesale, wholesaleTotal, setQty, remove } = useCart();

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-24 text-center text-muted">Загрузка…</div>;

  if (!lines.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="text-6xl">🛍</div>
        <h1 className="mt-4 font-serif text-4xl font-semibold">Корзина пуста</h1>
        <p className="mt-2 text-muted">Загляните в каталог — там много корейских хитов</p>
        <Link href="/catalog" className="btn btn-primary mt-8">В каталог</Link>
      </div>
    );
  }

  const progress = Math.min(100, (wholesaleTotal / site.wholesaleMin) * 100);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="font-serif text-5xl font-semibold">Корзина</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          {lines.map((l) => (
            <div key={l.productId + (l.shade ?? "")} className="flex gap-4 rounded-3xl bg-white p-4">
              <Link href={`/product/${l.product.slug}`} className="shrink-0">
                <ProductVisual product={l.product} className="h-24 w-24 rounded-2xl" />
              </Link>
              <div className="flex flex-1 flex-col">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-muted">{l.product.brand}</span>
                <Link href={`/product/${l.product.slug}`} className="font-serif text-lg font-semibold leading-tight hover:text-berry">
                  {l.product.name}
                </Link>
                {l.shade && <span className="text-xs text-muted">Оттенок: {l.shade}</span>}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center rounded-full border border-powder">
                    <button className="px-3 py-1" onClick={() => setQty(l.productId, l.qty - 1, l.shade)}>−</button>
                    <span className="w-8 text-center text-sm font-semibold">{l.qty}</span>
                    <button className="px-3 py-1" onClick={() => setQty(l.productId, l.qty + 1, l.shade)}>+</button>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{formatPrice(l.lineTotal)}</div>
                    <div className="text-xs text-muted">{formatPrice(l.unitPrice)} / шт</div>
                  </div>
                </div>
              </div>
              <button onClick={() => remove(l.productId, l.shade)} className="self-start text-muted hover:text-berry" aria-label="Удалить">✕</button>
            </div>
          ))}
        </div>

        <aside className="h-fit space-y-5 rounded-3xl bg-white p-6 lg:sticky lg:top-32">
          <div className={`rounded-2xl p-4 text-sm ${isWholesale ? "bg-sage/20" : "bg-berry/10"}`}>
            {isWholesale ? (
              <span>🎉 Применены <b>оптовые цены</b>!</span>
            ) : (
              <span>
                Добавьте ещё на <b>{formatPrice(toWholesale)}</b> (по опт. ценам), чтобы получить оптовые цены
              </span>
            )}
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-berry transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted">По розничным ценам</span><span className={isWholesale ? "line-through text-muted" : ""}>{formatPrice(retailTotal)}</span></div>
            {isWholesale && (
              <div className="flex justify-between text-berry"><span>Экономия</span><span>−{formatPrice(retailTotal - total)}</span></div>
            )}
          </div>
          <div className="flex items-end justify-between border-t border-powder pt-4">
            <span className="font-semibold">Итого</span>
            <span className="text-2xl font-bold">{formatPrice(total)}</span>
          </div>
          <Link href="/checkout" className="btn btn-primary w-full">Оформить заказ</Link>
          <Link href="/catalog" className="block text-center text-sm text-muted hover:text-berry">Продолжить покупки</Link>
        </aside>
      </div>
    </div>
  );
}

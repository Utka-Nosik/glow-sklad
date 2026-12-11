"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { ProductVisual } from "@/components/ProductVisual";
import { bankFeeLabel, formatPrice, site } from "@/lib/config";

export default function CartPage() {
  const {
    lines,
    count,
    ready,
    subtotal,
    bankFee,
    total,
    retailTotal,
    hasWholesaleDiscount,
    isWholesale,
    toWholesale,
    wholesaleTotal,
    catalogProducts,
    add,
    setQty,
    remove,
    clear,
  } = useCart();

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-24 text-center text-muted">Загрузка…</div>;

  if (!lines.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="text-6xl">🛍</div>
        <h1 className="mt-4 font-serif text-4xl font-semibold">Корзина пуста</h1>
        <p className="mt-2 text-muted">Выберите нужные средства в каталоге</p>
        <Link href="/" className="btn btn-primary mt-8">
          Перейти к товарам
        </Link>
      </div>
    );
  }

  const progress = Math.min(100, (wholesaleTotal / site.wholesaleMin) * 100);
  const inCartIds = new Set(lines.map((l) => l.productId));
  const suggestions = catalogProducts.filter((p) => !inCartIds.has(p.id) && p.inStock).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Корзина</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px] lg:gap-8">
        <div className="space-y-6">
          <div className="rounded-3xl border border-powder/60 bg-white p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-powder/50 pb-3 text-sm">
              <span className="font-semibold">Позиций: {lines.length}</span>
              <button type="button" onClick={clear} className="text-xs text-muted hover:text-berry">
                Очистить корзину
              </button>
            </div>

            <div className="divide-y divide-powder/50">
              {lines.map((l) => (
                <div key={l.productId + (l.shade ?? "")} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <Link href={`/product/${l.product.slug}`} className="shrink-0">
                    <ProductVisual product={l.product} className="h-24 w-20 rounded-2xl" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-muted">{l.product.brand}</span>
                    <Link href={`/product/${l.product.slug}`} className="font-serif text-lg font-semibold leading-tight hover:text-berry">
                      {l.product.name}
                    </Link>
                    {l.shade && <span className="text-xs text-muted">Оттенок: {l.shade}</span>}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex items-center rounded-full border border-powder bg-cream">
                        <button
                          type="button"
                          className="flex h-8 w-8 items-center justify-center font-bold hover:text-berry"
                          onClick={() => setQty(l.productId, l.qty - 1, l.shade)}
                          aria-label="Уменьшить"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">{l.qty}</span>
                        <button
                          type="button"
                          disabled={l.product.stock > 0 && l.qty >= l.product.stock}
                          className="flex h-8 w-8 items-center justify-center font-bold hover:text-berry disabled:opacity-35"
                          onClick={() => setQty(l.productId, l.qty + 1, l.shade)}
                          aria-label="Увеличить"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{formatPrice(l.lineTotal)}</div>
                        <div className="text-xs text-muted">{formatPrice(l.unitPrice)} / шт</div>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(l.productId, l.shade)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center self-start rounded-full text-muted hover:bg-sand hover:text-berry"
                    aria-label="Удалить"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {suggestions.length > 0 && (
            <section className="rounded-3xl bg-sand/65 p-5 sm:p-6">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <h2 className="font-serif text-2xl font-semibold">
                  {isWholesale || !hasWholesaleDiscount ? "Добавить к заказу" : "Добрать до оптовых цен"}
                </h2>
                <Link href="/" className="text-xs font-medium text-berry hover:underline">
                  Все товары →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {suggestions.map((p) => (
                  <div key={p.id} className="flex flex-col rounded-2xl bg-white p-2.5 ring-1 ring-powder/50">
                    <Link href={`/product/${p.slug}`}>
                      <ProductVisual product={p} className="aspect-[3/4] rounded-xl" />
                    </Link>
                    <div className="mt-2 truncate text-[10px] font-semibold uppercase tracking-wider text-muted">{p.brand}</div>
                    <Link href={`/product/${p.slug}`} className="line-clamp-2 min-h-[2.2rem] text-xs font-semibold leading-snug hover:text-berry">
                      {p.name}
                    </Link>
                    <div className="mt-auto pt-2">
                      <div className="text-sm font-bold">{formatPrice(isWholesale ? p.wholesalePrice : p.price)}</div>
                      <button
                        type="button"
                        onClick={() => add(p, 1, p.shades?.[0])}
                        className="mt-1.5 w-full rounded-xl bg-berry/10 py-1.5 text-xs font-semibold text-berry transition hover:bg-berry hover:text-white"
                      >
                        + Добавить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="h-fit space-y-5 rounded-3xl border border-powder/60 bg-white p-6 lg:sticky lg:top-24">
          {hasWholesaleDiscount && (
            <div className={`rounded-2xl p-4 text-sm ${isWholesale ? "bg-sage/20" : "bg-berry/8"}`}>
              {isWholesale ? (
                <span>
                  🎉 Применены <b>оптовые цены</b>!
                </span>
              ) : (
                <span>
                  Добавьте ещё на <b>{formatPrice(toWholesale)}</b> (по опт. ценам), чтобы получить оптовые цены
                </span>
              )}
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-berry transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Товары, {count} шт</span>
              <span className={isWholesale && retailTotal > subtotal ? "text-muted line-through" : "font-medium"}>
                {formatPrice(retailTotal)}
              </span>
            </div>
            {isWholesale && retailTotal > subtotal && (
              <div className="flex justify-between text-berry">
                <span>Экономия по опту</span>
                <span className="font-semibold">−{formatPrice(retailTotal - subtotal)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted">{bankFeeLabel}</span>
              <span className="font-medium">{formatPrice(bankFee)}</span>
            </div>
          </div>
          <div className="flex items-end justify-between border-t border-powder pt-4">
            <span className="font-semibold">Итого</span>
            <span className="text-2xl font-bold">{formatPrice(total)}</span>
          </div>
          <Link href="/checkout" className="btn btn-primary w-full">
            Оформить заказ
          </Link>
          <Link href="/" className="block text-center text-sm text-muted hover:text-berry">
            Продолжить покупки
          </Link>
        </aside>
      </div>
    </div>
  );
}

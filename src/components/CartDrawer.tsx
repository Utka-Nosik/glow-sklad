"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { ProductVisual } from "./ProductVisual";
import { formatPrice, bankFeeLabel, site } from "@/lib/config";

export function DesktopFloatingCart() {
  const { count, total, drawerOpen, openDrawer, ready } = useCart();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- синхронизация после гидратации внутри Suspense
    setMounted(true);
  }, []);

  const hideFloatingBar = pathname === "/cart" || pathname === "/checkout" || pathname.startsWith("/product/");

  if (!mounted || !ready || count <= 0 || drawerOpen || hideFloatingBar) return null;

  return (
    <div className="pointer-events-none sticky bottom-5 z-30 mx-auto hidden max-w-7xl justify-end px-4 pb-5 md:flex">
      <button
        type="button"
        onClick={openDrawer}
        className="pointer-events-auto flex min-h-12 w-64 items-center justify-between gap-3 rounded-2xl bg-berry px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(176,48,92,0.35)] transition hover:bg-berry-dark"
      >
        <span className="flex items-center gap-2.5">
          <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white/20 px-1.5 text-xs font-bold">
            {count}
          </span>
          <span>Корзина</span>
        </span>
        <span className="flex items-center gap-1.5 text-base font-bold">
          {formatPrice(total)}
          <span aria-hidden>→</span>
        </span>
      </button>
    </div>
  );
}

export function CartDrawer() {
  const {
    lines,
    count,
    subtotal,
    bankFee,
    total,
    retailTotal,
    wholesaleTotal,
    hasWholesaleDiscount,
    isWholesale,
    toWholesale,
    setQty,
    remove,
    drawerOpen,
    closeDrawer,
    ready,
  } = useCart();

  const safeLines = ready ? lines : [];
  const safeCount = ready ? count : 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    if (drawerOpen) {
      document.documentElement.style.overflow = "hidden";
      window.addEventListener("keydown", onKey);
    } else {
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen, closeDrawer]);

  const progress = Math.min(100, (wholesaleTotal / site.wholesaleMin) * 100);

  return (
    <>
      <div
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 z-50 flex items-end justify-end transition-visibility duration-300 sm:items-stretch ${
          drawerOpen ? "pointer-events-auto visible" : "pointer-events-none invisible"
        }`}
      >
        <div
          onClick={closeDrawer}
          className={`fixed inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`relative z-10 flex max-h-[90dvh] w-full flex-col rounded-t-3xl bg-cream shadow-2xl transition-transform duration-300 ease-out sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none ${
            drawerOpen
              ? "translate-y-0 sm:translate-x-0"
              : "translate-y-full sm:translate-y-0 sm:translate-x-full"
          }`}
        >
          <div className="flex justify-center bg-white pt-2.5 sm:hidden">
            <div className="h-1 w-10 rounded-full bg-powder" />
          </div>

          <div className="flex items-center justify-between border-b border-powder/60 bg-white px-5 py-3.5 sm:py-4">
            <h2 className="text-lg font-bold">
              Корзина {safeCount > 0 && <span className="text-sm font-medium text-muted">({safeCount})</span>}
            </h2>
            <button
              type="button"
              onClick={closeDrawer}
              className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
              aria-label="Закрыть корзину"
            >
              ✕
            </button>
          </div>

          {!safeLines.length ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
              <div className="text-5xl">🛍</div>
              <p className="mt-3 text-base font-semibold">Корзина пока пуста</p>
              <p className="mt-1 text-sm text-muted">Выберите нужные средства в каталоге</p>
              <button type="button" onClick={closeDrawer} className="btn btn-primary mt-6 px-6 py-3 text-sm">
                К товарам
              </button>
            </div>
          ) : (
            <>
              {hasWholesaleDiscount && (
                <div className="border-b border-powder/50 bg-white/85 px-5 py-3">
                  <div className="flex items-center justify-between text-xs">
                    {isWholesale ? (
                      <span className="font-semibold text-berry">🎉 Оптовые цены применены!</span>
                    ) : (
                      <span className="text-muted">
                        Ещё <b className="text-ink">{formatPrice(toWholesale)}</b> до оптовых цен
                      </span>
                    )}
                    <span className="text-[11px] text-muted">{Math.round(progress)}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand">
                    <div className="h-full rounded-full bg-berry transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}

              <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 sm:p-4">
                {safeLines.map((l) => (
                  <div key={l.productId + (l.shade ?? "")} className="flex gap-3 rounded-2xl bg-white p-3 shadow-xs">
                    <Link href={`/product/${l.product.slug}`} onClick={closeDrawer} className="shrink-0">
                      <ProductVisual product={l.product} className="h-20 w-16 rounded-xl" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${l.product.slug}`}
                          onClick={closeDrawer}
                          className="line-clamp-2 text-sm font-semibold leading-snug hover:text-berry"
                        >
                          {l.product.brand} · {l.product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(l.productId, l.shade)}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs text-muted hover:bg-sand hover:text-berry"
                          aria-label="Удалить"
                        >
                          ✕
                        </button>
                      </div>
                      {l.shade && <span className="mt-0.5 text-[11px] text-muted">Оттенок {l.shade}</span>}
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center rounded-full border border-powder bg-cream">
                          <button
                            type="button"
                            className="flex h-8 w-8 items-center justify-center text-sm font-bold hover:text-berry"
                            onClick={() => setQty(l.productId, l.qty - 1, l.shade)}
                            aria-label="Уменьшить"
                          >
                            −
                          </button>
                          <span className="w-7 text-center text-xs font-bold">{l.qty}</span>
                          <button
                            type="button"
                            disabled={l.product.stock > 0 && l.qty >= l.product.stock}
                            className="flex h-8 w-8 items-center justify-center text-sm font-bold hover:text-berry disabled:opacity-35"
                            onClick={() => setQty(l.productId, l.qty + 1, l.shade)}
                            aria-label="Увеличить"
                          >
                            +
                          </button>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold">{formatPrice(l.lineTotal)}</div>
                          {l.qty > 1 && <div className="text-[11px] text-muted">{formatPrice(l.unitPrice)} / шт</div>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-powder/60 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-5">
                <div className="mb-2.5 space-y-1 text-xs">
                  <div className="flex justify-between text-muted">
                    <span>Товары, {safeCount} шт</span>
                    <span className="font-medium text-ink">{formatPrice(subtotal)}</span>
                  </div>
                  {isWholesale && retailTotal > subtotal && (
                    <div className="flex justify-between text-berry">
                      <span>Выгода по опту</span>
                      <span className="font-semibold">−{formatPrice(retailTotal - subtotal)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted">
                    <span>{bankFeeLabel}</span>
                    <span className="font-medium text-ink">{formatPrice(bankFee)}</span>
                  </div>
                </div>
                <div className="mb-3.5 flex items-baseline justify-between border-t border-powder/50 pt-2.5">
                  <span className="text-sm font-semibold">Итого</span>
                  <span className="text-2xl font-bold">{formatPrice(total)}</span>
                </div>
                <Link href="/checkout" onClick={closeDrawer} className="btn btn-primary min-h-12 w-full py-3.5 text-sm">
                  Оформить заказ
                </Link>
                <Link
                  href="/cart"
                  onClick={closeDrawer}
                  className="mt-2.5 block text-center text-xs text-muted hover:text-berry"
                >
                  Открыть полную корзину
                </Link>
              </div>
            </>
          )}
        </aside>
      </div>
    </>
  );
}

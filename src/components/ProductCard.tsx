"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/config";
import { ProductVisual } from "./ProductVisual";
import { useCart } from "./CartProvider";

const tagLabels = { hit: "Хит", new: "Новинка", sale: "Скидка" } as const;

export function ProductCard({
  product,
  onRemoveFavorite,
}: {
  product: Product;
  onRemoveFavorite?: (product: Product) => void;
}) {
  const { getQty, add, setQty, isFavorite, toggleFavorite, ready } = useCart();
  const [shade, setShade] = useState<string | undefined>(product.shades?.[0]);
  const qty = ready ? getQty(product.id, shade) : 0;
  const fav = ready && isFavorite(product.id);
  const showWholesale = Boolean(product.hasWholesalePrice && product.wholesalePrice < product.price);

  const handleHeartClick = () => {
    if (fav && onRemoveFavorite) {
      onRemoveFavorite(product);
    } else {
      toggleFavorite(product);
    }
  };

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-powder/50 transition hover:shadow-[0_8px_24px_rgba(58,42,42,0.08)] ${
        product.inStock ? "" : "opacity-85"
      }`}
    >
      <div className="relative overflow-hidden bg-sand/40">
        <Link href={`/product/${product.slug}`} className="block">
          <ProductVisual
            product={product}
            className={`aspect-[3/4] transition duration-300 group-hover:scale-[1.02] ${
              product.inStock ? "" : "grayscale-[30%]"
            }`}
          />
        </Link>

        {!product.inStock ? (
          <div className="pointer-events-none absolute left-2 top-2 sm:left-2.5 sm:top-2.5">
            <span className="rounded-full bg-ink/75 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-xs">
              Нет в наличии
            </span>
          </div>
        ) : (
          product.tags &&
          product.tags.length > 0 && (
            <div className="pointer-events-none absolute left-2 top-2 flex gap-1 sm:left-2.5 sm:top-2.5">
              {product.tags.map((t) => (
                <span
                  key={t}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide sm:px-2.5 ${
                    t === "new" ? "bg-sage text-white" : "bg-berry text-white"
                  }`}
                >
                  {tagLabels[t]}
                </span>
              ))}
            </div>
          )
        )}

        <button
          type="button"
          onClick={handleHeartClick}
          aria-label={fav ? "Убрать из избранного" : "Добавить в избранное"}
          className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition active:scale-90 sm:right-2.5 sm:top-2.5 sm:h-9 sm:w-9 ${
            fav ? "text-berry" : "text-ink/70 hover:text-berry"
          }`}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill={fav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
            <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8 3.6 5 6.8 5c1.9 0 3.6 1 5.2 2.8C13.6 6 15.3 5 17.2 5c3.2 0 5.2 3 4 6.3-1.7 4.4-9.2 9.2-9.2 9.2Z" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="flex flex-1 flex-col p-2.5 sm:p-4">
        <div className="flex items-center justify-between gap-1.5 text-[10px] text-muted sm:text-[11px]">
          <span className="truncate font-semibold uppercase tracking-wider">{product.brand}</span>
          {product.volume && <span className="shrink-0">{product.volume}</span>}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1 line-clamp-2 min-h-[2.3rem] text-[13px] font-semibold leading-snug text-ink transition hover:text-berry sm:min-h-[2.6rem] sm:text-[15px]"
        >
          {product.name}
        </Link>

        {product.shades && (
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {product.shades.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShade(s)}
                className={`h-7 min-w-7 rounded-full border px-1.5 text-[11px] font-semibold transition ${
                  shade === s ? "border-berry bg-berry text-white" : "border-powder bg-cream text-ink hover:border-berry"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto pt-2.5 sm:pt-3">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-2">
            <span className="text-[15px] font-bold leading-tight text-ink sm:text-lg">{formatPrice(product.price)}</span>
            {showWholesale && <span className="text-[11px] font-medium text-berry">Опт {formatPrice(product.wholesalePrice)}</span>}
          </div>

          <div className="mt-2.5">
            {!product.inStock ? (
              <button disabled className="min-h-10 w-full cursor-not-allowed rounded-xl bg-sand py-2 text-xs font-semibold text-muted">
                Нет в наличии
              </button>
            ) : qty > 0 ? (
              <div className="flex min-h-10 items-center justify-between rounded-xl bg-berry/10 p-1 text-berry">
                <button
                  type="button"
                  onClick={() => setQty(product.id, qty - 1, shade)}
                  className="flex h-8 w-9 items-center justify-center rounded-lg bg-white text-base font-bold shadow-2xs active:scale-95 sm:w-10 sm:hover:bg-berry sm:hover:text-white"
                  aria-label="Уменьшить количество"
                >
                  −
                </button>
                <span className="text-xs font-bold sm:text-sm">{qty} шт</span>
                <button
                  type="button"
                  disabled={product.stock > 0 && qty >= product.stock}
                  onClick={() => add(product, 1, shade)}
                  title={product.stock > 0 && qty >= product.stock ? `В наличии ${product.stock} шт` : undefined}
                  className="flex h-8 w-9 items-center justify-center rounded-lg bg-berry text-base font-bold text-white shadow-2xs active:scale-95 disabled:opacity-45 sm:w-10 sm:hover:bg-berry-dark"
                  aria-label="Увеличить количество"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => add(product, 1, shade)}
                className="min-h-10 w-full rounded-xl bg-berry py-2 text-xs font-semibold text-white transition active:scale-[0.98] hover:bg-berry-dark sm:text-sm"
              >
                В корзину
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

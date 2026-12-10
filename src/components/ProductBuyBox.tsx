"use client";

import { useState } from "react";
import type { Product } from "@/lib/products";
import { formatPrice, whatsappLink } from "@/lib/config";
import { useCart } from "./CartProvider";

export function ProductBuyBox({ product }: { product: Product }) {
  const { getQty, add, setQty, openDrawer, ready } = useCart();
  const [shade, setShade] = useState<string | undefined>(product.shades?.[0]);
  const inCart = ready ? getQty(product.id, shade) : 0;
  const showWholesale = Boolean(product.hasWholesalePrice && product.wholesalePrice < product.price);

  return (
    <>
      <div className="mt-6 space-y-4">
        {product.shades && (
          <div>
            <div className="mb-2 text-sm font-semibold">Оттенок: {shade}</div>
            <div className="flex flex-wrap gap-2">
              {product.shades.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setShade(s)}
                  className={`h-11 min-w-11 rounded-full border-2 px-3 text-sm font-semibold transition ${
                    shade === s ? "border-berry bg-berry text-white" : "border-powder bg-white"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {!product.inStock ? (
          <button disabled className="btn btn-outline w-full cursor-not-allowed opacity-70">
            Нет в наличии
          </button>
        ) : inCart > 0 ? (
          <div className="flex gap-3">
            <div className="flex items-center rounded-full border border-berry/30 bg-berry/5 text-berry">
              <button
                type="button"
                className="flex h-12 w-12 items-center justify-center text-xl font-bold"
                onClick={() => setQty(product.id, inCart - 1, shade)}
                aria-label="Меньше"
              >
                −
              </button>
              <span className="w-10 text-center font-bold">{inCart}</span>
              <button
                type="button"
                disabled={product.stock > 0 && inCart >= product.stock}
                className="flex h-12 w-12 items-center justify-center text-xl font-bold disabled:opacity-40"
                onClick={() => add(product, 1, shade)}
                aria-label="Больше"
              >
                +
              </button>
            </div>
            <button type="button" onClick={openDrawer} className="btn btn-primary flex-1">
              Перейти в корзину
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => add(product, 1, shade)} className="btn btn-primary min-h-12 w-full">
            Добавить в корзину — {formatPrice(product.price)}
          </button>
        )}

        <a
          href={whatsappLink(`Здравствуйте! Интересует ${product.brand} ${product.name}`)}
          target="_blank"
          rel="noreferrer"
          className="block text-center text-sm text-berry hover:underline"
        >
          Задать вопрос в WhatsApp
        </a>
      </div>

      {/* Закреплённая нижняя панель покупки на телефоне */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-powder/70 bg-white/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-3">
          <div className="shrink-0">
            <div className="text-base font-bold leading-tight">{formatPrice(product.price)}</div>
            {showWholesale && <div className="text-[11px] font-medium text-berry">Опт {formatPrice(product.wholesalePrice)}</div>}
          </div>

          {!product.inStock ? (
            <button disabled className="min-h-11 flex-1 rounded-xl bg-sand text-sm font-semibold text-muted">
              Нет в наличии
            </button>
          ) : inCart > 0 ? (
            <div className="flex flex-1 items-center gap-2">
              <div className="flex items-center rounded-xl bg-berry/10 p-1 text-berry">
                <button
                  type="button"
                  onClick={() => setQty(product.id, inCart - 1, shade)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white font-bold"
                  aria-label="Уменьшить"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-bold">{inCart}</span>
                <button
                  type="button"
                  disabled={product.stock > 0 && inCart >= product.stock}
                  onClick={() => add(product, 1, shade)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-berry font-bold text-white disabled:opacity-45"
                  aria-label="Увеличить"
                >
                  +
                </button>
              </div>
              <button type="button" onClick={openDrawer} className="min-h-11 flex-1 rounded-xl bg-berry px-3 text-sm font-semibold text-white">
                Корзина
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => add(product, 1, shade)}
              className="min-h-11 flex-1 rounded-xl bg-berry px-4 text-sm font-semibold text-white active:scale-[0.98]"
            >
              В корзину
            </button>
          )}
        </div>
      </div>
    </>
  );
}

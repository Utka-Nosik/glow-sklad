"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { brands, categories, products, type SkinType } from "@/lib/products";
import { site } from "@/lib/config";
import { ProductCard } from "./ProductCard";

const skinTypes: SkinType[] = ["Жирная", "Сухая", "Чувствительная", "Проблемная", "Комбинированная"];
type Sort = "popular" | "cheap" | "expensive" | "new";

export function Storefront({
  initialCategory = "",
  initialBrand = "",
  initialQuery = "",
}: {
  initialCategory?: string;
  initialBrand?: string;
  initialQuery?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState(initialBrand);
  const [skin, setSkin] = useState("");
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<Sort>("popular");
  const [showFilters, setShowFilters] = useState(Boolean(initialBrand));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (!category || p.category === category) &&
        (!brand || p.brand === brand) &&
        (!skin || p.skinTypes.includes(skin as SkinType) || p.skinTypes.includes("Все типы")) &&
        (!q || `${p.name} ${p.brand} ${p.description}`.toLowerCase().includes(q)),
    );
    if (sort === "popular") return list;
    return [...list].sort((a, b) => {
      if (sort === "cheap") return a.price - b.price;
      if (sort === "expensive") return b.price - a.price;
      return Number(b.tags?.includes("new") ?? 0) - Number(a.tags?.includes("new") ?? 0);
    });
  }, [category, brand, skin, query, sort]);

  const activeFiltersCount = Number(Boolean(brand)) + Number(Boolean(skin));
  const hasFilters = Boolean(category || brand || skin || query);

  const resetAll = () => {
    setCategory("");
    setBrand("");
    setSkin("");
    setQuery("");
  };

  return (
    <div className="mx-auto max-w-7xl px-3 pb-28 pt-3 sm:px-4 sm:pb-24 sm:pt-6">
      {/* Компактная строка: поиск + фильтры + сортировка (text-base на мобилке = нет автозума на iPhone) */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Найти товар или бренд…"
            className="w-full rounded-xl border border-powder/80 bg-white py-2.5 pl-10 pr-4 text-base outline-none transition focus:border-berry sm:text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`min-h-11 rounded-xl border px-3.5 py-2 text-sm font-medium transition sm:min-h-10 ${
              showFilters || activeFiltersCount > 0
                ? "border-berry bg-berry/5 text-berry"
                : "border-powder/80 bg-white text-ink hover:border-berry"
            }`}
          >
            Фильтры{activeFiltersCount > 0 && ` (${activeFiltersCount})`}
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Сортировка"
            className="min-h-11 rounded-xl border border-powder/80 bg-white px-3 py-2 text-base outline-none focus:border-berry sm:min-h-10 sm:text-sm"
          >
            <option value="popular">Популярные</option>
            <option value="cheap">Дешевле</option>
            <option value="expensive">Дороже</option>
            <option value="new">Новинки</option>
          </select>
        </div>
      </div>

      {/* Категории — border вместо ring, чтобы обводка никогда не обрезалась по краям */}
      <div className="no-scrollbar -mx-3 mt-3 flex items-center gap-1.5 overflow-x-auto px-3 py-1 sm:mx-0 sm:gap-2 sm:px-0 md:flex-wrap">
        <Pill active={!category} onClick={() => setCategory("")}>
          Все <span className="opacity-65">{products.length}</span>
        </Pill>
        {categories.map((c) => {
          const n = products.filter((p) => p.category === c.id).length;
          return (
            <Pill key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
              {c.name} <span className="opacity-65">{n}</span>
            </Pill>
          );
        })}
      </div>

      {/* Мобильный Bottom Sheet / Десктоп-панель фильтров */}
      {showFilters && (
        <>
          <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] sm:hidden" onClick={() => setShowFilters(false)} />
          <div className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:static sm:z-auto sm:mt-3 sm:rounded-2xl sm:p-4 sm:shadow-none sm:ring-1 sm:ring-powder/50">
            <div className="mb-4 flex items-center justify-between sm:hidden">
              <span className="text-base font-bold">Фильтры</span>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-muted"
                aria-label="Закрыть фильтры"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <div>
                <div className="mb-1.5 text-xs font-semibold text-muted sm:hidden">Бренд</div>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  aria-label="Бренд"
                  className="w-full rounded-xl border border-powder/80 bg-cream px-3 py-2.5 text-base outline-none focus:border-berry sm:w-auto sm:py-2 sm:text-sm"
                >
                  <option value="">Все бренды</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-semibold text-muted sm:hidden">Тип кожи</div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 hidden text-xs font-medium text-muted sm:inline">Кожа:</span>
                  {skinTypes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSkin(skin === s ? "" : s)}
                      className={`rounded-full border px-3.5 py-2 text-xs font-medium transition sm:px-3 sm:py-1 ${
                        skin === s ? "border-berry bg-berry text-white" : "border-powder bg-cream hover:border-berry"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="text-left text-xs font-semibold text-berry hover:underline sm:ml-auto"
                >
                  Сбросить фильтры
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="btn btn-primary mt-5 w-full py-3 text-sm sm:hidden"
            >
              Показать товары ({filtered.length})
            </button>
          </div>
        </>
      )}

      {/* Компактная полоса про опт — 1 строка на телефоне, не съедает экран */}
      <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-muted sm:mt-3.5">
        <span className="shrink-0">Товаров: {filtered.length}</span>
        <Link href="/opt" className="truncate rounded-full bg-berry/10 px-3 py-1 font-medium text-berry hover:bg-berry/15">
          Опт от {site.wholesaleMin.toLocaleString("ru-RU")} ₸ в корзине →
        </Link>
      </div>

      {/* Сетка товаров */}
      {filtered.length ? (
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center">
          <p className="font-semibold">Ничего не найдено</p>
          <p className="mt-1 text-sm text-muted">Попробуйте другой запрос или сбросьте фильтры</p>
          <button type="button" onClick={resetAll} className="btn btn-primary mt-4 px-5 py-2.5 text-sm">
            Показать все товары
          </button>
        </div>
      )}
    </div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-9 shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition sm:px-4 sm:text-sm ${
        active ? "border-berry bg-berry text-white shadow-xs" : "border-powder bg-white text-ink hover:border-berry"
      }`}
    >
      {children}
    </button>
  );
}

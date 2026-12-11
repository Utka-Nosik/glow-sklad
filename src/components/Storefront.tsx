"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  categories,
  cosmeticCategories,
  supplementCategories,
  type Product,
  type StoreSection,
} from "@/lib/products";
import { formatPrice, site } from "@/lib/config";
import { ProductCard } from "./ProductCard";
import { useCart } from "./CartProvider";

type SectionTab = StoreSection | "all";
type Sort = "popular" | "cheap" | "expensive";
const PAGE_SIZE = 24;

const PRICE_PRESETS: Array<{ label: string; min: string; max: string }> = [
  { label: "До 3 000 ₸", min: "", max: "3000" },
  { label: "3 000 – 6 000 ₸", min: "3000", max: "6000" },
  { label: "6 000 – 10 000 ₸", min: "6000", max: "10000" },
  { label: "От 10 000 ₸", min: "10000", max: "" },
];

function resolveInitialSection(
  products: Product[],
  initialSection: string,
  initialCategory: string,
  initialBrand: string,
): SectionTab {
  if (initialSection === "cosmetics" || initialSection === "vitamins" || initialSection === "all") {
    return initialSection;
  }
  if (initialCategory === "vitamins") return "vitamins";
  if (initialCategory) return "cosmetics";
  if (initialBrand) {
    const hasCosm = products.some((p) => p.brand === initialBrand && p.section === "cosmetics");
    const hasVit = products.some((p) => p.brand === initialBrand && p.section === "vitamins");
    if (hasVit && !hasCosm) return "vitamins";
    if (hasCosm && !hasVit) return "cosmetics";
    return "all";
  }
  return "all";
}

export function Storefront({
  products,
  initialSection = "",
  initialCategory = "",
  initialBrand = "",
  initialQuery = "",
}: {
  products: Product[];
  brands?: string[];
  initialSection?: string;
  initialCategory?: string;
  initialBrand?: string;
  initialQuery?: string;
}) {
  const { registerProducts } = useCart();
  const [section, setSection] = useState<SectionTab>(() =>
    resolveInitialSection(products, initialSection, initialCategory, initialBrand),
  );
  const [category, setCategory] = useState(initialCategory === "vitamins" ? "" : initialCategory);
  const [subVit, setSubVit] = useState("");
  const [brand, setBrand] = useState(initialBrand);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<Sort>("popular");
  const [showFilters, setShowFilters] = useState(Boolean(initialBrand));
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    registerProducts(products);
  }, [products, registerProducts]);

  // Общие счётчики разделов
  const sectionCounts = useMemo(() => {
    let cosmetics = 0;
    let vitamins = 0;
    for (const p of products) {
      if (p.section === "vitamins") vitamins++;
      else cosmetics++;
    }
    return { cosmetics, vitamins, all: products.length };
  }, [products]);

  // Товары выбранного раздела (до подкатегорий/поиска/фильтров)
  const sectionProducts = useMemo(() => {
    if (section === "all") return products;
    return products.filter((p) => p.section === section);
  }, [products, section]);

  // Счётчики подкатегорий для текущего раздела
  const subCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of sectionProducts) {
      const key = section === "vitamins" ? (p.supplementCategory ?? "other") : p.category;
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [sectionProducts, section]);

  // Бренды текущего раздела
  const sectionBrands = useMemo(
    () => Array.from(new Set(sectionProducts.map((p) => p.brand))).sort((a, b) => a.localeCompare(b, "ru")),
    [sectionProducts],
  );

  // Топ-10 брендов в наличии для текущего раздела
  const topBrands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of sectionProducts) {
      if (!p.inStock || p.brand === "GLOW SKLAD" || p.brand === "БАДЫ") continue;
      counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name]) => name);
  }, [sectionProducts]);

  const sectionInStockCount = useMemo(
    () => sectionProducts.reduce((acc, p) => acc + (p.inStock ? 1 : 0), 0),
    [sectionProducts],
  );

  const minVal = minPrice.trim() ? Number(minPrice) : null;
  const maxVal = maxPrice.trim() ? Number(maxPrice) : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sectionProducts.filter((p) => {
      if (section === "vitamins") {
        if (subVit && (p.supplementCategory ?? "other") !== subVit) return false;
      } else {
        if (category && p.category !== category) return false;
      }
      if (brand && p.brand !== brand) return false;
      if (onlyInStock && !p.inStock) return false;
      if (minVal !== null && Number.isFinite(minVal) && p.price < minVal) return false;
      if (maxVal !== null && Number.isFinite(maxVal) && p.price > maxVal) return false;
      if (q && !`${p.name} ${p.brand} ${p.barcode ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sort === "popular") return list;

    // Товары «Нет в наличии» ВСЕГДА остаются строго в самом низу при любой сортировке
    return [...list].sort((a, b) => {
      if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
      if (sort === "cheap") return a.price - b.price;
      return b.price - a.price;
    });
  }, [sectionProducts, section, category, subVit, brand, onlyInStock, minVal, maxVal, query, sort]);

  // Умная подсказка: если покупатель ищет товар из соседнего раздела (например, "пороро" в косметике)
  const otherSectionHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || section === "all") return null;
    const other: StoreSection = section === "cosmetics" ? "vitamins" : "cosmetics";
    const count = products.reduce((acc, p) => {
      if (p.section !== other) return acc;
      if (`${p.name} ${p.brand} ${p.barcode ?? ""}`.toLowerCase().includes(q)) return acc + 1;
      return acc;
    }, 0);
    return count > 0 ? { section: other, count } : null;
  }, [products, query, section]);

  const inStockFilteredCount = useMemo(
    () => filtered.reduce((acc, p) => acc + (p.inStock ? 1 : 0), 0),
    [filtered],
  );

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const remaining = Math.max(0, filtered.length - visible.length);

  const hasPriceFilter = Boolean(minPrice.trim() || maxPrice.trim());
  const activeFiltersCount = Number(Boolean(brand)) + Number(onlyInStock) + Number(hasPriceFilter);
  const hasAnyFilter = Boolean(category || subVit || brand || onlyInStock || hasPriceFilter || query);

  const switchSection = (next: SectionTab) => {
    if (next === section) return;
    setSection(next);
    setCategory("");
    setSubVit("");
    setBrand("");
    setVisibleCount(PAGE_SIZE);
  };

  const resetFiltersOnly = () => {
    setBrand("");
    setOnlyInStock(false);
    setMinPrice("");
    setMaxPrice("");
    setVisibleCount(PAGE_SIZE);
  };

  const resetAll = () => {
    setCategory("");
    setSubVit("");
    setQuery("");
    resetFiltersOnly();
  };

  const applyPricePreset = (min: string, max: string) => {
    const isSame = minPrice === min && maxPrice === max;
    setMinPrice(isSame ? "" : min);
    setMaxPrice(isSame ? "" : max);
    setVisibleCount(PAGE_SIZE);
  };

  const formatPriceChip = () => {
    if (minVal && maxVal) return `${formatPrice(minVal)} – ${formatPrice(maxVal)}`;
    if (minVal) return `От ${formatPrice(minVal)}`;
    if (maxVal) return `До ${formatPrice(maxVal)}`;
    return "";
  };

  const activeCategoryPills =
    section === "vitamins" ? supplementCategories : section === "cosmetics" ? cosmeticCategories : categories;

  const activeSub = section === "vitamins" ? subVit : category;
  const setActiveSub = (id: string) => {
    if (section === "vitamins") setSubVit(id);
    else setCategory(id);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="mx-auto max-w-7xl px-3 pb-28 pt-3 sm:px-4 sm:pb-24 sm:pt-5">
      {/* Главный переключатель разделов: Все (по умолчанию) | Косметика | Витамины и БАДы */}
      <div
        role="tablist"
        aria-label="Разделы каталога"
        className="mb-3 grid grid-cols-[0.75fr_1.05fr_1.4fr] gap-1 rounded-2xl border border-powder/80 bg-white p-1 shadow-2xs sm:mb-4 sm:inline-flex sm:w-auto sm:gap-1.5"
      >
        <SectionButton
          active={section === "all"}
          onClick={() => switchSection("all")}
          count={sectionCounts.all}
        >
          Все
        </SectionButton>
        <SectionButton
          active={section === "cosmetics"}
          onClick={() => switchSection("cosmetics")}
          count={sectionCounts.cosmetics}
        >
          Косметика
        </SectionButton>
        <SectionButton
          active={section === "vitamins"}
          onClick={() => switchSection("vitamins")}
          count={sectionCounts.vitamins}
        >
          Витамины и БАДы
        </SectionButton>
      </div>

      {/* Поиск + фильтры + сортировка */}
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
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder={
              section === "vitamins"
                ? "Найти витамины, коллаген или БАД…"
                : section === "cosmetics"
                  ? "Найти косметику, бренд или штрихкод…"
                  : "Найти товар, бренд или штрихкод…"
            }
            className="w-full rounded-xl border border-powder/80 bg-white py-2.5 pl-10 pr-4 text-base outline-none transition focus:border-berry sm:text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition sm:min-h-10 ${
              showFilters || activeFiltersCount > 0
                ? "border-berry bg-berry/5 text-berry"
                : "border-powder/80 bg-white text-ink hover:border-berry"
            }`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
            </svg>
            <span>Фильтры{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}</span>
          </button>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as Sort);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Сортировка"
            className="min-h-11 rounded-xl border border-powder/80 bg-white px-3 py-2 text-base outline-none focus:border-berry sm:min-h-10 sm:text-sm"
          >
            <option value="popular">Популярные</option>
            <option value="cheap">Сначала дешевле</option>
            <option value="expensive">Сначала дороже</option>
          </select>
        </div>
      </div>

      {/* Подкатегории текущего раздела */}
      <div className="no-scrollbar -mx-3 mt-3 flex items-center gap-1.5 overflow-x-auto px-3 py-1 sm:mx-0 sm:gap-2 sm:px-0 md:flex-wrap">
        <Pill active={!activeSub} onClick={() => setActiveSub("")}>
          Все <span className="opacity-65">{sectionProducts.length}</span>
        </Pill>
        {activeCategoryPills.map((c) => {
          const n = subCounts.get(c.id) ?? 0;
          if (n === 0) return null;
          return (
            <Pill key={c.id} active={activeSub === c.id} onClick={() => setActiveSub(c.id)}>
              {c.name} <span className="opacity-65">{n}</span>
            </Pill>
          );
        })}
      </div>

      {/* Панель фильтров */}
      {showFilters && (
        <>
          <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] sm:hidden" onClick={() => setShowFilters(false)} />
          <div className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:static sm:z-auto sm:mt-3 sm:max-h-none sm:overflow-visible sm:rounded-2xl sm:p-5 sm:shadow-none sm:ring-1 sm:ring-powder/60">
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

            <div className="grid gap-5 md:grid-cols-[auto_1fr_1.3fr]">
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Наличие</div>
                <div className="inline-flex w-full rounded-xl bg-cream p-1 ring-1 ring-powder/70 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyInStock(false);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`flex-1 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:flex-initial ${
                      !onlyInStock ? "bg-white text-ink shadow-xs" : "text-muted hover:text-ink"
                    }`}
                  >
                    Все ({sectionProducts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyInStock(true);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`flex-1 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:flex-initial ${
                      onlyInStock ? "bg-berry text-white shadow-xs" : "text-muted hover:text-ink"
                    }`}
                  >
                    В наличии ({sectionInStockCount})
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Цена, ₸</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={500}
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value.replace(/\D/g, ""));
                      setVisibleCount(PAGE_SIZE);
                    }}
                    placeholder="От 300"
                    className="w-full rounded-xl border border-powder/80 bg-cream px-3 py-2 text-base outline-none transition focus:border-berry focus:bg-white sm:text-sm"
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={500}
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value.replace(/\D/g, ""));
                      setVisibleCount(PAGE_SIZE);
                    }}
                    placeholder="До 50 000"
                    className="w-full rounded-xl border border-powder/80 bg-cream px-3 py-2 text-base outline-none transition focus:border-berry focus:bg-white sm:text-sm"
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PRICE_PRESETS.map((preset) => {
                    const active = minPrice === preset.min && maxPrice === preset.max;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyPricePreset(preset.min, preset.max)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                          active
                            ? "border-berry bg-berry text-white"
                            : "border-powder bg-cream/70 text-ink hover:border-berry"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">Бренд</span>
                  {activeFiltersCount > 0 && (
                    <button
                      type="button"
                      onClick={resetFiltersOnly}
                      className="text-xs font-semibold text-berry hover:underline"
                    >
                      Сбросить фильтры
                    </button>
                  )}
                </div>
                <select
                  value={brand}
                  onChange={(e) => {
                    setBrand(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  aria-label="Бренд"
                  className="w-full rounded-xl border border-powder/80 bg-cream px-3 py-2 text-base outline-none transition focus:border-berry focus:bg-white sm:text-sm"
                >
                  <option value="">Все бренды ({sectionBrands.length})</option>
                  {sectionBrands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                {topBrands.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {topBrands.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => {
                          setBrand(brand === b ? "" : b);
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                          brand === b
                            ? "border-berry bg-berry text-white"
                            : "border-powder bg-cream/70 text-ink hover:border-berry"
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                )}
              </div>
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

      {/* Активные чипы выбранных фильтров */}
      {activeFiltersCount > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {onlyInStock && <FilterChip onRemove={() => setOnlyInStock(false)}>Только в наличии</FilterChip>}
          {brand && <FilterChip onRemove={() => setBrand("")}>Бренд: {brand}</FilterChip>}
          {hasPriceFilter && (
            <FilterChip
              onRemove={() => {
                setMinPrice("");
                setMaxPrice("");
              }}
            >
              Цена: {formatPriceChip()}
            </FilterChip>
          )}
          <button type="button" onClick={resetFiltersOnly} className="ml-1 text-xs font-medium text-muted hover:text-berry">
            Очистить всё
          </button>
        </div>
      )}

      {/* Умная подсказка о совпадениях в соседнем разделе при поиске */}
      {otherSectionHits && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-berry/25 bg-berry/5 px-3.5 py-2.5 text-xs sm:text-sm">
          <span className="text-ink">
            В разделе <b>«{otherSectionHits.section === "vitamins" ? "Витамины и БАДы" : "Косметика"}»</b> найдено{" "}
            <b>{otherSectionHits.count}</b> товаров по этому запросу
          </span>
          <button
            type="button"
            onClick={() => switchSection(otherSectionHits.section)}
            className="font-semibold text-berry hover:underline"
          >
            Перейти →
          </button>
        </div>
      )}

      {/* Строка статуса и опта */}
      <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-muted sm:mt-3.5">
        <span className="truncate">
          Товаров: <b className="text-ink">{filtered.length}</b> · в наличии {inStockFilteredCount}
        </span>
        <Link href="/opt" className="shrink-0 rounded-full bg-berry/10 px-3 py-1 font-medium text-berry hover:bg-berry/15">
          Опт от {site.wholesaleMin.toLocaleString("ru-RU")} ₸ →
        </Link>
      </div>

      {/* Сетка товаров */}
      {visible.length ? (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {remaining > 0 && (
            <div className="mt-7 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-powder bg-white px-7 py-2.5 text-sm font-semibold text-ink shadow-xs transition hover:border-berry hover:text-berry active:scale-[0.98]"
              >
                Показать ещё {Math.min(PAGE_SIZE, remaining)} из {remaining}
              </button>
              <span className="text-xs text-muted">
                Показано {visible.length} из {filtered.length}
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 rounded-2xl bg-white p-10 text-center">
          <p className="font-semibold">Ничего не найдено</p>
          <p className="mt-1 text-sm text-muted">Попробуйте другой запрос, сбросьте фильтры или откройте другой раздел</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2.5">
            {otherSectionHits && (
              <button
                type="button"
                onClick={() => switchSection(otherSectionHits.section)}
                className="btn btn-primary px-5 py-2.5 text-sm"
              >
                Смотреть в «{otherSectionHits.section === "vitamins" ? "Витамины и БАДы" : "Косметика"}» ({otherSectionHits.count})
              </button>
            )}
            {hasAnyFilter && (
              <button type="button" onClick={resetAll} className="btn btn-outline px-5 py-2.5 text-sm">
                Сбросить фильтры
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SectionButton({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition sm:px-5 sm:text-sm ${
        active
          ? "bg-berry text-white shadow-xs"
          : "text-ink/80 hover:bg-cream hover:text-ink"
      }`}
    >
      <span className="truncate">{children}</span>
      <span
        className={`hidden rounded-full px-1.5 py-0.5 text-[10px] font-bold sm:inline-block ${
          active ? "bg-white/20 text-white" : "bg-sand text-muted"
        }`}
      >
        {count}
      </span>
    </button>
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

function FilterChip({ onRemove, children }: { onRemove: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex items-center gap-1.5 rounded-full bg-berry/10 px-3 py-1 text-xs font-medium text-berry transition hover:bg-berry/15"
    >
      <span>{children}</span>
      <span aria-hidden className="text-[11px] opacity-75">✕</span>
    </button>
  );
}

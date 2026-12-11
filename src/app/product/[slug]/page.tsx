import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getCategory } from "@/lib/products";
import { getPalomaProductBySlugOrId } from "@/lib/paloma";
import { formatPrice, site } from "@/lib/config";
import { ProductVisual } from "@/components/ProductVisual";
import { ProductCard } from "@/components/ProductCard";
import { ProductBuyBox } from "@/components/ProductBuyBox";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  await connection();
  try {
    const { slug } = await params;
    const { product } = await getPalomaProductBySlugOrId(slug);
    return product ? { title: `${product.brand} ${product.name}`, description: product.description } : {};
  } catch {
    return {};
  }
}

async function ProductContent({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  await connection();
  const { slug } = await params;
  const { product, catalog } = await getPalomaProductBySlugOrId(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const showWholesale = Boolean(product.hasWholesalePrice && product.wholesalePrice < product.price);
  const related = catalog.products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.inStock &&
        p.section === product.section &&
        (p.brand === product.brand || p.category === product.category),
    )
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 md:py-10">
      <nav className="mb-6 text-sm text-muted">
        <Link href={`/?section=${product.section}`} className="hover:text-berry">
          ← {product.section === "vitamins" ? "Витамины и БАДы" : "Косметика"}
        </Link>
        {category && product.section === "cosmetics" && (
          <>
            {" / "}
            <Link href={`/?section=cosmetics&category=${category.id}`} className="hover:text-berry">
              {category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <ProductVisual product={product} className="aspect-[3/4] rounded-[2rem]" />

        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">{product.brand}</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                product.inStock ? "bg-sage/20 text-[#4a633b]" : "bg-sand text-muted"
              }`}
            >
              {product.inStock ? `В наличии · ${product.stock} шт` : "Нет в наличии"}
            </span>
          </div>

          <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight sm:text-4xl md:text-5xl">{product.name}</h1>
          {product.volume && <p className="mt-2 text-muted">Объём / фасовка: {product.volume}</p>}

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-2xl bg-white px-5 py-3">
              <div className="text-xs text-muted">Розничная цена</div>
              <div className="text-2xl font-bold">{formatPrice(product.price)}</div>
            </div>
            {showWholesale && (
              <div className="rounded-2xl bg-berry/10 px-5 py-3">
                <div className="text-xs text-berry">Оптом (от {site.wholesaleMin.toLocaleString("ru-RU")} ₸)</div>
                <div className="text-2xl font-bold text-berry">{formatPrice(product.wholesalePrice)}</div>
              </div>
            )}
          </div>

          <ProductBuyBox product={product} />

          <p className="mt-8 leading-relaxed">{product.description}</p>

          <ul className="mt-6 space-y-2">
            {product.benefits.map((b) => (
              <li key={b} className="pill bg-white">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-berry text-[10px] text-white">✓</span> {b}
              </li>
            ))}
          </ul>

          <div className="mt-6 text-sm">
            <span className="font-semibold">Тип кожи: </span>
            <span className="text-muted">{product.skinTypes.join(", ")}</span>
          </div>
          {product.howToUse && (
            <div className="mt-6 rounded-2xl bg-sand p-5 text-sm">
              <div className="mb-1 font-semibold">Способ применения</div>
              <p className="text-muted">{product.howToUse}</p>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 font-serif text-3xl font-semibold">Похожие товары в наличии</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-24 text-center text-muted">Загрузка товара…</div>}>
      <ProductContent params={params} />
    </Suspense>
  );
}

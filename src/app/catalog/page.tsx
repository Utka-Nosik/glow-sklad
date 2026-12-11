import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Storefront } from "@/components/Storefront";
import { getPalomaCatalog } from "@/lib/paloma";

export const metadata: Metadata = { title: "Каталог" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function CatalogWithParams({ searchParams }: { searchParams: PageProps<"/catalog">["searchParams"] }) {
  await connection();
  const [sp, catalog] = await Promise.all([
    searchParams,
    getPalomaCatalog().catch((err) => {
      console.error("[Catalog] Failed to load catalog:", err instanceof Error ? err.message : err);
      return null;
    }),
  ]);

  if (!catalog) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold">Каталог временно обновляется</h1>
        <p className="mt-2 text-sm text-muted">Попробуйте обновить страницу через пару секунд.</p>
        <Link href="/catalog" className="btn btn-primary mt-6">
          Обновить
        </Link>
      </div>
    );
  }

  return (
    <Storefront
      key={`${first(sp.section)}|${first(sp.category)}|${first(sp.brand)}|${first(sp.q)}`}
      products={catalog.products}
      brands={catalog.brands}
      initialSection={first(sp.section)}
      initialCategory={first(sp.category)}
      initialBrand={first(sp.brand)}
      initialQuery={first(sp.q)}
    />
  );
}

export default function CatalogPage({ searchParams }: PageProps<"/catalog">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-center text-muted">Загрузка каталога…</div>}>
      <CatalogWithParams searchParams={searchParams} />
    </Suspense>
  );
}

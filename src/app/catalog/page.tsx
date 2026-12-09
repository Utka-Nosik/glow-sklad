import type { Metadata } from "next";
import { Suspense } from "react";
import { Storefront } from "@/components/Storefront";

export const metadata: Metadata = { title: "Каталог" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function CatalogWithParams({ searchParams }: { searchParams: PageProps<"/catalog">["searchParams"] }) {
  const sp = await searchParams;
  return (
    <Storefront
      key={`${first(sp.category)}|${first(sp.brand)}|${first(sp.q)}`}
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

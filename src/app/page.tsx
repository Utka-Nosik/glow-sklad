import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Storefront } from "@/components/Storefront";
import { getPalomaCatalog } from "@/lib/paloma";

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function HomeStorefront({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  await connection();
  const [sp, catalog] = await Promise.all([
    searchParams,
    getPalomaCatalog().catch((err) => {
      console.error("[Home] Failed to load catalog:", err instanceof Error ? err.message : err);
      return null;
    }),
  ]);

  if (!catalog) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold">Каталог временно обновляется</h1>
        <p className="mt-2 text-sm text-muted">
          Не удалось получить актуальные остатки из системы учёта. Обновите страницу через пару секунд.
        </p>
        <Link href="/" className="btn btn-primary mt-6">
          Обновить страницу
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

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-center text-muted">Загрузка каталога…</div>}>
      <HomeStorefront searchParams={searchParams} />
    </Suspense>
  );
}

import { Suspense } from "react";
import { Storefront } from "@/components/Storefront";

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function HomeStorefront({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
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

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-center text-muted">Загрузка товаров…</div>}>
      <HomeStorefront searchParams={searchParams} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getPalomaCatalog } from "@/lib/paloma";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "О нас" };

async function LiveBrandsList() {
  await connection();
  const catalog = await getPalomaCatalog().catch(() => null);
  const carriedBrands = catalog
    ? Array.from(
        new Set(
          catalog.products
            .filter((p) => p.inStock && p.brand !== "GLOW SKLAD" && p.brand !== "БАДЫ")
            .map((p) => p.brand),
        ),
      )
        .sort((a, b) => a.localeCompare(b, "ru"))
        .slice(0, 32)
    : ["SKIN1004", "ROUND LAB", "DR. ALTHEA", "AXIS-Y", "CELIMAX", "CENTELLIAN 24", "DR.HANA", "POM 7"];

  return (
    <div className="flex flex-wrap gap-2.5">
      {carriedBrands.map((b) => (
        <Link
          key={b}
          href={`/?brand=${encodeURIComponent(b)}`}
          className="border border-ink/20 px-4 py-2 text-sm font-medium text-ink transition hover:border-berry hover:bg-berry hover:text-white"
        >
          {b}
        </Link>
      ))}
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pt-14">
      <div className="grid gap-10 border-b border-ink/15 pb-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-berry">О магазине</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] sm:text-6xl">
            Корейский уход и витамины <span className="italic text-berry">со склада в Алматы</span>
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
            GLOW SKLAD — это прямой склад-бутик в ТЦ «Адем 3». Мы возим оригинальную корейскую косметику, коллаген и детские
            витамины напрямую от поставщиков, поэтому держим честные цены без лишних наценок — и для розницы, и для опта.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-primary text-sm">
              Смотреть товары
            </Link>
            <Link href="/contacts" className="btn btn-outline text-sm">
              Как добраться
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-[1.2fr_1fr] gap-3">
          <div className="relative aspect-[3/4] overflow-hidden bg-sand">
            <Image src="/images/boutique.jpg" alt="Полки бутика GLOW SKLAD в Алматы" fill className="object-cover" sizes="(max-width: 1024px) 55vw, 320px" />
          </div>
          <div className="relative mt-8 aspect-[3/4] overflow-hidden bg-sand">
            <Image src="/images/hero.jpg" alt="Корейская косметика GLOW SKLAD" fill className="object-cover object-right" sizes="(max-width: 1024px) 45vw, 260px" />
          </div>
        </div>
      </div>

      <section className="grid gap-6 border-b border-ink/15 py-12 md:grid-cols-[240px_1fr]">
        <div>
          <h2 className="font-serif text-2xl font-semibold">Бренды в наличии</h2>
          <p className="mt-1 text-xs text-muted">Нажмите на бренд, чтобы открыть товары</p>
        </div>
        <Suspense fallback={<div className="text-sm text-muted">Загрузка брендов…</div>}>
          <LiveBrandsList />
        </Suspense>
      </section>

      <section className="grid gap-6 py-12 md:grid-cols-[240px_1fr]">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Отзывы покупателей</div>
        <div>
          <blockquote className="font-serif text-2xl italic leading-snug text-ink sm:text-3xl">
            «Качественная продукция и отличный ассортимент. Если ищете хорошие витамины и полезные товары — обязательно загляните!»
          </blockquote>
          <div className="mt-4 flex items-center gap-3 text-xs text-muted">
            <span>Из актуального «Отзывы💛»</span>
            <span>·</span>
            <a href={site.instagram} target="_blank" rel="noreferrer" className="font-semibold text-berry hover:underline">
              @glow_sklad в Instagram ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

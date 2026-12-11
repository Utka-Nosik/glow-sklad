import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getPalomaCatalog } from "@/lib/paloma";
import { site, whatsappLink } from "@/lib/config";
import { InstagramIcon, WhatsAppIcon } from "@/components/Icons";

export const metadata: Metadata = { title: "О нас" };

const showcaseItems = [
  {
    src: "/images/products/skin1004-centella-ampoule.jpg",
    alt: "SKIN1004 Centella Ampoule",
    brand: "SKIN1004",
  },
  {
    src: "/images/products/round-lab-dokdo-toner.jpg",
    alt: "Round Lab 1025 Dokdo Toner",
    brand: "ROUND LAB",
  },
  {
    src: "/images/products/dr-althea-345-relief-serum.jpg",
    alt: "Dr.Althea 345 Relief Serum",
    brand: "DR. ALTHEA",
  },
  {
    src: "/images/products/centellian24-madeca-cream-zero.jpg",
    alt: "Centellian24+ Madeca Cream ZERO",
    brand: "CENTELLIAN 24",
  },
];

async function LiveStoreStatsAndBrands() {
  await connection();
  const catalog = await getPalomaCatalog().catch(() => null);

  const inStockCount = catalog?.totalInStock ?? 470;
  const carriedBrands = catalog
    ? Array.from(
        new Set(
          catalog.products
            .filter((p) => p.inStock && p.brand !== "GLOW SKLAD" && p.brand !== "БАДЫ")
            .map((p) => p.brand),
        ),
      ).sort((a, b) => a.localeCompare(b, "ru"))
    : ["SKIN1004", "ROUND LAB", "DR. ALTHEA", "AXIS-Y", "CELIMAX", "CENTELLIAN 24", "DR.HANA", "POM 7"];

  const topBrands = carriedBrands.slice(0, 32);

  return (
    <>
      {/* Полоса живых показателей склада */}
      <section className="grid grid-cols-2 gap-6 border-b border-ink/15 py-9 sm:grid-cols-4">
        <div>
          <div className="font-serif text-3xl font-semibold text-ink sm:text-4xl">{inStockCount}+</div>
          <div className="mt-1 text-xs text-muted sm:text-sm">товаров в наличии сейчас</div>
        </div>
        <div>
          <div className="font-serif text-3xl font-semibold text-berry sm:text-4xl">{carriedBrands.length}+</div>
          <div className="mt-1 text-xs text-muted sm:text-sm">оригинальных брендов</div>
        </div>
        <div>
          <div className="font-serif text-3xl font-semibold text-ink sm:text-4xl">
            от {site.wholesaleMin.toLocaleString("ru-RU")} ₸
          </div>
          <div className="mt-1 text-xs text-muted sm:text-sm">оптовые цены без коробок</div>
        </div>
        <div>
          <div className="font-serif text-3xl font-semibold text-ink sm:text-4xl">Адем 3</div>
          <div className="mt-1 text-xs text-muted sm:text-sm">сектор F2, бутик 888А</div>
        </div>
      </section>

      {/* Каталог брендов в наличии */}
      <section className="grid gap-6 border-b border-ink/15 py-12 md:grid-cols-[240px_1fr]">
        <div>
          <h2 className="font-serif text-2xl font-semibold">Бренды в наличии</h2>
          <p className="mt-1 text-xs text-muted">Нажмите на бренд, чтобы сразу открыть его товары</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {topBrands.map((b) => (
            <Link
              key={b}
              href={`/?brand=${encodeURIComponent(b)}`}
              className="rounded-full border border-ink/15 bg-white px-4 py-1.5 text-xs font-medium text-ink transition hover:border-berry hover:bg-berry hover:text-white sm:text-sm"
            >
              {b}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pt-14">
      {/* Чистый журнальный хедер + 2×2 сетка настоящих студийных фото из каталога */}
      <div className="grid gap-10 border-b border-ink/15 pb-12 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-berry">О магазине</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] sm:text-6xl">
            Корейский уход и витамины <span className="italic text-berry">со склада в Алматы</span>
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
            GLOW SKLAD — прямой склад-бутик в ТЦ «Адем 3». Мы работаем напрямую с поставщиками оригинальной корейской
            косметики, коллагена и витаминов, поэтому держим честные цены без наценок торговых сетей — и для розницы, и для опта.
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

        {/* Реальные студийные фото бестселлеров со склада (кликабельны в каталог) */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {showcaseItems.map((item, idx) => (
            <Link
              key={item.brand}
              href={`/?brand=${encodeURIComponent(item.brand)}`}
              className={`group relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand ring-1 ring-powder/60 transition hover:ring-berry ${
                idx % 2 === 1 ? "mt-4 sm:mt-6" : ""
              }`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                className="object-cover transition duration-500 group-hover:scale-[1.04]"
                sizes="(max-width: 1024px) 45vw, 240px"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-ink backdrop-blur-xs">
                {item.brand}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Живые цифры склада + список брендов */}
      <Suspense
        fallback={
          <div className="border-b border-ink/15 py-10 text-center text-sm text-muted">Загрузка данных склада…</div>
        }
      >
        <LiveStoreStatsAndBrands />
      </Suspense>

      {/* Принципы работы — чистая типографика без шаблонных карточек */}
      <section className="grid gap-8 border-b border-ink/15 py-12 md:grid-cols-3">
        {[
          [
            "01",
            "Только оригинал",
            "Прямые поставки из Кореи с актуальными сроками годности — по запросу отправляем фото батч-кодов перед доставкой.",
          ],
          [
            "02",
            "Живое наличие со склада",
            "Каталог на сайте синхронизируется с нашей учётной системой, поэтому вы видите реальные цены и остатки.",
          ],
          [
            "03",
            "Удобно и в розницу, и оптом",
            "Можно взять одно средство для себя или собрать оптовый заказ от 30 000 ₸ для салона, косметолога или магазина.",
          ],
        ].map(([num, title, text]) => (
          <div key={num}>
            <div className="font-serif text-sm font-semibold tracking-widest text-berry">{num}</div>
            <h2 className="mt-2 font-serif text-2xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </section>

      {/* Отзыв покупателей */}
      <section className="grid gap-6 py-12 md:grid-cols-[240px_1fr]">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Отзывы покупателей</div>
        <div>
          <blockquote className="font-serif text-2xl italic leading-snug text-ink sm:text-3xl">
            «Качественная продукция и отличный ассортимент. Если ищете хорошие витамины и полезные товары — обязательно загляните!»
          </blockquote>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-muted">
            <span>Из актуального «Отзывы»</span>
            <span>·</span>
            <a
              href={site.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-berry hover:underline"
            >
              <InstagramIcon size={14} />
              @glow_sklad в Instagram ↗
            </a>
            <span>·</span>
            <a
              href={whatsappLink("Здравствуйте! Пишу с сайта GLOW SKLAD")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#188c43] hover:underline"
            >
              <WhatsAppIcon size={14} />
              {site.phoneDisplay}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getPalomaCatalog } from "@/lib/paloma";
import { formatPrice, site, whatsappLink } from "@/lib/config";
import { WhatsAppIcon } from "@/components/Icons";

export const metadata: Metadata = { title: "Оптовым клиентам" };

async function OptPriceTable() {
  await connection();
  const catalog = await getPalomaCatalog().catch(() => null);
  const inStock = catalog?.products.filter((p) => p.inStock) ?? [];
  const withWholesale = inStock.filter((p) => p.hasWholesalePrice);
  const sample = (withWholesale.length ? withWholesale : inStock).slice(0, 8);
  const hasRealWholesale = withWholesale.length > 0;

  if (!sample.length) return null;

  return (
    <div className="overflow-x-auto border-y border-ink/15">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr className="border-b border-ink/10 text-xs uppercase tracking-wider text-muted">
            <th className="py-3.5 pr-4 font-medium">Товар</th>
            <th className="px-3 py-3.5 text-right font-medium">В наличии</th>
            <th className="px-3 py-3.5 text-right font-medium">Розничная</th>
            {hasRealWholesale && <th className="px-3 py-3.5 text-right font-medium text-berry">Оптом</th>}
            {hasRealWholesale && <th className="py-3.5 pl-3 text-right font-medium">Выгода</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {sample.map((p) => (
            <tr key={p.id} className="transition hover:bg-white/70">
              <td className="py-3.5 pr-4">
                <Link href={`/product/${p.slug}`} className="font-medium text-ink hover:text-berry">
                  <span className="text-muted">{p.brand}</span> · {p.name}
                </Link>
                {p.volume && <span className="ml-2 text-xs text-muted">{p.volume}</span>}
              </td>
              <td className="px-3 py-3.5 text-right text-xs text-muted">{p.stock} шт</td>
              <td className="px-3 py-3.5 text-right font-semibold">{formatPrice(p.price)}</td>
              {hasRealWholesale && (
                <td className="px-3 py-3.5 text-right font-bold text-berry">{formatPrice(p.wholesalePrice)}</td>
              )}
              {hasRealWholesale && (
                <td className="py-3.5 pl-3 text-right text-xs font-semibold text-ink/70">
                  −{formatPrice(p.price - p.wholesalePrice)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function OptPage() {
  const min = site.wholesaleMin.toLocaleString("ru-RU");

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pt-14">
      <div className="grid gap-8 border-b border-ink/15 pb-10 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-berry">Оптовые закупки</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] sm:text-6xl">
            Оптовые цены на всё — <span className="italic text-berry">от {min} ₸</span>
          </h1>
        </div>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          Не нужно регистрироваться как юрлицо или выкупать коробками одного вида. Набирайте любые позиции из каталога —
          при заказе от {min} ₸ действуют оптовые цены склада.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6 border-b border-ink/15 py-8">
        <div>
          <div className="font-serif text-3xl font-semibold text-ink sm:text-4xl">{min} ₸</div>
          <div className="mt-1 text-xs text-muted sm:text-sm">минимальный опт</div>
        </div>
        <div>
          <div className="font-serif text-3xl font-semibold text-berry sm:text-4xl">Склад</div>
          <div className="mt-1 text-xs text-muted sm:text-sm">прямые поставки в Алматы</div>
        </div>
        <div>
          <div className="font-serif text-3xl font-semibold text-ink sm:text-4xl">100%</div>
          <div className="mt-1 text-xs text-muted sm:text-sm">оригинал из Кореи</div>
        </div>
      </div>

      <section className="py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-3xl font-semibold">Актуальные позиции со склада</h2>
            <p className="mt-1 text-sm text-muted">Цены и остатки синхронизируются напрямую со складом в реальном времени</p>
          </div>
          <Link href="/" className="text-sm font-semibold text-berry hover:underline">
            Открыть весь каталог →
          </Link>
        </div>

        <Suspense fallback={<div className="border-y border-ink/15 py-10 text-center text-sm text-muted">Загрузка прайса…</div>}>
          <OptPriceTable />
        </Suspense>
      </section>

      <section className="grid gap-8 border-t border-ink/15 py-12 md:grid-cols-3">
        {[
          ["01", "Соберите любые товары", "Можно комбинировать разные бренды, уход, витамины и наборы по 1 штуке."],
          ["02", "Оформите заказ на сайте", `При сумме от ${min} ₸ заказ сразу уходит менеджеру в систему учёта и в WhatsApp.`],
          ["03", "Быстрая сборка и отправка", "Менеджер подтверждает наличие и оптовую стоимость, выставляет счёт Kaspi и передаёт в доставку."],
        ].map(([num, title, text]) => (
          <div key={num}>
            <div className="font-serif text-sm font-semibold tracking-widest text-berry">{num}</div>
            <h3 className="mt-2 font-serif text-2xl font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col justify-between gap-6 bg-ink px-7 py-9 text-cream sm:flex-row sm:items-center sm:px-10">
        <div className="max-w-xl">
          <h2 className="font-serif text-3xl font-semibold">Крупный опт для салонов и магазинов</h2>
          <p className="mt-2 text-sm text-cream/75">
            Работаете косметологом или открываете точку? Напишите нам — пришлём актуальный прайс-лист и поможем собрать первую партию.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <a
            href={whatsappLink("Здравствуйте! Интересует оптовый прайс GLOW SKLAD")}
            target="_blank"
            rel="noreferrer"
            className="btn bg-[#25D366] text-sm text-white hover:bg-[#1fb857]"
          >
            <WhatsAppIcon size={17} />
            Запросить прайс
          </a>
          <Link href="/" className="btn border border-cream/35 text-sm text-cream hover:bg-cream hover:text-ink">
            К товарам
          </Link>
        </div>
      </section>
    </div>
  );
}

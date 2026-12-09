import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/products";
import { formatPrice, site, whatsappLink } from "@/lib/config";
import { WhatsAppIcon } from "@/components/Icons";

export const metadata: Metadata = { title: "Оптовым клиентам" };

export default function OptPage() {
  const min = site.wholesaleMin.toLocaleString("ru-RU");
  const sample = products.slice(0, 8);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pt-14">
      {/* Editorial header */}
      <div className="grid gap-8 border-b border-ink/15 pb-10 md:grid-cols-[1.3fr_1fr] md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-berry">Оптовые закупки</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] sm:text-6xl">
            Оптовые цены на всё — <span className="italic text-berry">от {min} ₸</span>
          </h1>
        </div>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          Не нужно регистрироваться как юрлицо или выкупать коробками одного вида. Набирайте любые позиции из каталога —
          как только корзина доходит до {min} ₸, цены пересчитываются автоматически.
        </p>
      </div>

      {/* Key metrics strip — hairline editorial, zero rounded cards */}
      <div className="grid grid-cols-3 gap-6 border-b border-ink/15 py-8">
        <div>
          <div className="font-serif text-3xl font-semibold text-ink sm:text-4xl">{min} ₸</div>
          <div className="mt-1 text-xs text-muted sm:text-sm">минимальный опт</div>
        </div>
        <div>
          <div className="font-serif text-3xl font-semibold text-berry sm:text-4xl">до 22%</div>
          <div className="mt-1 text-xs text-muted sm:text-sm">выгода на позиции</div>
        </div>
        <div>
          <div className="font-serif text-3xl font-semibold text-ink sm:text-4xl">100%</div>
          <div className="mt-1 text-xs text-muted sm:text-sm">оригинал из Кореи</div>
        </div>
      </div>

      {/* Real live price comparison table */}
      <section className="py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-3xl font-semibold">Пример оптовых цен</h2>
            <p className="mt-1 text-sm text-muted">Реальная разница на популярных позициях из наличия</p>
          </div>
          <Link href="/" className="text-sm font-semibold text-berry hover:underline">
            Открыть весь каталог →
          </Link>
        </div>

        <div className="overflow-x-auto border-y border-ink/15">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase tracking-wider text-muted">
                <th className="py-3.5 pr-4 font-medium">Товар</th>
                <th className="px-3 py-3.5 text-right font-medium">Штучно</th>
                <th className="px-3 py-3.5 text-right font-medium text-berry">Оптом</th>
                <th className="py-3.5 pl-3 text-right font-medium">Выгода</th>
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
                  <td className="px-3 py-3.5 text-right text-muted">{formatPrice(p.price)}</td>
                  <td className="px-3 py-3.5 text-right font-bold text-berry">{formatPrice(p.wholesalePrice)}</td>
                  <td className="py-3.5 pl-3 text-right text-xs font-semibold text-ink/70">
                    −{formatPrice(p.price - p.wholesalePrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* How it works — clean typographic columns */}
      <section className="grid gap-8 border-t border-ink/15 py-12 md:grid-cols-3">
        {[
          ["01", "Соберите любые товары", "Можно комбинировать разные бренды, уход, витамины и бьюти-боксы по 1 штуке."],
          ["02", "Автопересчёт в корзине", `При достижении ${min} ₸ по оптовому прайсу скидка применится сама — сразу увидите итоговую экономию.`],
          ["03", "Быстрая сборка и отправка", "Подтвердим наличие в WhatsApp, выставим счёт Kaspi и передадим курьеру или в ТК по Казахстану."],
        ].map(([num, title, text]) => (
          <div key={num}>
            <div className="font-serif text-sm font-semibold tracking-widest text-berry">{num}</div>
            <h3 className="mt-2 font-serif text-2xl font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </section>

      {/* Dark editorial CTA band */}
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

import type { Metadata } from "next";
import Link from "next/link";
import { site, whatsappLink } from "@/lib/config";
import { WhatsAppIcon } from "@/components/Icons";

export const metadata: Metadata = { title: "Доставка и оплата" };

const shippingRows = [
  {
    title: "Самовывоз в Алматы",
    badge: "Бесплатно",
    timing: "В день заказа",
    details: `${site.address}. ${site.schedule}. Собираем заказ за 15–30 минут после подтверждения.`,
  },
  {
    title: "Курьер по Алматы",
    badge: "Яндекс / inDrive",
    timing: "В день заказа",
    details: "Отправляем в тот же день после подтверждения через Яндекс Доставку, inDrive Курьер или вашего курьера.",
  },
  {
    title: "Отправка по Казахстану (КАМАЗ / ЖД / Авиа)",
    badge: "Jet Logistic · СДЭК · ABT · Exline",
    timing: "1–4 рабочих дня",
    details: "Отправляем фурой (КАМАЗ), поездом (ЖД) или авиадоставкой через выбранную вами транспортную компанию. Надёжно упаковываем стекло и кремы.",
  },
  {
    title: "Казпочта по всему Казахстану",
    badge: "В любой город и село",
    timing: "3–7 рабочих дней",
    details: "Отправляем по индексу и ФИО получателя прямо до отделения или адреса. После отправки присылаем трек-номер в WhatsApp.",
  },
];

export default function DeliveryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pt-14">
      <div className="border-b border-ink/15 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-berry">Условия заказа</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-6xl">Доставка и оплата</h1>
      </div>

      {/* 2-column editorial split */}
      <div className="grid gap-12 py-12 lg:grid-cols-[1.3fr_1fr]">
        {/* Left: Shipping table/list */}
        <section>
          <h2 className="font-serif text-3xl font-semibold">Способы получения</h2>
          <div className="mt-6 divide-y divide-ink/12 border-y border-ink/15">
            {shippingRows.map((row) => (
              <div key={row.title} className="grid gap-2 py-6 sm:grid-cols-[1fr_auto] sm:gap-x-6">
                <div>
                  <h3 className="text-base font-semibold text-ink">{row.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{row.details}</p>
                </div>
                <div className="flex items-start gap-2 sm:flex-col sm:items-end sm:text-right">
                  <span className="text-xs font-semibold uppercase tracking-wider text-berry">{row.badge}</span>
                  <span className="text-xs text-muted">{row.timing}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Kaspi Payment */}
        <section className="flex flex-col justify-between border-t border-ink/15 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="rounded bg-[#f14635] px-2 py-0.5 text-xs font-bold text-white">Kaspi</span>
              <h2 className="font-serif text-3xl font-semibold">Оплата</h2>
            </div>

            <div className="mt-6 space-y-6 text-sm leading-relaxed">
              <div className="border-b border-ink/10 pb-5">
                <div className="font-semibold text-ink">Kaspi перевод / выставление счёта</div>
                <p className="mt-1 text-muted">
                  После оформления заказа менеджер проверяет наличие на складе и отправляет реквизиты или счёт в приложении Kaspi.kz.
                </p>
              </div>
              <div className="border-b border-ink/10 pb-5">
                <div className="font-semibold text-ink">Kaspi QR в бутике</div>
                <p className="mt-1 text-muted">
                  При самовывозе из ТЦ «Адем 3» можно оплатить на месте по Kaspi QR после осмотра товаров.
                </p>
              </div>
              <div>
                <div className="font-semibold text-ink">Проверка перед отправкой</div>
                <p className="mt-1 text-muted">
                  Перед отправкой по Казахстану присылаем фото собранного заказа и сроков годности по запросу.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-ink/15 pt-6">
            <a
              href={whatsappLink("Здравствуйте! Подскажите по доставке в мой город")}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary text-sm"
            >
              <WhatsAppIcon size={17} />
              Уточнить доставку
            </a>
            <Link href="/" className="btn btn-outline text-sm">
              В каталог
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { StoreMap } from "@/components/StoreMap";
import { CopyButton } from "@/components/CopyButton";
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from "@/components/Icons";
import { site, whatsappLink } from "@/lib/config";

export const metadata: Metadata = { title: "Контакты" };

export default function ContactsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pt-14">
      <div className="border-b border-ink/15 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-berry">Бутик и связь</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-6xl">Контакты</h1>
      </div>

      <div className="grid gap-10 py-10 lg:grid-cols-[1fr_1.35fr]">
        {/* Crisp typographic contact directory */}
        <div className="divide-y divide-ink/12 border-b border-ink/12 lg:border-b-0">
          <div className="pb-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Адрес бутика</div>
            <p className="mt-2 text-lg font-medium text-ink">{site.address}</p>
            <CopyButton text={site.address} />
          </div>

          <div className="py-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">График работы</div>
            <p className="mt-2 text-base text-ink">{site.schedule}</p>
          </div>

          <div className="py-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Телефон и заказы</div>
            <a
              href={whatsappLink("Здравствуйте! Пишу с сайта GLOW SKLAD")}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block font-serif text-3xl font-semibold text-ink transition hover:text-berry"
            >
              {site.phoneDisplay}
            </a>
          </div>

          <div className="pt-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">Мы в соцсетях</div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <a
                href={whatsappLink("Здравствуйте! Пишу с сайта GLOW SKLAD")}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1fb857]"
              >
                <WhatsAppIcon size={17} />
                WhatsApp
              </a>
              <a
                href={site.instagram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-berry hover:text-berry"
              >
                <InstagramIcon size={17} />
                Instagram
              </a>
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-[#229ED9] hover:text-[#229ED9]"
              >
                <TelegramIcon size={17} />
                Telegram
              </a>
            </div>
          </div>
        </div>

        {/* Tall clean map */}
        <StoreMap className="min-h-[360px] w-full overflow-hidden rounded-2xl border border-ink/10 lg:min-h-[460px]" />
      </div>
    </div>
  );
}

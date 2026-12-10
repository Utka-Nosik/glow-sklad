import Image from "next/image";
import Link from "next/link";
import { site, whatsappLink } from "@/lib/config";
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from "./Icons";

export function Footer() {
  return (
    <footer className="mt-10 border-t border-powder/60 bg-white pb-28 text-sm text-muted md:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-8 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <Image src="/images/logo.jpg" alt="GLOW SKLAD" width={38} height={38} className="h-9 w-9 rounded-full object-cover ring-1 ring-powder/80" />
          <div>
            <div className="font-semibold text-ink">{site.name}</div>
            <div className="text-xs">{site.address} · {site.schedule}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <Link href="/opt" className="hover:text-berry">Опт от 30 000 ₸</Link>
            <Link href="/delivery" className="hover:text-berry">Доставка и оплата</Link>
            <Link href="/about" className="hover:text-berry">О нас</Link>
            <Link href="/contacts" className="hover:text-berry">Контакты</Link>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={whatsappLink("Здравствуйте! Пишу с сайта GLOW SKLAD")}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-[#1fa855] transition hover:bg-[#25D366] hover:text-white"
            >
              <WhatsAppIcon size={18} />
            </a>
            <a
              href={site.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              title="Instagram @glow_sklad"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-berry transition hover:bg-berry hover:text-white"
            >
              <InstagramIcon size={18} />
            </a>
            <a
              href={site.telegram}
              target="_blank"
              rel="noreferrer"
              aria-label="Telegram"
              title="Telegram-канал"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-[#229ED9] transition hover:bg-[#229ED9] hover:text-white"
            >
              <TelegramIcon size={18} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

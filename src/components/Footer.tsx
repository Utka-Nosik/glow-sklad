import Image from "next/image";
import Link from "next/link";
import { site, whatsappLink } from "@/lib/config";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-powder/60 bg-white pb-24 text-sm text-muted md:pb-0">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-8 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <Image src="/images/logo.jpg" alt="GLOW SKLAD" width={34} height={34} className="h-8 w-8 rounded-full object-cover ring-1 ring-powder" />
          <div>
            <div className="font-semibold text-ink">{site.name}</div>
            <div className="text-xs">{site.address} · {site.schedule}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <Link href="/opt" className="hover:text-berry">Опт от 30 000 ₸</Link>
          <Link href="/delivery" className="hover:text-berry">Доставка и оплата</Link>
          <Link href="/about" className="hover:text-berry">О нас</Link>
          <Link href="/contacts" className="hover:text-berry">Контакты</Link>
          <a href={whatsappLink()} target="_blank" rel="noreferrer" className="font-semibold text-berry hover:underline">
            WhatsApp
          </a>
          <a href={site.instagram} target="_blank" rel="noreferrer" className="hover:text-berry">Instagram</a>
          <a href={site.telegram} target="_blank" rel="noreferrer" className="hover:text-berry">Telegram</a>
        </div>
      </div>
    </footer>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { CartIcon, WhatsAppIcon } from "./Icons";
import { formatPrice, whatsappLink } from "@/lib/config";

const infoLinks = [
  { href: "/opt", label: "Опт" },
  { href: "/delivery", label: "Доставка и оплата" },
  { href: "/about", label: "О нас" },
  { href: "/contacts", label: "Контакты" },
];

export function Header() {
  const { count, total, favorites, openDrawer, ready } = useCart();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- синхронизация бейджей после гидратации внутри Suspense
    setMounted(true);
  }, []);

  const showLive = mounted && ready;

  return (
    <header className="sticky top-0 z-40 border-b border-powder/60 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-3.5 py-2.5 sm:px-4 sm:py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/images/logo.jpg" alt="GLOW SKLAD" width={40} height={40} className="h-9 w-9 rounded-full object-cover ring-1 ring-powder/80 sm:h-10 sm:w-10" />
          <span className="flex items-baseline gap-1.5">
            <span className="font-serif text-2xl font-semibold tracking-wide">GLOW</span>
            <span className="text-[11px] font-semibold tracking-[0.28em] text-berry">SKLAD</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          <Link href="/" className={`transition hover:text-berry ${pathname === "/" || pathname === "/catalog" ? "font-semibold text-ink" : ""}`}>
            Товары
          </Link>
          {infoLinks.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`transition hover:text-berry ${pathname.startsWith(n.href) ? "font-semibold text-berry" : ""}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        {/* На мобилке сверху только иконка WhatsApp — остальное в нижней iOS-панели */}
        <a
          href={whatsappLink("Здравствуйте! Пишу с сайта GLOW SKLAD")}
          target="_blank"
          rel="noreferrer"
          aria-label="Написать в WhatsApp"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366]/14 text-[#188c43] transition active:scale-95 md:hidden"
        >
          <WhatsAppIcon size={19} />
        </a>

        {/* На ПК: избранное + корзина с понятной иконкой тележки */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/favorites"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-powder text-ink transition hover:border-berry hover:bg-cream hover:text-berry"
            aria-label="Избранное"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill={pathname === "/favorites" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
              <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8 3.6 5 6.8 5c1.9 0 3.6 1 5.2 2.8C13.6 6 15.3 5 17.2 5c3.2 0 5.2 3 4 6.3-1.7 4.4-9.2 9.2-9.2 9.2Z" strokeLinejoin="round" />
            </svg>
            {showLive && favorites.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-berry px-1 text-[10px] font-bold text-white">
                {favorites.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            className="flex items-center gap-2 rounded-full border border-powder bg-cream px-3.5 py-2 text-sm font-semibold text-ink transition hover:border-berry hover:bg-powder/35"
            aria-label="Открыть корзину"
          >
            <CartIcon size={20} />
            {showLive && count > 0 ? (
              <>
                <span>{formatPrice(total)}</span>
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-berry px-1.5 text-[11px] font-bold text-white">
                  {count}
                </span>
              </>
            ) : (
              <span className="text-muted">Корзина</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

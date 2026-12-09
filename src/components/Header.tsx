"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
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

  return (
    <header className="sticky top-0 z-40 border-b border-powder/60 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-3.5 py-2.5 sm:px-4 sm:py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/images/logo.jpg" alt="GLOW SKLAD" width={36} height={36} className="h-8 w-8 rounded-full object-cover ring-1 ring-powder sm:h-9 sm:w-9" />
          <span className="flex items-baseline gap-1.5">
            <span className="font-serif text-2xl font-semibold tracking-wide">GLOW</span>
            <span className="text-[11px] font-semibold tracking-[0.28em] text-berry">SKLAD</span>
          </span>
        </Link>

        {/* На ПК: верхние вкладки */}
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

        {/* На мобилке всё управление внизу под пальцем — сверху только аккуратная кнопка WhatsApp */}
        <a
          href={whatsappLink("Здравствуйте! Пишу с сайта GLOW SKLAD")}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-[#25D366]/12 px-3 py-1.5 text-xs font-semibold text-[#188c43] md:hidden"
        >
          WhatsApp
        </a>

        {/* На ПК: избранное + корзина */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/favorites"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink ring-1 ring-powder transition hover:bg-cream hover:text-berry"
            aria-label="Избранное"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill={pathname === "/favorites" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
              <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8 3.6 5 6.8 5c1.9 0 3.6 1 5.2 2.8C13.6 6 15.3 5 17.2 5c3.2 0 5.2 3 4 6.3-1.7 4.4-9.2 9.2-9.2 9.2Z" strokeLinejoin="round" />
            </svg>
            {ready && favorites.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-berry px-1 text-[10px] font-bold text-white">
                {favorites.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            className="flex items-center gap-2 rounded-full bg-cream px-3.5 py-2 text-sm font-semibold text-ink ring-1 ring-powder transition hover:bg-powder/40"
            aria-label="Открыть корзину"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 7h12l-1 13H7L6 7Z" strokeLinejoin="round" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            {ready && count > 0 ? (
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

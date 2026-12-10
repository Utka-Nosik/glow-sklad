"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { CartIcon, InstagramIcon, TelegramIcon, WhatsAppIcon } from "./Icons";
import { site, whatsappLink } from "@/lib/config";

const infoItems = [
  { href: "/opt", label: "Оптовые цены от 30 000 ₸", icon: "✨" },
  { href: "/delivery", label: "Доставка и оплата Kaspi", icon: "🚚" },
  { href: "/about", label: "О магазине", icon: "🤍" },
  { href: "/contacts", label: "Адрес и контакты", icon: "📍" },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { count, favorites, openDrawer, drawerOpen, ready } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- синхронизация бейджей после гидратации внутри Suspense
    setMounted(true);
  }, []);

  const showLive = mounted && ready;

  // На оформлении и внутри карточки товара внизу свои закреплённые кнопки действия
  if (pathname === "/checkout" || pathname.startsWith("/product/")) return null;

  const isHome = pathname === "/" || pathname === "/catalog";
  const isFav = pathname === "/favorites";
  const isCart = drawerOpen || pathname === "/cart";
  const isInfo = menuOpen || ["/opt", "/delivery", "/about", "/contacts"].some((p) => pathname.startsWith(p));

  return (
    <>
      {/* Шторка «Инфо / Магазин» — для тех, кто хочет почитать про опт, доставку или написать */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:hidden">
          <div className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={() => setMenuOpen(false)} />
          <div className="relative z-10 w-full rounded-t-3xl bg-white p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-powder" />
            <div className="mb-3 flex items-center justify-between">
              <span className="text-base font-bold">{site.name}</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-muted"
                aria-label="Закрыть меню"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5">
              {infoItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-2xl bg-cream/80 px-4 py-3.5 text-sm font-medium text-ink transition active:scale-[0.99] hover:bg-sand"
                >
                  <span className="flex items-center gap-3">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  <span className="text-muted">›</span>
                </Link>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <a
                href={whatsappLink("Здравствуйте! Пишу с сайта GLOW SKLAD")}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#25D366] px-3 text-xs font-semibold text-white"
              >
                <WhatsAppIcon size={16} />
                WhatsApp
              </a>
              <a
                href={site.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-berry/10 px-3 text-xs font-semibold text-berry"
              >
                <InstagramIcon size={16} />
                Instagram
              </a>
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#229ED9]/12 px-3 text-xs font-semibold text-[#1880b8]"
              >
                <TelegramIcon size={16} />
                Telegram
              </a>
            </div>
            <p className="mt-3 text-center text-[11px] text-muted">
              {site.address} · {site.schedule}
            </p>
          </div>
        </div>
      )}

      {/* Плавающая нижняя панель навигации в стиле iPhone-приложений */}
      <nav
        aria-label="Нижняя навигация"
        className="fixed inset-x-3 bottom-[max(0.65rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md md:hidden"
      >
        <div className="grid grid-cols-4 items-center gap-1 rounded-full border border-white/80 bg-white/88 p-1.5 shadow-[0_10px_32px_rgba(58,42,42,0.18)] backdrop-blur-xl">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className={`flex flex-col items-center justify-center rounded-full py-1.5 transition ${
              isHome && !isCart && !menuOpen ? "bg-berry/12 text-berry" : "text-muted active:scale-95"
            }`}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" strokeLinejoin="round" />
            </svg>
            <span className="mt-0.5 text-[10px] font-semibold">Главная</span>
          </Link>

          <Link
            href="/favorites"
            onClick={() => setMenuOpen(false)}
            className={`relative flex flex-col items-center justify-center rounded-full py-1.5 transition ${
              isFav && !isCart && !menuOpen ? "bg-berry/12 text-berry" : "text-muted active:scale-95"
            }`}
          >
            <span className="relative">
              <svg width="21" height="21" viewBox="0 0 24 24" fill={isFav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9">
                <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8 3.6 5 6.8 5c1.9 0 3.6 1 5.2 2.8C13.6 6 15.3 5 17.2 5c3.2 0 5.2 3 4 6.3-1.7 4.4-9.2 9.2-9.2 9.2Z" strokeLinejoin="round" />
              </svg>
              {showLive && favorites.length > 0 && (
                <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-berry px-1 text-[10px] font-bold text-white">
                  {favorites.length}
                </span>
              )}
            </span>
            <span className="mt-0.5 text-[10px] font-semibold">Избранное</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              openDrawer();
            }}
            className={`relative flex flex-col items-center justify-center rounded-full py-1.5 transition ${
              isCart ? "bg-berry/12 text-berry" : "text-muted active:scale-95"
            }`}
          >
            <span className="relative">
              <CartIcon size={21} />
              {showLive && count > 0 && (
                <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-berry px-1 text-[10px] font-bold text-white">
                  {count}
                </span>
              )}
            </span>
            <span className="mt-0.5 text-[10px] font-semibold">Корзина</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className={`flex flex-col items-center justify-center rounded-full py-1.5 transition ${
              isInfo && !isCart ? "bg-berry/12 text-berry" : "text-muted active:scale-95"
            }`}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 20c1.4-3.5 4-5 7-5s5.6 1.5 7 5" strokeLinecap="round" />
            </svg>
            <span className="mt-0.5 text-[10px] font-semibold">Магазин</span>
          </button>
        </div>
      </nav>
    </>
  );
}

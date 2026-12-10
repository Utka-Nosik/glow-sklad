import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Montserrat, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer, DesktopFloatingCart } from "@/components/CartDrawer";
import { MobileBottomNav } from "@/components/MobileBottomNav";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fbf6f1",
};

export const metadata: Metadata = {
  title: {
    default: "GLOW SKLAD — корейская косметика в Алматы",
    template: "%s | GLOW SKLAD",
  },
  description:
    "Оригинальная корейская косметика, коллаген и витамины в Алматы. Быстрый заказ и оптовые цены от 30 000 ₸.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" data-scroll-behavior="smooth" className={`${montserrat.variable} ${cormorant.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <CartProvider>
          <Suspense fallback={<div className="h-14 border-b border-powder/60 bg-cream/90 sm:h-16" />}>
            <Header />
          </Suspense>
          <main className="flex-1">
            {children}
            <Suspense fallback={null}>
              <DesktopFloatingCart />
            </Suspense>
          </main>
          <Footer />
          <Suspense fallback={null}>
            <MobileBottomNav />
          </Suspense>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}

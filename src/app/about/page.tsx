import type { Metadata } from "next";
import Image from "next/image";
import { InfoCard, InfoPage } from "@/components/InfoPage";
import { brands } from "@/lib/products";

export const metadata: Metadata = { title: "О нас" };

export default function AboutPage() {
  return (
    <InfoPage title="О нас" subtitle="GLOW SKLAD — магазин-склад корейской косметики в Алматы">
      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem]">
          <Image src="/images/hero.jpg" alt="GLOW SKLAD" fill className="object-cover" sizes="(max-width: 768px) 100vw, 600px" />
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] md:aspect-auto">
          <Image src="/images/boutique.jpg" alt="Бутик GLOW SKLAD в ТЦ Адем 3" fill className="object-cover" sizes="(max-width: 768px) 100vw, 300px" />
        </div>
      </div>
      <InfoCard title="Кто мы">
        <p>
          Мы привозим оригинальную корейскую косметику, коллаген и витамины и продаём их по оптовым ценам — и оптовикам, и тем,
          кто покупает для себя. Уходовая и декоративная косметика, популярные бренды и новинки из Кореи.
        </p>
      </InfoCard>
      <InfoCard title="Бренды">
        <p>{brands.filter((b) => b !== "GLOW SKLAD").join(" · ")} и другие.</p>
      </InfoCard>
      <InfoCard title="Отзыв покупателей">
        <blockquote className="italic text-ink">
          «Качественная продукция и отличный ассортимент. Если ищете хорошие витамины и полезные товары — обязательно загляните!»
        </blockquote>
        <p className="text-xs text-muted">Из актуального «Отзывы💛» в Instagram @glow_sklad</p>
      </InfoCard>
      <InfoCard title="Почему мы">
        <p>• Только оригинальная продукция</p>
        <p>• Оптовые цены на всё от 30 000 ₸</p>
        <p>• Поможем подобрать уход под ваш тип кожи</p>
        <p>• Собираем подарочные бьюти-боксы</p>
      </InfoCard>
    </InfoPage>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { InfoCard, InfoPage } from "@/components/InfoPage";
import { site, whatsappLink } from "@/lib/config";

export const metadata: Metadata = { title: "Оптовым клиентам" };

export default function OptPage() {
  const min = site.wholesaleMin.toLocaleString("ru-RU");
  return (
    <InfoPage title="Оптовым клиентам" subtitle={`Оптовые цены на весь ассортимент при заказе от ${min} ₸`}>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["1", "Соберите корзину", "Добавляйте любые товары из каталога"],
          ["2", `От ${min} ₸`, "Цены автоматически станут оптовыми"],
          ["3", "Оформите заказ", "Менеджер подтвердит наличие и оплату"],
        ].map(([n, t, d]) => (
          <div key={n} className="rounded-3xl bg-sand p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-berry font-bold text-white">{n}</div>
            <h3 className="mt-4 font-serif text-xl font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </div>
        ))}
      </div>
      <InfoCard title="Кому подходит">
        <p>Косметологам, салонам красоты, магазинам и всем, кто хочет покупать корейскую косметику выгоднее.</p>
      </InfoCard>
      <InfoCard title="Крупный опт">
        <p>Для крупных закупок и постоянного сотрудничества напишите нам — подготовим индивидуальный прайс.</p>
      </InfoCard>
      <div className="flex flex-wrap gap-3">
        <Link href="/catalog" className="btn btn-primary">Перейти в каталог</Link>
        <a href={whatsappLink("Здравствуйте! Интересует оптовое сотрудничество")} target="_blank" rel="noreferrer" className="btn btn-outline">Написать менеджеру</a>
      </div>
    </InfoPage>
  );
}

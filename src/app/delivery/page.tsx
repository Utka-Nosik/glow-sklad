import type { Metadata } from "next";
import { InfoCard, InfoPage } from "@/components/InfoPage";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "Доставка и оплата" };

export default function DeliveryPage() {
  return (
    <InfoPage title="Доставка и оплата">
      <InfoCard title="Самовывоз">
        <p>Бесплатно из бутика: {site.address}.</p>
        <p>{site.schedule}.</p>
      </InfoCard>
      <InfoCard title="Доставка по Алматы">
        <p>Курьерская доставка в день заказа или на следующий день. Стоимость рассчитывается менеджером по адресу.</p>
      </InfoCard>
      <InfoCard title="Отправка по Казахстану">
        <p>Отправляем заказы в любой город Казахстана транспортными компаниями. Сроки и стоимость — по тарифам перевозчика.</p>
      </InfoCard>
      <InfoCard title="Оплата через Kaspi">
        <p>• Kaspi перевод — реквизиты менеджер отправит после подтверждения заказа.</p>
        <p>• Kaspi QR — при получении или в бутике.</p>
      </InfoCard>
    </InfoPage>
  );
}

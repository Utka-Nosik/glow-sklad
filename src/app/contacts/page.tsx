import type { Metadata } from "next";
import { InfoCard, InfoPage } from "@/components/InfoPage";
import { StoreMap } from "@/components/StoreMap";
import { site, whatsappLink } from "@/lib/config";

export const metadata: Metadata = { title: "Контакты" };

export default function ContactsPage() {
  return (
    <InfoPage title="Контакты">
      <div className="grid gap-6 md:grid-cols-2">
        <InfoCard title="Бутик">
          <p>📍 {site.address}</p>
          <p>🕗 {site.schedule}</p>
        </InfoCard>
        <InfoCard title="Связь">
          <p>
            📱 <a className="text-berry hover:underline" href={whatsappLink()} target="_blank" rel="noreferrer">WhatsApp: {site.phoneDisplay}</a>
          </p>
          <p>📸 <a className="text-berry hover:underline" href={site.instagram} target="_blank" rel="noreferrer">Instagram @glow_sklad</a></p>
          <p>✈️ <a className="text-berry hover:underline" href={site.telegram} target="_blank" rel="noreferrer">Telegram-канал</a></p>
        </InfoCard>
      </div>
      <StoreMap className="h-96 w-full rounded-[2rem]" />
    </InfoPage>
  );
}

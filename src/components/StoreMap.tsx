import { site } from "@/lib/config";

export function StoreMap({ className = "h-80 md:h-full" }: { className?: string }) {
  const q = encodeURIComponent(site.mapQuery);
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      <iframe
        title="Карта бутика GLOW SKLAD"
        className="h-full w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`}
      />
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap justify-end gap-2">
        <a
          href={`https://2gis.kz/almaty/search/${q}`}
          target="_blank"
          rel="noreferrer"
          className="pointer-events-auto rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow transition hover:bg-berry hover:text-white"
        >
          Открыть в 2GIS ↗
        </a>
        <a
          href={`https://maps.google.com/?q=${q}`}
          target="_blank"
          rel="noreferrer"
          className="pointer-events-auto rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow transition hover:bg-berry hover:text-white"
        >
          Google Карты ↗
        </a>
      </div>
    </div>
  );
}

// Основные данные магазина GLOW SKLAD.
export const site = {
  name: "GLOW SKLAD",
  tagline: "Корейская косметика, коллаген и витамины",
  city: "Алматы",
  address: "г. Алматы, ТЦ «Адем 3», сектор F2, бутик 888А",
  schedule: "Вт–Вс 08:00–19:00, Пн — выходной",
  whatsapp: "77712525333",
  phoneDisplay: "+7 771 252-53-33",
  instagram: "https://www.instagram.com/glow_sklad",
  telegram: "https://t.me/glowsklad",
  currency: "₸",
  // Минимальная сумма для оптовых цен
  wholesaleMin: 30000,
  // Комиссия банка (Kaspi Pay)
  bankFeePercent: 0.95,
  mapQuery: "Алматы ТЦ Адем 3",
};

export const calcBankFee = (subtotal: number) =>
  subtotal > 0 ? Math.round((subtotal * site.bankFeePercent) / 100) : 0;

export const bankFeeLabel = `Комиссия банка ${String(site.bankFeePercent).replace(".", ",")}%`;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const formatPrice = (value: number) =>
  `${new Intl.NumberFormat("ru-RU").format(value).replace(/[\u00a0\u202f]/g, " ")} ${site.currency}`;

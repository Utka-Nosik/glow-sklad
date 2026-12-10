// Основные данные магазина. Всё, что может поменяться, — здесь.
export const site = {
  name: "GLOW SKLAD",
  tagline: "Корейская косметика, коллаген и витамины",
  city: "Алматы",
  address: "г. Алматы, ТЦ «Адем 3», сектор F2, бутик 777",
  schedule: "Вт–Вс 08:00–19:00, Пн — выходной",
  // Временно номер разработчика, потом заменить на номер магазина
  whatsapp: "77059803363",
  phoneDisplay: "+7 705 980 33 63",
  instagram: "https://www.instagram.com/glow_sklad",
  telegram: "https://t.me/glowsklad",
  currency: "₸",
  // Минимальная сумма для оптовых цен
  wholesaleMin: 30000,
  mapQuery: "Алматы ТЦ Адем 3",
};

export const whatsappLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const formatPrice = (value: number) =>
  `${new Intl.NumberFormat("ru-RU").format(value).replace(/[\u00a0\u202f]/g, " ")} ${site.currency}`;

// Типы каталога GLOW SKLAD + fallback-данные на случай временной недоступности Paloma365.
// В рабочем режиме все товары, цены и остатки приходят напрямую из Paloma365 (src/lib/paloma.ts).

export type StoreSection = "cosmetics" | "vitamins";

export type CategoryId =
  | "cleansing"
  | "toners"
  | "serums"
  | "creams"
  | "makeup"
  | "vitamins"
  | "body"
  | "gifts";

export type SupplementCategoryId =
  | "collagen"
  | "kids"
  | "vitamins"
  | "minerals"
  | "immunity"
  | "other";

export type Category = {
  id: CategoryId;
  name: string;
};

export type SupplementCategory = {
  id: SupplementCategoryId;
  name: string;
};

export type SkinType = "Все типы" | "Жирная" | "Сухая" | "Чувствительная" | "Проблемная" | "Комбинированная";

export type Product = {
  id: string;
  slug: string;
  palomaId: string;
  name: string;
  brand: string;
  /** Главный раздел каталога: косметика или витамины/БАДы */
  section: StoreSection;
  category: CategoryId;
  /** Подкатегория для раздела «Витамины и БАДы» */
  supplementCategory?: SupplementCategoryId;
  volume?: string;
  /** Розничная цена (₸) */
  price: number;
  /** Оптовая цена (₸). Если в Paloma365 не задана отдельная оптовая — равна price. */
  wholesalePrice: number;
  /** Есть ли отдельная оптовая цена ниже розничной */
  hasWholesalePrice?: boolean;
  description: string;
  benefits: string[];
  howToUse?: string;
  skinTypes: SkinType[];
  shades?: string[];
  tags?: ("hit" | "new" | "sale")[];
  /** Остаток на складе Paloma365 */
  stock: number;
  inStock: boolean;
  image?: string;
  imageFit?: "cover" | "contain";
  barcode?: string;
};

export const categories: Category[] = [
  { id: "cleansing", name: "Очищение" },
  { id: "toners", name: "Тонеры и пэды" },
  { id: "serums", name: "Сыворотки" },
  { id: "creams", name: "Кремы и маски" },
  { id: "makeup", name: "Декоративная" },
  { id: "body", name: "Волосы и тело" },
  { id: "gifts", name: "Наборы и разное" },
  { id: "vitamins", name: "Витамины и БАДы" },
];

export const cosmeticCategories: Category[] = categories.filter((c) => c.id !== "vitamins");

export const supplementCategories: SupplementCategory[] = [
  { id: "collagen", name: "Коллаген" },
  { id: "vitamins", name: "Витамины" },
  { id: "kids", name: "Детские" },
  { id: "minerals", name: "Омега и минералы" },
  { id: "immunity", name: "Пробиотики и иммунитет" },
  { id: "other", name: "Другие БАДы" },
];

export const getCategory = (id: string) => categories.find((c) => c.id === id);
export const getSupplementCategory = (id?: string) => supplementCategories.find((c) => c.id === id);

/**
 * Студийные фото и расширенные описания для популярных позиций (по palomaId).
 * Если в Paloma365 у товара появится собственное фото (`image_url`), оно автоматически
 * будет иметь приоритет над локальным студийным фото.
 */
export const STUDIO_MEDIA_BY_PALOMA_ID: Record<
  string,
  {
    image: string;
    description?: string;
    benefits?: string[];
    howToUse?: string;
    skinTypes?: SkinType[];
  }
> = {
  "9506736772": {
    image: "/images/products/skin1004-centella-ampoule-foam.jpg",
    description: "Мягкая пенка с экстрактом центеллы азиатской из Мадагаскара. Бережно очищает и не пересушивает кожу.",
    benefits: ["Бережно очищает кожу", "Успокаивает и снимает раздражения", "Поддерживает естественный барьер кожи"],
    howToUse: "Вспеньте небольшое количество с водой, нанесите на влажную кожу, помассируйте и смойте.",
    skinTypes: ["Все типы", "Чувствительная"],
  },
  "9506736771": {
    image: "/images/products/skin1004-centella-light-cleansing-oil.jpg",
    description: "Лёгкое гидрофильное масло с центеллой. Растворяет макияж, SPF и загрязнения, превращаясь в эмульсию при контакте с водой.",
    benefits: ["Деликатно очищает кожу", "Удаляет макияж и SPF", "Не забивает поры"],
    howToUse: "Нанесите на сухую кожу, помассируйте, добавьте воды до эмульсии и смойте.",
    skinTypes: ["Все типы"],
  },
  "9506737991": {
    image: "/images/products/centellian24-madeca-cream-zero.jpg",
    description: "Восстанавливающий крем Time Reverse Zero с экстрактом центеллы. Успокаивает, укрепляет барьер и повышает эластичность.",
    benefits: ["Успокаивает и восстанавливает кожу", "Укрепляет защитный барьер", "Увлажняет и повышает эластичность"],
    skinTypes: ["Все типы", "Сухая", "Чувствительная"],
  },
  "9506737122": {
    image: "/images/products/celimax-retinal-shot-booster.jpg",
    description: "Бустер с ретиналем 0,1% против возрастных изменений. Уменьшает выраженность морщинок, повышает упругость и улучшает текстуру кожи.",
    benefits: ["Ретиналь 0,1% против морщин", "Повышает упругость", "Выравнивает текстуру кожи"],
    skinTypes: ["Все типы"],
  },
  "9506736958": {
    image: "/images/products/collagen-jelly-sticks.jpg",
    description: "Популярный корейский коллаген в формате вкусного желе в стиках — вкус граната. Поддерживает упругость кожи, красоту волос и ногтей.",
    benefits: ["Упругость и эластичность кожи", "Красота волос и ногтей", "Удобный формат желе в стиках"],
    skinTypes: ["Все типы"],
  },
  "9506737333": {
    image: "/images/products/dr-althea-345-relief-serum.jpg",
    description: "Увлажняющая успокаивающая сыворотка с церамидами, пантенолом и ниацинамидом для чувствительной и склонной к покраснениям кожи.",
    benefits: ["Уменьшает покраснения и постакне", "Восстанавливает защитный барьер", "Увлажняет без липкости"],
    skinTypes: ["Все типы", "Чувствительная", "Проблемная"],
  },
  "9506737328": {
    image: "/images/products/dr-althea-retinol-eye-roller.jpg",
    description: "Крем-роллер для кожи вокруг глаз с ретинолом, бакучиолом и пептидами. Охлаждает, снимает отёчность и разглаживает мелкие морщины.",
    benefits: ["Разглаживает мелкие морщины", "Уменьшает отёчность", "Повышает упругость кожи вокруг глаз"],
    skinTypes: ["Все типы", "Сухая"],
  },
  "9506736776": {
    image: "/images/products/skin1004-tone-brightening-ampoule.jpg",
    description: "Осветляющая капсульная ампула с мадекассосидом и ниацинамидом против пигментации и тусклого тона кожи. Большой объём 100 мл.",
    benefits: ["Помогает уменьшить пигментацию", "Выравнивает тон и придаёт сияние", "Большой объём 100 мл"],
    skinTypes: ["Все типы"],
  },
  "9506737845": {
    image: "/images/products/round-lab-dokdo-light-cream.jpg",
    description: "Лёгкий увлажняющий крем с гиалуроновой кислотой, пантенолом и скваланом. Не утяжеляет и укрепляет защитный барьер.",
    benefits: ["Интенсивное лёгкое увлажнение", "Укрепляет защитный барьер", "Успокаивает кожу"],
    skinTypes: ["Комбинированная", "Жирная", "Все типы"],
  },
  "9506737903": {
    image: "/images/products/axis-y-kojic-yuzu-pack-cleanser.jpg",
    description: "Осветляющая очищающая маска-пенка с койевой кислотой, экстрактом юдзу и транексамовой кислотой для ровного сияющего тона.",
    benefits: ["Уменьшает пигментацию и постакне", "Убирает тусклость", "Деликатно очищает поры"],
    skinTypes: ["Жирная", "Комбинированная", "Все типы"],
  },
  "9506736773": {
    image: "/images/products/skin1004-centella-ampoule.jpg",
    description: "Легендарная ампула на 100% экстракте центеллы. Успокаивает, увлажняет и укрепляет защитный барьер кожи.",
    benefits: ["Успокаивает и снимает раздражения", "Укрепляет защитный барьер кожи", "Интенсивно увлажняет"],
    howToUse: "Нанесите 2–3 капли после тонера, распределите похлопывающими движениями.",
    skinTypes: ["Все типы", "Чувствительная", "Проблемная"],
  },
  "9506737658": {
    image: "/images/products/pom7-holiday-edition-bb.jpg",
    description: "Smart Hybrid BB-крем с SPF 36 PA++. Выравнивает тон, маскирует несовершенства и даёт естественное сияние.",
    benefits: ["Защита SPF 36 PA++", "Естественное сияющее покрытие", "Стойкий комфорт в течение дня"],
    skinTypes: ["Все типы"],
  },
  "9506736729": {
    image: "/images/products/round-lab-dokdo-toner.jpg",
    description: "Увлажняющий тонер с морской водой острова Токто. Мягко отшелушивает, успокаивает кожу и устраняет шелушения.",
    benefits: ["Интенсивное увлажнение", "Мягкое отшелушивание", "Успокаивает и восстанавливает кожу"],
    skinTypes: ["Все типы", "Сухая", "Чувствительная"],
  },
  "9506736894": {
    image: "/images/products/axis-y-triple-pdrn-gel-toner.jpg",
    description: "Увлажняющий гель-тонер с растительным PDRN и пептидами. Интенсивно увлажняет, успокаивает и улучшает текстуру кожи.",
    benefits: ["Интенсивно увлажняет", "Успокаивает чувствительную кожу", "Повышает упругость"],
    skinTypes: ["Все типы", "Сухая", "Чувствительная"],
  },
  "9506737680": {
    image: "/images/products/dr-hana-anti-acne-solution.jpg",
    description: "Успокаивающий крем с центеллой, ниацинамидом и экзосомами. Уменьшает покраснения, воспаления и следы постакне.",
    benefits: ["Борется с воспалениями и постакне", "Успокаивает покраснения", "Укрепляет защитный барьер"],
    skinTypes: ["Проблемная", "Жирная", "Комбинированная", "Чувствительная"],
  },
  "9506737323": {
    image: "/images/products/dr-althea-pdrn-reju-5000-cream.jpg",
    description: "Крем для восстановления кожи с PDRN. Улучшает упругость и текстуру, уменьшает сухость и успокаивает раздражения.",
    benefits: ["Улучшает упругость и текстуру", "Уменьшает сухость и раздражения", "Укрепляющий антивозрастной уход"],
    skinTypes: ["Сухая", "Чувствительная", "Все типы"],
  },
  "9506737814": {
    image: "/images/products/tenten-kids-vitamins.jpg",
    description: "Популярные корейские жевательные витамины Тен-Тен для детей. Поддерживают рост, развитие и крепкий иммунитет.",
    benefits: ["Поддерживает рост и развитие", "Укрепляет иммунитет", "Жевательные витамины из Кореи"],
    skinTypes: ["Все типы"],
  },
};

// Каталог GLOW SKLAD — 12 основных товаров.
// На этапе 2 эти данные будут синхронизироваться с Paloma365 (поле palomaId).

export type CategoryId = "cleansing" | "toners" | "serums" | "creams" | "makeup" | "vitamins" | "gifts";

export type Category = {
  id: CategoryId;
  name: string;
};

export type SkinType = "Все типы" | "Жирная" | "Сухая" | "Чувствительная" | "Проблемная" | "Комбинированная";

export type Product = {
  id: string;
  slug: string;
  palomaId?: string;
  name: string;
  brand: string;
  category: CategoryId;
  volume?: string;
  /** Цена штучно (розница) */
  price: number;
  /** Оптовая цена (при заказе от минимальной суммы) */
  wholesalePrice: number;
  description: string;
  benefits: string[];
  howToUse?: string;
  skinTypes: SkinType[];
  shades?: string[];
  tags?: ("hit" | "new" | "sale")[];
  inStock: boolean;
  image?: string;
};

export const categories: Category[] = [
  { id: "cleansing", name: "Очищение" },
  { id: "toners", name: "Тонеры" },
  { id: "serums", name: "Сыворотки" },
  { id: "creams", name: "Кремы" },
  { id: "makeup", name: "Декоративная" },
  { id: "vitamins", name: "Витамины" },
  { id: "gifts", name: "Бьюти-боксы" },
];

export const products: Product[] = [
  {
    id: "p1",
    slug: "skin1004-centella-ampoule-foam",
    name: "Centella Ampoule Foam",
    brand: "SKIN1004",
    category: "cleansing",
    volume: "125 мл",
    price: 3100,
    wholesalePrice: 2600,
    description: "Мягкая пенка с экстрактом центеллы азиатской из Мадагаскара. Бережно очищает и не пересушивает кожу.",
    benefits: ["Бережно очищает кожу", "Успокаивает и снимает раздражения", "Поддерживает естественный барьер кожи"],
    howToUse: "Вспеньте небольшое количество с водой, нанесите на влажную кожу, помассируйте и смойте.",
    skinTypes: ["Все типы", "Чувствительная"],
    tags: ["hit"],
    inStock: true,
    image: "/images/products/skin1004-centella-ampoule-foam.jpg",
  },
  {
    id: "p2",
    slug: "skin1004-centella-light-cleansing-oil",
    name: "Centella Light Cleansing Oil",
    brand: "SKIN1004",
    category: "cleansing",
    volume: "200 мл",
    price: 3800,
    wholesalePrice: 3200,
    description: "Лёгкое гидрофильное масло с центеллой. Растворяет макияж, SPF и загрязнения, превращаясь в эмульсию при контакте с водой.",
    benefits: ["Деликатно очищает кожу", "Удаляет макияж и загрязнения", "Поддерживает естественный баланс кожи"],
    howToUse: "Нанесите на сухую кожу, помассируйте, добавьте воды до эмульсии и смойте.",
    skinTypes: ["Все типы"],
    tags: ["hit"],
    inStock: true,
    image: "/images/products/skin1004-centella-light-cleansing-oil.jpg",
  },
  {
    id: "p4",
    slug: "centellian24-madeca-cream-zero",
    name: "Madeca Cream ZERO",
    brand: "Centellian24+",
    category: "creams",
    volume: "80 мл",
    price: 3900,
    wholesalePrice: 3300,
    description: "Восстанавливающий крем Time Reverse Zero с экстрактом центеллы. Успокаивает, укрепляет барьер и повышает эластичность.",
    benefits: ["Успокаивает и восстанавливает кожу", "Укрепляет защитный барьер", "Увлажняет и повышает эластичность"],
    skinTypes: ["Все типы", "Сухая", "Чувствительная"],
    tags: ["hit"],
    inStock: true,
    image: "/images/products/centellian24-madeca-cream-zero.jpg",
  },
  {
    id: "p5",
    slug: "celimax-retinal-shot-booster",
    name: "Vita-A Retinal Shot Tightening Booster",
    brand: "CELIMAX",
    category: "serums",
    volume: "15 мл",
    price: 6600,
    wholesalePrice: 5300,
    description: "Бустер с ретиналем 0,1% против возрастных изменений. Уменьшает выраженность морщинок, повышает упругость и улучшает текстуру кожи.",
    benefits: ["Ретиналь 0,1% против морщин", "Повышает упругость", "Выравнивает текстуру кожи"],
    skinTypes: ["Все типы"],
    tags: ["hit"],
    inStock: true,
    image: "/images/products/celimax-retinal-shot-booster.jpg",
  },
  {
    id: "p6",
    slug: "tenten-kids-vitamins",
    name: "ТЕНТЕН детский витаминный комплекс",
    brand: "TenTen",
    category: "vitamins",
    volume: "120 таблеток",
    price: 11300,
    wholesalePrice: 9800,
    description: "Популярные корейские жевательные витамины для детей. Поддерживают рост, развитие и крепкий иммунитет.",
    benefits: ["Поддерживает рост и развитие", "Укрепляет иммунитет", "120 жевательных таблеток"],
    skinTypes: ["Все типы"],
    tags: ["hit"],
    inStock: true,
    image: "/images/products/tenten-kids-vitamins.jpg",
  },
  {
    id: "p7",
    slug: "beauty-box-glow",
    name: "Подарочный бьюти-бокс GLOW",
    brand: "GLOW SKLAD",
    category: "gifts",
    volume: "5 средств",
    price: 15000,
    wholesalePrice: 13000,
    description: "Готовый подарочный набор из 5 продуктов корейской уходовой и декоративной косметики в фирменной коробке с розовым наполнителем.",
    benefits: ["Готовый подарок в красивой коробке", "5 полноразмерных средств внутри", "Состав подбираем под ваш тип кожи"],
    skinTypes: ["Все типы"],
    tags: ["hit"],
    inStock: true,
    image: "/images/products/beauty-box-glow.jpg",
  },
  {
    id: "p3",
    slug: "skin1004-centella-ampoule",
    name: "Centella Ampoule",
    brand: "SKIN1004",
    category: "serums",
    volume: "55 мл",
    price: 2900,
    wholesalePrice: 2400,
    description: "Легендарная ампула на 100% экстракте центеллы. Успокаивает, увлажняет и укрепляет защитный барьер кожи.",
    benefits: ["Успокаивает и снимает раздражения", "Укрепляет защитный барьер кожи", "Интенсивно увлажняет и восстанавливает"],
    howToUse: "Нанесите 2–3 капли после тонера, распределите похлопывающими движениями.",
    skinTypes: ["Все типы", "Чувствительная", "Проблемная"],
    tags: ["hit"],
    inStock: true,
    image: "/images/products/skin1004-centella-ampoule.jpg",
  },
  {
    id: "p8",
    slug: "pom7-holiday-edition-bb",
    name: "Holiday Edition BB-крем + мини 10 мл",
    brand: "POM7",
    category: "makeup",
    volume: "BB + 10 мл",
    price: 5900,
    wholesalePrice: 4900,
    description: "BB-крем в праздничной подарочной упаковке с миниатюрой 10 мл. Выравнивает тон и даёт естественное сияние.",
    benefits: ["Подарочная упаковка с бантом", "Миниатюра 10 мл в комплекте", "4 оттенка в наличии"],
    skinTypes: ["Все типы"],
    shades: ["19", "21", "23", "25"],
    tags: ["new", "hit"],
    inStock: true,
    image: "/images/products/pom7-holiday-edition-bb.jpg",
  },
  {
    id: "p9",
    slug: "round-lab-dokdo-toner",
    name: "1025 Dokdo Toner",
    brand: "Round Lab",
    category: "toners",
    volume: "200 мл",
    price: 4000,
    wholesalePrice: 3200,
    description: "Увлажняющий тонер с морской водой острова Токто. Мягко отшелушивает, успокаивает кожу и устраняет шелушения.",
    benefits: ["Интенсивное увлажнение", "Мягкое отшелушивание", "Успокаивает и восстанавливает кожу"],
    skinTypes: ["Все типы", "Сухая", "Чувствительная"],
    tags: ["hit"],
    inStock: true,
    image: "/images/products/round-lab-dokdo-toner.jpg",
  },
  {
    id: "p10",
    slug: "axis-y-triple-pdrn-gel-toner",
    name: "Triple PDRN Gel Toner",
    brand: "AXIS-Y",
    category: "toners",
    volume: "270 мл",
    price: 5400,
    wholesalePrice: 4400,
    description: "Увлажняющий гель-тонер с растительным PDRN и пептидами. Интенсивно увлажняет, успокаивает и улучшает текстуру кожи.",
    benefits: ["Интенсивно увлажняет", "Успокаивает чувствительную кожу", "Повышает упругость"],
    skinTypes: ["Все типы", "Сухая", "Чувствительная"],
    tags: ["new"],
    inStock: true,
    image: "/images/products/axis-y-triple-pdrn-gel-toner.jpg",
  },
  {
    id: "p11",
    slug: "dr-hana-anti-acne-solution",
    name: "Anti-Acne Solution",
    brand: "DR. HANA",
    category: "creams",
    volume: "80 мл",
    price: 8900,
    wholesalePrice: 7400,
    description: "Успокаивающий крем с центеллой, ниацинамидом и экзосомами. Уменьшает покраснения, воспаления и следы постакне.",
    benefits: ["Борется с воспалениями и постакне", "Успокаивает покраснения", "Укрепляет защитный барьер"],
    skinTypes: ["Проблемная", "Жирная", "Комбинированная", "Чувствительная"],
    tags: ["hit"],
    inStock: true,
    image: "/images/products/dr-hana-anti-acne-solution.jpg",
  },
  {
    id: "p12",
    slug: "dr-althea-pdrn-reju-5000-cream",
    name: "PDRN Reju 5000 Cream",
    brand: "Dr.Althea",
    category: "creams",
    volume: "20 г",
    price: 5500,
    wholesalePrice: 4500,
    description: "Крем для восстановления кожи с PDRN. Улучшает упругость и текстуру, уменьшает сухость и успокаивает раздражения.",
    benefits: ["Улучшает упругость и текстуру", "Уменьшает сухость и раздражения", "Укрепляющий антивозрастной уход"],
    skinTypes: ["Сухая", "Чувствительная", "Все типы"],
    tags: ["new"],
    inStock: true,
    image: "/images/products/dr-althea-pdrn-reju-5000-cream.jpg",
  },
];

export const brands = Array.from(new Set(products.map((p) => p.brand))).sort();

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getCategory = (id: string) => categories.find((c) => c.id === id);

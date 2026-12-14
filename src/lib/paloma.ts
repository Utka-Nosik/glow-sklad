import crypto from "crypto";
import { bankFeeLabel, calcBankFee, formatPrice, site } from "./config";
import catalogImagesJson from "./catalog-images.json";
import {
  STUDIO_MEDIA_BY_PALOMA_ID,
  type CategoryId,
  type Product,
  type StoreSection,
  type SupplementCategoryId,
} from "./products";

const CATALOG_IMAGES = catalogImagesJson as Record<string, { src: string; fit?: "cover" | "contain" }>;

const DEFAULT_BASE = "https://connect.paloma365.com/platform/v1";
const CATALOG_TTL_MS = 60_000; // 60 сек — изменения в Paloma365 подтягиваются на сайт в течение минуты
const FETCH_TIMEOUT_MS = 20_000;

// Базовые ID справочников Paloma365 (можно переопределить через env, иначе читаются/используются дефолтные)
const DEFAULT_WAREHOUSE_ID = process.env.PALOMA_WAREHOUSE_ID || "1";
const DEFAULT_ORGANIZATION_ID = process.env.PALOMA_ORGANIZATION_ID || "1";
const DEFAULT_RETAIL_COUNTERPARTY_ID = process.env.PALOMA_DEFAULT_COUNTERPARTY_ID || "1";
const WHOLESALE_PRICE_TYPE_ID = process.env.PALOMA_WHOLESALE_PRICE_TYPE_ID || "1";

type PalomaCategory = {
  id: string;
  name: string;
  parent_id: string | null;
  deleted?: boolean;
};

type PalomaTypePrice = {
  price_type_id: string;
  price: string | number | null;
};

type PalomaItem = {
  id: string;
  name: string;
  description?: string | null;
  price: string | number | null;
  category_id?: string | null;
  image_url?: string | null;
  image_urls?: string[];
  barcodes?: string[];
  sku?: string | null;
  in_pos_menu?: boolean;
  type_prices?: PalomaTypePrice[];
  deleted?: boolean;
  updated_at?: string;
};

type PalomaPaged<T> = {
  data: T[];
  next_cursor?: string | null;
};

type PalomaMetricsResponse = {
  sections?: Array<{
    rows?: Array<{
      dims?: { item?: { id?: string; name?: string } };
      values?: { stock_quantity?: string | number | null };
    }>;
  }>;
  next_cursor?: string | null;
};

export type CatalogSnapshot = {
  products: Product[];
  brands: string[];
  updatedAt: string;
  totalInStock: number;
  totalOutOfStock: number;
  source: "paloma365";
};

function getConfig() {
  const apiKey = process.env.PALOMA_API_KEY?.trim();
  const baseUrl = (process.env.PALOMA_API_BASE?.trim() || DEFAULT_BASE).replace(/\/+$/, "");
  if (!apiKey) {
    throw new Error("PALOMA_API_KEY is not configured on the server");
  }
  return { apiKey, baseUrl };
}

class PalomaApiError extends Error {
  status: number;
  code: string;
  details: Record<string, unknown>;
  requestId?: string;
  retryable: boolean;

  constructor(
    status: number,
    payload: { error?: { code?: string; message?: string; details?: Record<string, unknown>; request_id?: string; retryable?: boolean } },
  ) {
    const err = payload?.error ?? {};
    super(err.message || `Paloma365 HTTP ${status}`);
    this.status = status;
    this.code = err.code || "unknown_error";
    this.details = err.details ?? {};
    this.requestId = err.request_id;
    this.retryable = Boolean(err.retryable) || status === 429 || status === 500 || status === 503;
  }
}

async function palomaFetch<T>(
  path: string,
  options: {
    method?: "GET" | "POST";
    body?: unknown;
    idempotencyKey?: string;
    retries?: number;
  } = {},
): Promise<T> {
  const { apiKey, baseUrl } = getConfig();
  const method = options.method ?? "GET";
  const maxRetries = options.retries ?? (method === "GET" ? 4 : 2);

  let lastErr: unknown;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      };
      if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
      }
      if (options.idempotencyKey) {
        headers["Idempotency-Key"] = options.idempotencyKey;
      }

      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
        cache: "no-store",
      });

      const text = await res.text();
      let json: unknown = {};
      try {
        json = text ? JSON.parse(text) : {};
      } catch {
        json = { error: { message: text.slice(0, 200) } };
      }

      if (!res.ok) {
        const apiErr = new PalomaApiError(res.status, json as ConstructorParameters<typeof PalomaApiError>[1]);
        if (apiErr.retryable && attempt < maxRetries - 1) {
          const retryAfter = Number(res.headers.get("retry-after") || "0");
          const delayMs = retryAfter > 0 ? retryAfter * 1000 : 500 * (attempt + 1);
          await new Promise((r) => setTimeout(r, delayMs));
          lastErr = apiErr;
          continue;
        }
        throw apiErr;
      }

      return json as T;
    } catch (err) {
      lastErr = err;
      if (err instanceof PalomaApiError && !err.retryable) {
        throw err;
      }
      if (attempt < maxRetries - 1) {
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
        continue;
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

/** Удаляем символы вне BMP (например emoji) — Paloma365 хранит строки в BMP */
function stripNonBmp(input: string): string {
  return input
    .replace(/[\uD800-\uDFFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getAlmatyDateString(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Almaty",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

const IGNORED_FOLDER_BRANDS = new Set(["glow sklad", "бады", "томирис", "все"]);
const IGNORED_PAREN_BRANDS = new Set([
  "корея",
  "оригинал",
  "акция",
  "хит",
  "новинка",
  "new",
  "sale",
  "мини",
  "пробник",
  "подарок",
  "детский",
  "взрослый",
  "розовый",
  "синий",
  "жёлтый",
  "желтый",
  "зелёный",
  "зеленый",
  "белый",
  "чёрный",
  "черный",
  "сша",
  "япония",
  "турция",
  "франция",
  "new price",
]);

const BRAND_ALIASES: Record<string, string> = {
  drcoracle: "DR.CEURACLE",
  drcuracle: "DR.CEURACLE",
  romand: "ROM&ND",
  manyofactory: "MANYO",
};

function brandNormKey(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, "");
}

function extractBrand(name: string, folderName?: string, canonicalMap?: Map<string, string>): string {
  const resolveCanonical = (raw: string) => {
    const cleaned = raw.replace(/\s+/g, " ").trim();
    const key = brandNormKey(cleaned);
    if (!key) return "GLOW SKLAD";
    if (BRAND_ALIASES[key]) return BRAND_ALIASES[key];
    const existing = canonicalMap?.get(key);
    if (existing) return existing;
    canonicalMap?.set(key, cleaned);
    return cleaned;
  };

  const folder = folderName?.trim();
  if (folder && !IGNORED_FOLDER_BRANDS.has(folder.toLowerCase())) {
    return resolveCanonical(folder);
  }

  // Пытаемся достать бренд из скобок в конце названия, например "(SKIN1004)" или "(EL AMOR)"
  const parenMatches = [...name.matchAll(/\(([^()]{2,28})\)/g)];
  for (let i = parenMatches.length - 1; i >= 0; i--) {
    const candidate = parenMatches[i][1].trim();
    const lower = candidate.toLowerCase();
    if (
      !IGNORED_PAREN_BRANDS.has(lower) &&
      !/\d+\s*(ml|мл|g|г|шт|ea|табл|капс)/i.test(candidate) &&
      !candidate.includes("/")
    ) {
      return resolveCanonical(candidate);
    }
  }

  if (folder && folder.toLowerCase() === "бады") return "БАДЫ";
  return "GLOW SKLAD";
}

function extractVolume(name: string): string | undefined {
  const m = name.match(
    /\b(\d+(?:[.,]\d+)?\s*(?:ml|мл|g|г|гр|шт|ea|табл(?:еток)?|капс(?:ул)?|стиков|пакетиков|sheets?|pcs))\b/i,
  );
  if (!m) return undefined;
  return m[1]
    .replace(/\s+/g, " ")
    .replace(/ml/i, "мл")
    .replace(/\b(g|гр)\b/i, "г")
    .replace(/шт/i, "шт")
    .trim();
}

function cleanDisplayName(rawName: string): string {
  let name = rawName.replace(/\s+/g, " ").replace(/\)\)+/g, ")").trim();
  // Если всё название написано КАПСОМ (частый случай в учётных системах), переводим в аккуратный вид
  const letters = name.replace(/[^a-zA-Zа-яА-ЯёЁ]/g, "");
  const upper = name.replace(/[^A-ZА-ЯЁ]/g, "");
  if (letters.length > 8 && upper.length / letters.length > 0.78) {
    name = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
    // Восстанавливаем частые аббревиатуры
    name = name
      .replace(/\bspf\b/gi, "SPF")
      .replace(/\bpa\+\+/gi, "PA++")
      .replace(/\bpdrn\b/gi, "PDRN")
      .replace(/\baha\b/gi, "AHA")
      .replace(/\bbha\b/gi, "BHA")
      .replace(/\bpha\b/gi, "PHA")
      .replace(/\bbb\b/gi, "BB")
      .replace(/\bcc\b/gi, "CC")
      .replace(/\bбб\b/gi, "BB")
      .replace(/\buv\b/gi, "UV")
      .replace(/\bph\b/gi, "pH")
      .replace(/\b(\d+)\s*ml\b/gi, "$1 мл")
      .replace(/\b(\d+)\s*g\b/gi, "$1 г");
  }
  return name;
}

const COSMETIC_GUARD_RE =
  /(крем|cream|сыворот|serum|serun|ампул|ampoule|пенк|foam|cleanser|cleansing|тонер|toner|пэд|pad|маск|mask|spf|солнцезащит|sun\b|sunscreen|кушон|cushion|бальзам|balm|lip|шампун|shampoo|гель для|лосьон|lotion|эссенц|essence|патч|patch|мист|mist|скраб|scrub|пилинг|peel|гидрофильн|мицел|тоник|эмульс|emulsion|флюид|масло для|пудр|тинт|тушь|помад|карандаш|румян|спонж|дезодорант|зубн|мыло|мочалк|кондиционер|фиксатор|умыван|для лица|для век|вокруг глаз|для рук|для тела|для волос)/i;

const SUPPLEMENT_RE =
  /(витамин|коллаген|омега|цинк|железо|магний|пробиотик|сироп|женьшень|инозитол|йод|кальций|бад\b|vitamin|collagen|omega|probiotic|zinc|лютеин|биотин|хлорофилл|мелатонин|капсул|табл|желе\b|пороро|pororo|фолиев|фермент|энзим|коэнзим|рыбий жир|д3|d3|b12|lacto|лакто|champ|daewon|ildong|naturalize|nutrid|vitahalo|bb lab)/i;

function detectSection(name: string, folderName?: string): StoreSection {
  if (folderName?.trim().toLowerCase() === "бады") return "vitamins";
  if (!COSMETIC_GUARD_RE.test(name) && SUPPLEMENT_RE.test(name)) return "vitamins";
  return "cosmetics";
}

function detectSupplementCategory(name: string): SupplementCategoryId {
  const t = name.toLowerCase();
  if (/(коллаген|collagen|эластин)/i.test(t)) return "collagen";
  if (/(детск|пороро|pororo|kids|кидс|тентен|tenten|бэби|baby|champ|daewon)/i.test(t)) return "kids";
  if (/(омега|omega|желез|iron|магн|magnes|цинк|zinc|кальц|calc|йод|iod|инозитол|inositol|селен|медь|минерал|фолиев)/i.test(t)) {
    return "minerals";
  }
  if (/(пробиотик|probiotic|лакто|lacto|женьшен|ginseng|сироп|иммун|фермент|энзим|хлорофилл)/i.test(t)) {
    return "immunity";
  }
  if (/(витамин|vitamin|мультивитамин|multi|d3|д3|b12|биотин|лютеин|коэнзим)/i.test(t)) return "vitamins";
  return "other";
}

function detectCategory(name: string, section: StoreSection, folderName?: string): CategoryId {
  if (section === "vitamins") return "vitamins";

  const text = `${name} ${folderName ?? ""}`.toLowerCase();

  if (
    /(шампун|кондиционер|для волос|hair|shampoo|дезодорант|deo|для рук|hand cream|для тела|body|гель для душа|зубн|паста зуб|мыло|мочалк|скраб для тела)/i.test(
      text,
    )
  ) {
    return "body";
  }

  if (
    /(бб крем|bb cream|cc cream|кушон|cushion|пудр|powder|тинт|tint|помад|lip|блеск|gloss|румян|blush|тушь|mascara|подводк|карандаш|консилер|concealer|тональн|foundation|спонж|sponge|фиксатор|fixing spray|setting spray|хайлайтер|бронзер|праймер|primer|тени для век)/i.test(
      text,
    )
  ) {
    return "makeup";
  }

  if (
    /(пенк|foam|cleanser|cleansing|умыван|гидрофильн|мицелляр|мицеляр|пилинг|peeling|скраб|scrub|очищающ|энзимн|бальзам для снятия)/i.test(
      text,
    )
  ) {
    return "cleansing";
  }

  if (/(тонер|toner|тоник|пэд|пад|pad|эссенц|essence|мист|mist|софтнер|лосьон-тонер)/i.test(text)) {
    return "toners";
  }

  if (/(сыворот|serum|serun|ампул|ampoule|бустер|booster|shot|концентрат|капсулы для лица)/i.test(text)) {
    return "serums";
  }

  if (/(набор|set\b|kit\b|бокс|box\b|подароч)/i.test(text)) {
    return "gifts";
  }

  if (
    /(крем|cream|маск|mask|патч|patch|spf|солнцезащит|sun\s|sunscreen|лосьон|lotion|эмульси|emulsion|бальзам|balm|гель для лица|флюид|мазь|стик)/i.test(
      text,
    )
  ) {
    return "creams";
  }

  return "gifts";
}

function buildSlug(id: string, name: string): string {
  // Стабильный короткий slug на базе palomaId (гарантированно уникальный и не меняется при правке названия в Paloma365)
  const ascii = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  return ascii ? `${ascii}-${id}` : `item-${id}`;
}

async function fetchAllCategories(): Promise<Map<string, PalomaCategory>> {
  const map = new Map<string, PalomaCategory>();
  let cursor: string | null | undefined = null;
  let guard = 0;
  do {
    const q: string = cursor ? `/categories?limit=200&cursor=${encodeURIComponent(cursor)}` : "/categories?limit=200";
    const page: PalomaPaged<PalomaCategory> = await palomaFetch<PalomaPaged<PalomaCategory>>(q);
    for (const c of page.data ?? []) {
      if (!c.deleted) map.set(c.id, c);
    }
    cursor = page.next_cursor;
    guard++;
  } while (cursor && guard < 20);
  return map;
}

async function fetchAllItems(): Promise<PalomaItem[]> {
  const items: PalomaItem[] = [];
  let cursor: string | null | undefined = null;
  let guard = 0;
  do {
    const q: string = cursor ? `/items?limit=200&cursor=${encodeURIComponent(cursor)}` : "/items?limit=200";
    const page: PalomaPaged<PalomaItem> = await palomaFetch<PalomaPaged<PalomaItem>>(q);
    items.push(...(page.data ?? []));
    cursor = page.next_cursor;
    guard++;
  } while (cursor && guard < 30);
  return items;
}

async function fetchAllStock(): Promise<Map<string, number>> {
  const stockMap = new Map<string, number>();
  const today = getAlmatyDateString();
  let cursor: string | null | undefined = null;
  let guard = 0;
  do {
    const q: string =
      `/reports/metrics?metrics=stock_quantity&group_by=item&from=${today}&to=${today}&limit=200` +
      (cursor ? `&cursor=${encodeURIComponent(cursor)}` : "");
    const page: PalomaMetricsResponse = await palomaFetch<PalomaMetricsResponse>(q);
    for (const row of page.sections?.[0]?.rows ?? []) {
      const id = row.dims?.item?.id;
      const qty = Number(row.values?.stock_quantity ?? 0);
      if (id && Number.isFinite(qty)) {
        stockMap.set(id, qty);
      }
    }
    cursor = page.next_cursor;
    guard++;
  } while (cursor && guard < 30);
  return stockMap;
}

async function loadFreshCatalog(): Promise<CatalogSnapshot> {
  const [catMap, rawItems, stockMap] = await Promise.all([
    fetchAllCategories(),
    fetchAllItems(),
    fetchAllStock(),
  ]);

  const products: Product[] = [];
  let totalInStock = 0;
  let totalOutOfStock = 0;

  // Заполняем канонический словарь брендов сначала из папок Paloma365, чтобы "DR. ALTHEA" и "Dr.Althea" схлопывались в одно имя
  const canonicalBrands = new Map<string, string>();
  for (const c of catMap.values()) {
    const name = c.name?.trim();
    if (name && !IGNORED_FOLDER_BRANDS.has(name.toLowerCase())) {
      const key = brandNormKey(name);
      if (key && !canonicalBrands.has(key)) canonicalBrands.set(key, name);
    }
  }

  for (const it of rawItems) {
    // Правило 1: удалённые и товары без цены (null / 0) НЕ загружаем на сайт
    if (it.deleted) continue;
    const price = Math.round(Number(it.price ?? 0));
    if (!Number.isFinite(price) || price <= 0) continue;

    // Оптовая цена из type_prices Paloma365 (если клиент заполнит в Paloma365)
    const wsEntry = it.type_prices?.find((tp) => tp.price_type_id === WHOLESALE_PRICE_TYPE_ID);
    const rawWs = wsEntry ? Math.round(Number(wsEntry.price ?? 0)) : 0;
    const hasWholesalePrice = Number.isFinite(rawWs) && rawWs > 0 && rawWs < price;
    const wholesalePrice = hasWholesalePrice ? rawWs : price;

    // Правило 2: остатки — товары с остатком <= 0 показываем в самом низу как «Нет в наличии»
    const stock = stockMap.get(it.id) ?? 0;
    const inStock = stock > 0;
    if (inStock) totalInStock++;
    else totalOutOfStock++;

    const folderName = it.category_id ? catMap.get(it.category_id)?.name : undefined;
    const brand = extractBrand(it.name, folderName, canonicalBrands);
    const displayName = cleanDisplayName(it.name);
    const volume = extractVolume(it.name);
    const section = detectSection(it.name, folderName);
    const category = detectCategory(it.name, section, folderName);
    const supplementCategory = section === "vitamins" ? detectSupplementCategory(it.name) : undefined;
    const studio = STUDIO_MEDIA_BY_PALOMA_ID[it.id];

    // Приоритет: живое фото из Paloma365 -> локальное студийное фото -> скачанное фото каталога -> заглушка
    const palomaImage = it.image_url?.trim() || it.image_urls?.[0]?.trim() || undefined;
    const downloaded = CATALOG_IMAGES[it.id];
    const image = palomaImage || studio?.image || downloaded?.src;
    const imageFit: "cover" | "contain" | undefined = palomaImage
      ? "cover"
      : studio?.image
        ? "cover"
        : downloaded?.fit;

    const description =
      it.description?.trim() ||
      studio?.description ||
      `${displayName} — оригинальная продукция ${brand} со склада GLOW SKLAD в Алматы.`;

    products.push({
      id: it.id,
      palomaId: it.id,
      slug: buildSlug(it.id, it.name),
      name: displayName,
      brand,
      section,
      category,
      supplementCategory,
      volume,
      price,
      wholesalePrice,
      hasWholesalePrice,
      description,
      benefits: studio?.benefits ?? [
        "100% оригинальная продукция",
        "В наличии на складе в Алматы",
        "Оптовые цены при заказе от 30 000 ₸",
      ],
      howToUse: studio?.howToUse,
      skinTypes: studio?.skinTypes ?? ["Все типы"],
      tags: inStock && stock >= 50 ? ["hit"] : undefined,
      stock: Math.max(0, Math.floor(stock)),
      inStock,
      image,
      imageFit,
      barcode: it.barcodes?.[0],
    });
  }

  // Дедупликация точных дублей по названию из базы Paloma365:
  // оставляем карточку с большим остатком (в наличии имеет приоритет над старой пустой копией)
  const dedupedMap = new Map<string, Product>();
  for (const p of products) {
    const key = p.name.toLowerCase().replace(/\s+/g, " ").trim();
    const existing = dedupedMap.get(key);
    if (!existing) {
      dedupedMap.set(key, p);
      continue;
    }
    const replace =
      (p.inStock && !existing.inStock) ||
      (p.inStock === existing.inStock && p.stock > existing.stock) ||
      (p.inStock === existing.inStock && p.stock === existing.stock && Number(p.id) > Number(existing.id));
    if (replace) {
      dedupedMap.set(key, p);
    }
  }

  const uniqueProducts = Array.from(dedupedMap.values());
  totalInStock = uniqueProducts.reduce((acc, p) => acc + (p.inStock ? 1 : 0), 0);
  totalOutOfStock = uniqueProducts.length - totalInStock;

  // Сортировка по умолчанию:
  // 1) Сначала ВСЕ товары в наличии, а товары без остатка — СТРОГО в самом низу
  // 2) Внутри «в наличии» сначала наши студийные фото, затем товары с загруженным фото, затем по остатку на складе
  uniqueProducts.sort((a, b) => {
    if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
    const aStudio = STUDIO_MEDIA_BY_PALOMA_ID[a.id] ? 1 : 0;
    const bStudio = STUDIO_MEDIA_BY_PALOMA_ID[b.id] ? 1 : 0;
    if (aStudio !== bStudio) return bStudio - aStudio;
    const aHasImg = a.image ? 1 : 0;
    const bHasImg = b.image ? 1 : 0;
    if (aHasImg !== bHasImg) return bHasImg - aHasImg;
    if (a.stock !== b.stock) return b.stock - a.stock;
    return a.name.localeCompare(b.name, "ru");
  });

  const brands = Array.from(new Set(uniqueProducts.map((p) => p.brand))).sort((a, b) => a.localeCompare(b, "ru"));

  return {
    products: uniqueProducts,
    brands,
    updatedAt: new Date().toISOString(),
    totalInStock,
    totalOutOfStock,
    source: "paloma365",
  };
}

// Серверный in-memory кеш на глобальном объекте (переживает HMR в dev и шарится между роутами в prod)
const globalCache = globalThis as unknown as {
  __palomaCatalog?: { snapshot: CatalogSnapshot; expiresAt: number };
  __palomaInFlight?: Promise<CatalogSnapshot>;
};

export async function getPalomaCatalog(options?: { forceRefresh?: boolean }): Promise<CatalogSnapshot> {
  const now = Date.now();
  const cached = globalCache.__palomaCatalog;

  if (!options?.forceRefresh && cached && cached.expiresAt > now) {
    return cached.snapshot;
  }

  if (globalCache.__palomaInFlight) {
    return globalCache.__palomaInFlight;
  }

  const promise = loadFreshCatalog()
    .then((snapshot) => {
      globalCache.__palomaCatalog = {
        snapshot,
        expiresAt: Date.now() + CATALOG_TTL_MS,
      };
      return snapshot;
    })
    .catch((err) => {
      // Если Paloma365 кратковременно не ответила, но у нас есть прошлый снимок — отдаём его, чтобы сайт не падал
      if (cached?.snapshot) {
        console.warn("[paloma] Refresh failed, serving stale catalog:", err instanceof Error ? err.message : err);
        return cached.snapshot;
      }
      throw err;
    })
    .finally(() => {
      globalCache.__palomaInFlight = undefined;
    });

  globalCache.__palomaInFlight = promise;
  return promise;
}

export async function getPalomaProductBySlugOrId(slugOrId: string): Promise<{
  product: Product | undefined;
  catalog: CatalogSnapshot;
}> {
  const catalog = await getPalomaCatalog();
  // Извлекаем id из хвоста slug (формат "<ascii>-<palomaId>") или ищем напрямую
  const tailId = slugOrId.split("-").pop() ?? slugOrId;
  const product =
    catalog.products.find((p) => p.id === slugOrId || p.slug === slugOrId || p.id === tailId);
  return { product, catalog };
}

/**
 * Поиск или создание покупателя в Paloma365 по телефону (E.164).
 * Если возникла любая ошибка при создании клиента, безопасно возвращаем дефолтного
 * контрагента "Розница glow" (id = "1"), чтобы заказ всё равно гарантированно создался!
 */
async function resolveCustomerId(customer: { name: string; phoneE164: string; address?: string }): Promise<string> {
  const cleanName = stripNonBmp(customer.name).slice(0, 120) || "Покупатель сайта";
  const digits = customer.phoneE164.replace(/\D/g, "");
  const externalId = `web-phone-${digits}`;

  try {
    const res = await palomaFetch<{ id?: string }>("/customers", {
      method: "POST",
      idempotencyKey: `cust-${digits}-${crypto.randomUUID().slice(0, 8)}`,
      body: {
        name: cleanName,
        external_id: externalId,
        phone: customer.phoneE164,
        address: customer.address ? stripNonBmp(customer.address).slice(0, 240) : null,
        note: "Покупатель с сайта GLOW SKLAD",
      },
    });
    if (res?.id) return String(res.id);
  } catch (err) {
    if (err instanceof PalomaApiError && err.code === "phone_taken") {
      const existingId = err.details?.customer_id;
      if (existingId) return String(existingId);
    }
    console.warn("[paloma] Customer sync fallback to default counterparty:", err instanceof Error ? err.message : err);
  }

  return DEFAULT_RETAIL_COUNTERPARTY_ID;
}

export type DraftOrderInput = {
  customer: { name: string; phoneDisplay: string; phoneE164: string };
  delivery: string;
  deliveryLabel: string;
  deliveryDetails?: {
    city?: string;
    carrier?: string;
    address?: string;
    recipientFio?: string;
    postalCode?: string;
  };
  address?: string;
  payment: "kaspi-transfer" | "kaspi-qr";
  paymentLabel: string;
  comment?: string;
  lines: Array<{ itemId: string; qty: number; shade?: string }>;
};

export type DraftOrderResult = {
  documentId: string;
  orderNumber: string;
  conducted: false;
  isWholesale: boolean;
  subtotal: number;
  bankFee: number;
  total: number;
  pricedLines: Array<{
    itemId: string;
    name: string;
    brand: string;
    shade?: string;
    qty: number;
    unitPrice: number;
    lineTotal: number;
  }>;
};

/**
 * Создаёт НЕПРОВЕДЁННЫЙ ЧЕРНОВИК документа «Реализация товаров» (`goods_sale`) в Paloma365.
 * Остатки на складе НЕ списываются — менеджер проверяет заказ, подтверждает с клиентом в WhatsApp
 * и вручную проводит документ в Paloma365.
 * Цены пересчитываются СТРОГО на сервере из актуального каталога Paloma365.
 */
export async function createPalomaDraftOrder(input: DraftOrderInput): Promise<DraftOrderResult> {
  const catalog = await getPalomaCatalog();
  const byId = new Map(catalog.products.map((p) => [p.id, p]));

  // Агрегируем одинаковые itemId (на случай разных оттенков одного товара) для строк документа Paloma365,
  // но сохраняем детальные строки для текста WhatsApp
  const resolved = input.lines.map((line) => {
    const product = byId.get(line.itemId);
    if (!product) {
      throw new Error(`Товар ${line.itemId} больше не доступен в каталоге`);
    }
    const qty = Math.max(1, Math.min(999, Math.floor(line.qty)));
    return { product, qty, shade: line.shade };
  });

  const wholesaleTotal = resolved.reduce((s, r) => s + r.product.wholesalePrice * r.qty, 0);
  const hasAnyWholesale = resolved.some((r) => r.product.hasWholesalePrice);
  const isWholesale = hasAnyWholesale && wholesaleTotal >= site.wholesaleMin;

  const pricedLines = resolved.map((r) => {
    const unitPrice = isWholesale ? r.product.wholesalePrice : r.product.price;
    return {
      itemId: r.product.id,
      name: r.product.name,
      brand: r.product.brand,
      shade: r.shade,
      qty: r.qty,
      unitPrice,
      lineTotal: unitPrice * r.qty,
    };
  });

  const subtotal = pricedLines.reduce((s, l) => s + l.lineTotal, 0);
  const bankFee = calcBankFee(subtotal);
  const total = subtotal + bankFee;

  // Собираем строки документа для Paloma365 (группируем по item_id)
  const docLinesMap = new Map<string, { item_id: string; qty: number; price: number }>();
  for (const l of pricedLines) {
    const prev = docLinesMap.get(l.itemId);
    if (prev) {
      prev.qty += l.qty;
    } else {
      docLinesMap.set(l.itemId, { item_id: l.itemId, qty: l.qty, price: l.unitPrice });
    }
  }

  const d = input.deliveryDetails;
  const fullAddress = [d?.city, d?.postalCode ? `индекс ${d.postalCode}` : "", d?.address || input.address]
    .filter(Boolean)
    .join(", ");

  const counterpartyId = await resolveCustomerId({
    name: input.customer.name,
    phoneE164: input.customer.phoneE164,
    address: fullAddress || undefined,
  });

  const noteParts = [
    `ЗАКАЗ С САЙТА (ОЖИДАЕТ ПОДТВЕРЖДЕНИЯ)`,
    `Клиент: ${input.customer.name} (${input.customer.phoneDisplay})`,
    `Доставка: ${input.deliveryLabel}`,
    d?.city ? `Город: ${d.city}` : "",
    d?.carrier ? `ТК/Служба: ${d.carrier}` : "",
    d?.recipientFio ? `ФИО получателя: ${d.recipientFio}` : "",
    d?.postalCode ? `Индекс: ${d.postalCode}` : "",
    d?.address || input.address ? `Адрес: ${d?.address || input.address}` : "",
    `Оплата: ${input.paymentLabel}`,
    `Товары: ${formatPrice(subtotal)} | ${bankFeeLabel}: ${formatPrice(bankFee)} | К оплате: ${formatPrice(total)}`,
    isWholesale ? "Прайс: оптовый" : "Прайс: розничный",
    input.comment ? `Комментарий: ${input.comment}` : "",
  ].filter(Boolean);

  const note = stripNonBmp(noteParts.join(" | ")).slice(0, 500);
  const externalId = `web-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

  // ВАЖНО: поле `conduct` НЕ передаётся (default = false) — документ создаётся ТОЛЬКО как черновик!
  const doc = await palomaFetch<{
    id: string;
    number?: string;
    conducted?: boolean;
    total?: string;
  }>("/documents", {
    method: "POST",
    idempotencyKey: externalId,
    body: {
      type: "goods_sale",
      external_id: externalId,
      warehouse_id: DEFAULT_WAREHOUSE_ID,
      organization_id: DEFAULT_ORGANIZATION_ID,
      counterparty_id: counterpartyId,
      note,
      lines: Array.from(docLinesMap.values()).map((l) => ({
        item_id: l.item_id,
        quantity: String(l.qty),
        price: l.price.toFixed(2),
      })),
    },
  });

  return {
    documentId: String(doc.id),
    orderNumber: String(doc.number || doc.id),
    conducted: false,
    isWholesale,
    subtotal,
    bankFee,
    total,
    pricedLines,
  };
}

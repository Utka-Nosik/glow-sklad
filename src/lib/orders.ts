// Оформление заказа.
// Заказ отправляется на сервер (/api/orders), где создаётся непроведённый черновик
// «Реализация товаров» в Paloma365 (остатки НЕ списываются до подтверждения менеджером),
// а затем возвращается ссылка в WhatsApp с номером заказа из Paloma365.

import { bankFeeLabel, calcBankFee, formatPrice, site } from "./config";

export type DeliveryMethod = "kamaz" | "rail" | "avia" | "kazpost" | "courier" | "pickup";
export type PaymentMethod = "kaspi-transfer" | "kaspi-qr";

export const deliveryOrder: DeliveryMethod[] = ["kamaz", "rail", "avia", "kazpost", "courier", "pickup"];

export const deliveryLabels: Record<DeliveryMethod, string> = {
  kamaz: "КАМАЗ",
  rail: "ЖД",
  avia: "Авиа",
  kazpost: "Казпочта",
  courier: "Курьер по городу",
  pickup: "Самовывоз",
};

/** Популярные организации / логистические компании по каждому способу доставки */
export const deliveryCarriers: Partial<Record<DeliveryMethod, string[]>> = {
  kamaz: ["Jet Logistic", "ABT & E-Trans", "СДЭК", "Avis Logistics", "КИТ (GTD)", "Фура / свой перевозчик"],
  rail: ["Jet Logistic", "ABT & E-Trans", "Exline", "Через проводника", "Другая ЖД-логистика"],
  avia: ["Exline", "СДЭК Авиа", "Avis Logistics", "Jet Logistic", "Air Astana Cargo"],
  courier: ["Яндекс Доставка", "inDrive Курьер", "Свой курьер"],
};

export const paymentLabels: Record<PaymentMethod, string> = {
  "kaspi-transfer": "Kaspi перевод",
  "kaspi-qr": "Kaspi QR (при получении / в бутике)",
};

export type DeliveryDetails = {
  city?: string;
  carrier?: string;
  address?: string;
  recipientFio?: string;
  postalCode?: string;
};

export type OrderLine = {
  name: string;
  brand: string;
  shade?: string;
  qty: number;
  unitPrice: number;
  palomaId?: string;
};

export type Order = {
  orderNumber?: string;
  customer: { name: string; phone: string };
  delivery: DeliveryMethod;
  deliveryDetails?: DeliveryDetails;
  /** Обратная совместимость со старым полем address */
  address?: string;
  payment: PaymentMethod;
  comment?: string;
  lines: OrderLine[];
  isWholesale: boolean;
  subtotal?: number;
  bankFee?: number;
  total: number;
};

const GENERIC_BRANDS = new Set(["бады", "glow sklad"]);

function formatLineTitle(l: OrderLine): string {
  const brand = l.brand.trim();
  const name = l.name.trim();
  const skipBrand =
    !brand ||
    GENERIC_BRANDS.has(brand.toLowerCase()) ||
    name.toLowerCase().includes(brand.toLowerCase());
  const base = skipBrand ? name : `${brand} — ${name}`;
  return l.shade ? `${base} (оттенок ${l.shade})` : base;
}

/**
 * Формирует чистое, аккуратное сообщение для WhatsApp без проблемных эмодзи.
 */
export function orderToText(order: Order) {
  const rows = order.lines.map((l, i) => {
    const lineSum = l.qty * l.unitPrice;
    const qtyPart =
      l.qty > 1
        ? `${l.qty} шт × ${formatPrice(l.unitPrice)} = *${formatPrice(lineSum)}*`
        : `1 шт — *${formatPrice(lineSum)}*`;
    return `${i + 1}. ${formatLineTitle(l)}\n   ${qtyPart}`;
  });

  const orderTitle = order.orderNumber ? `*Заказ №${order.orderNumber}*` : `*Новый заказ*`;
  const d = order.deliveryDetails;
  const address = d?.address || order.address;
  const subtotal = order.subtotal ?? order.lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
  const bankFee = order.bankFee ?? calcBankFee(subtotal);
  const totalWithFee = order.subtotal !== undefined ? order.total : subtotal + bankFee;
  const totalQty = order.lines.reduce((s, l) => s + l.qty, 0);

  const lines: string[] = [
    `Здравствуйте! Оформил(а) заказ на сайте *${site.name}*.`,
    "",
    orderTitle,
    "--------------------",
    ...rows,
    "--------------------",
    `Товары (${totalQty} шт): ${formatPrice(subtotal)}`,
    `${bankFeeLabel}: ${formatPrice(bankFee)}`,
    `*Итого к оплате:* *${formatPrice(totalWithFee)}*`,
    "",
    `*Имя:* ${order.customer.name}`,
    `*Телефон:* ${order.customer.phone}`,
    `*Способ отправки:* ${deliveryLabels[order.delivery]}`,
  ];

  if (d?.city) lines.push(`*Город:* ${d.city}`);
  if (d?.carrier) lines.push(`*Логистика / служба:* ${d.carrier}`);
  if (d?.recipientFio) lines.push(`*ФИО получателя:* ${d.recipientFio}`);
  if (d?.postalCode) lines.push(`*Индекс:* ${d.postalCode}`);
  if (address) lines.push(`*Адрес:* ${address}`);

  lines.push(`*Оплата:* ${paymentLabels[order.payment]}`);

  if (order.comment) {
    lines.push(`*Комментарий:* ${order.comment}`);
  }

  lines.push("", "Буду ждать подтверждения заказа. Спасибо!");

  return lines.join("\n");
}

export type SubmitOrderResponse = {
  redirectUrl: string;
  orderNumber: string;
  documentId: string;
  total: number;
  isWholesale: boolean;
};

/** Отправка заказа: создаёт черновик в Paloma365 и возвращает ссылку на WhatsApp */
export async function submitOrder(order: Order): Promise<SubmitOrderResponse> {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customer: order.customer,
      delivery: order.delivery,
      deliveryDetails: order.deliveryDetails,
      address: order.deliveryDetails?.address || order.address,
      payment: order.payment,
      comment: order.comment,
      lines: order.lines.map((l) => ({
        itemId: l.palomaId,
        palomaId: l.palomaId,
        qty: l.qty,
        shade: l.shade,
      })),
    }),
  });

  const data = (await res.json()) as Partial<SubmitOrderResponse> & { error?: string };
  if (!res.ok || !data.redirectUrl) {
    throw new Error(data.error || "Не удалось оформить заказ. Попробуйте ещё раз.");
  }
  return data as SubmitOrderResponse;
}

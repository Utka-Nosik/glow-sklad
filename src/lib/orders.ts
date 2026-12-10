// Оформление заказа.
// Заказ отправляется на сервер (/api/orders), где создаётся непроведённый черновик
// «Реализация товаров» в Paloma365 (остатки НЕ списываются до подтверждения менеджером),
// а затем возвращается ссылка в WhatsApp с номером заказа из Paloma365.

import { formatPrice, site } from "./config";

export type DeliveryMethod = "pickup" | "almaty" | "kazakhstan";
export type PaymentMethod = "kaspi-transfer" | "kaspi-qr";

export const deliveryLabels: Record<DeliveryMethod, string> = {
  pickup: "Самовывоз из бутика",
  almaty: "Доставка по Алматы",
  kazakhstan: "Отправка по Казахстану",
};

export const paymentLabels: Record<PaymentMethod, string> = {
  "kaspi-transfer": "Kaspi перевод",
  "kaspi-qr": "Kaspi QR (при получении / в бутике)",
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
  address?: string;
  payment: PaymentMethod;
  comment?: string;
  lines: OrderLine[];
  isWholesale: boolean;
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
 * Формирует чистое, аккуратное сообщение для WhatsApp без проблемных эмодзи
 * (которые на некоторых устройствах ломаются в символ «»).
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

  const orderTitle = order.orderNumber
    ? `*Заказ №${order.orderNumber}*`
    : `*Новый заказ*`;

  const lines: string[] = [
    `Здравствуйте! Оформил(а) заказ на сайте *${site.name}*.`,
    "",
    orderTitle,
    "--------------------",
    ...rows,
    "--------------------",
    `*Итого:* *${formatPrice(order.total)}* (${order.isWholesale ? "оптовые цены" : "розничные цены"})`,
    "",
    `*Имя:* ${order.customer.name}`,
    `*Телефон:* ${order.customer.phone}`,
    `*Получение:* ${deliveryLabels[order.delivery]}`,
  ];

  if (order.address) {
    lines.push(`*Адрес:* ${order.address}`);
  }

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
      address: order.address,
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

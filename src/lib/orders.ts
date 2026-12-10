// Оформление заказа.
// Этап 2: заказ отправляется на сервер (/api/orders), где создаётся непроведённый черновик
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

export function orderToText(order: Order) {
  const rows = order.lines.map(
    (l, i) =>
      `${i + 1}. ${l.brand} ${l.name}${l.shade ? ` (оттенок ${l.shade})` : ""} — ${l.qty} шт × ${formatPrice(l.unitPrice)}`,
  );
  const header = order.orderNumber
    ? `🛍 Заказ №${order.orderNumber} с сайта ${site.name}`
    : `🛍 Новый заказ с сайта ${site.name}`;

  return [
    header,
    "",
    ...rows,
    "",
    `Цены: ${order.isWholesale ? "оптовые" : "розничные"}`,
    `Итого: ${formatPrice(order.total)}`,
    "",
    `Имя: ${order.customer.name}`,
    `Телефон: ${order.customer.phone}`,
    `Получение: ${deliveryLabels[order.delivery]}`,
    order.address ? `Адрес: ${order.address}` : "",
    `Оплата: ${paymentLabels[order.payment]}`,
    order.comment ? `Комментарий: ${order.comment}` : "",
  ]
    .filter((l, i, arr) => l !== "" || arr[i - 1] !== "")
    .join("\n");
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

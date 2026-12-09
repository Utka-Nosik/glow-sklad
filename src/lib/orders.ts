// Оформление заказа.
// Этап 1: заказ формируется в текст и отправляется в WhatsApp.
// Этап 2: здесь будет вызов API-роута, который создаёт заказ в Paloma365.

import { formatPrice, site, whatsappLink } from "./config";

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

export type OrderLine = { name: string; brand: string; shade?: string; qty: number; unitPrice: number; palomaId?: string };

export type Order = {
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
    (l, i) => `${i + 1}. ${l.brand} ${l.name}${l.shade ? ` (оттенок ${l.shade})` : ""} — ${l.qty} шт × ${formatPrice(l.unitPrice)}`,
  );
  return [
    `🛍 Новый заказ с сайта ${site.name}`,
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

/** Отправка заказа. Возвращает ссылку для перехода (этап 1 — WhatsApp). */
export async function submitOrder(order: Order): Promise<{ redirectUrl: string }> {
  // TODO (этап 2): POST /api/orders → создание заказа в Paloma365
  return { redirectUrl: whatsappLink(orderToText(order)) };
}

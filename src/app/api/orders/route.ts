import { NextResponse } from "next/server";
import { createPalomaDraftOrder } from "@/lib/paloma";
import { whatsappLink } from "@/lib/config";
import {
  deliveryLabels,
  orderToText,
  paymentLabels,
  type DeliveryDetails,
  type DeliveryMethod,
  type PaymentMethod,
} from "@/lib/orders";

type IncomingOrderBody = {
  customer?: { name?: string; phone?: string };
  delivery?: DeliveryMethod;
  deliveryDetails?: DeliveryDetails;
  address?: string;
  payment?: PaymentMethod;
  comment?: string;
  lines?: Array<{ itemId?: string; palomaId?: string; qty?: number; shade?: string }>;
};

function parseKzPhone(raw: string): { e164: string; display: string } | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
    digits = digits.slice(1);
  }
  if (digits.length !== 10) return null;
  const display = `+7 ${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
  return { e164: `+7${digits}`, display };
}

function cleanField(v: unknown, max = 160): string | undefined {
  if (typeof v !== "string") return undefined;
  const trimmed = v.trim().slice(0, max);
  return trimmed.length > 0 ? trimmed : undefined;
}

export async function POST(req: Request) {
  let body: IncomingOrderBody;
  try {
    body = (await req.json()) as IncomingOrderBody;
  } catch {
    return NextResponse.json({ error: "Некорректный формат запроса" }, { status: 400 });
  }

  const name = (body.customer?.name ?? "").trim();
  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: "Укажите корректное имя" }, { status: 400 });
  }

  const phone = parseKzPhone(body.customer?.phone ?? "");
  if (!phone) {
    return NextResponse.json({ error: "Укажите корректный номер телефона Казахстана (+7 и 10 цифр)" }, { status: 400 });
  }

  const delivery: DeliveryMethod =
    body.delivery && body.delivery in deliveryLabels ? body.delivery : "courier";

  const rawDetails = body.deliveryDetails ?? {};
  const details: DeliveryDetails = {
    city: cleanField(rawDetails.city, 80),
    carrier: cleanField(rawDetails.carrier, 120),
    address: cleanField(rawDetails.address ?? body.address, 220),
    recipientFio: cleanField(rawDetails.recipientFio, 140),
    postalCode: cleanField(rawDetails.postalCode, 20),
  };

  // Валидация обязательных данных по каждому способу доставки
  if (delivery === "courier") {
    if (!details.address || details.address.length < 5) {
      return NextResponse.json({ error: "Укажите адрес доставки по Алматы" }, { status: 400 });
    }
  } else if (delivery === "kazpost") {
    if (!details.recipientFio || details.recipientFio.length < 5) {
      return NextResponse.json({ error: "Укажите ФИО получателя для Казпочты" }, { status: 400 });
    }
    if (!details.postalCode || details.postalCode.length < 5) {
      return NextResponse.json({ error: "Укажите почтовый индекс для Казпочты" }, { status: 400 });
    }
    if (!details.address || details.address.length < 5) {
      return NextResponse.json({ error: "Укажите полный адрес доставки для Казпочты" }, { status: 400 });
    }
  } else if (delivery === "kamaz" || delivery === "rail" || delivery === "avia") {
    if (!details.city || details.city.length < 2) {
      return NextResponse.json({ error: "Укажите город получения" }, { status: 400 });
    }
    if (!details.carrier || details.carrier.length < 2) {
      return NextResponse.json({ error: "Выберите или укажите транспортную компанию" }, { status: 400 });
    }
  }

  const payment: PaymentMethod =
    body.payment && body.payment in paymentLabels ? body.payment : "kaspi-transfer";

  const rawLines = Array.isArray(body.lines) ? body.lines : [];
  if (rawLines.length === 0 || rawLines.length > 100) {
    return NextResponse.json({ error: "Корзина пуста или содержит слишком много позиций" }, { status: 400 });
  }

  const lines = rawLines
    .map((l) => ({
      itemId: String(l.palomaId || l.itemId || "").trim(),
      qty: Math.floor(Number(l.qty ?? 0)),
      shade: l.shade ? String(l.shade).trim().slice(0, 40) : undefined,
    }))
    .filter((l) => l.itemId.length > 0 && l.qty > 0);

  if (lines.length === 0) {
    return NextResponse.json({ error: "В заказе нет корректных позиций" }, { status: 400 });
  }

  const comment = cleanField(body.comment, 300);

  try {
    const draft = await createPalomaDraftOrder({
      customer: { name, phoneDisplay: phone.display, phoneE164: phone.e164 },
      delivery,
      deliveryLabel: deliveryLabels[delivery],
      deliveryDetails: delivery === "pickup" ? undefined : details,
      address: delivery === "pickup" ? undefined : details.address,
      payment,
      paymentLabel: paymentLabels[payment],
      comment,
      lines,
    });

    const whatsappText = orderToText({
      orderNumber: draft.orderNumber,
      customer: { name, phone: phone.display },
      delivery,
      deliveryDetails: delivery === "pickup" ? undefined : details,
      payment,
      comment,
      isWholesale: draft.isWholesale,
      subtotal: draft.subtotal,
      bankFee: draft.bankFee,
      total: draft.total,
      lines: draft.pricedLines.map((l) => ({
        name: l.name,
        brand: l.brand,
        shade: l.shade,
        qty: l.qty,
        unitPrice: l.unitPrice,
        palomaId: l.itemId,
      })),
    });

    return NextResponse.json(
      {
        orderNumber: draft.orderNumber,
        documentId: draft.documentId,
        conducted: false,
        subtotal: draft.subtotal,
        bankFee: draft.bankFee,
        total: draft.total,
        isWholesale: draft.isWholesale,
        redirectUrl: whatsappLink(whatsappText),
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[api/orders] Failed to create Paloma365 draft order:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      {
        error:
          err instanceof Error && err.message.includes("больше не доступен")
            ? err.message
            : "Не удалось создать заказ в системе учёта. Попробуйте ещё раз или напишите нам в WhatsApp.",
      },
      { status: 502 },
    );
  }
}

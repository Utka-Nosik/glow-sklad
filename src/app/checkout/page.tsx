"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { WhatsAppIcon } from "@/components/Icons";
import { formatPrice } from "@/lib/config";
import { deliveryLabels, paymentLabels, submitOrder, type DeliveryMethod, type PaymentMethod } from "@/lib/orders";

type FieldErrors = {
  name?: string;
  phone?: string;
  address?: string;
  general?: string;
};

type SentInfo = {
  redirectUrl: string;
  orderNumber: string;
  total: number;
  popupBlocked: boolean;
};

/** Принимает сырой ввод/вставку и возвращает до 10 цифр номера после +7 */
function normalizeKzDigits(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.length >= 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

/** Формат: 771-252-53-33 (3-3-2-2) */
function formatKzLocal(digits: string): string {
  const p1 = digits.slice(0, 3);
  const p2 = digits.slice(3, 6);
  const p3 = digits.slice(6, 8);
  const p4 = digits.slice(8, 10);
  return [p1, p2, p3, p4].filter(Boolean).join("-");
}

export default function CheckoutPage() {
  const { lines, ready, total, isWholesale, clear, closeDrawer } = useCart();
  const [name, setName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [delivery, setDelivery] = useState<DeliveryMethod>("almaty");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("kaspi-transfer");
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<SentInfo | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-24 text-center text-muted">Загрузка…</div>;

  // Показываем экран «Спасибо» только пока корзина пуста — если пользователь вернулся и добавил новые товары, открывается форма нового заказа
  if (sent && !lines.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="text-6xl">💛</div>
        <div className="mt-4 inline-flex rounded-full bg-berry/10 px-4 py-1 text-xs font-semibold text-berry">
          Заказ №{sent.orderNumber} · {formatPrice(sent.total)}
        </div>
        <h1 className="mt-3 font-serif text-4xl font-semibold">Заказ создан!</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
          {sent.popupBlocked
            ? "Заказ зарегистрирован в системе и ожидает подтверждения менеджера. Нажмите кнопку ниже, чтобы отправить его в WhatsApp для подтверждения и оплаты через Kaspi."
            : "Заказ зарегистрирован в системе и ожидает подтверждения менеджера. Отправьте открывшееся сообщение в WhatsApp — менеджер подтвердит наличие и пришлёт реквизиты Kaspi."}
        </p>
        <a
          href={sent.redirectUrl}
          target="_blank"
          rel="noreferrer"
          className="btn mt-8 bg-[#25D366] text-white shadow-md hover:bg-[#1fb857]"
        >
          <WhatsAppIcon size={18} />
          {sent.popupBlocked ? "Отправить заказ в WhatsApp" : "Открыть WhatsApp ещё раз"}
        </a>
        <Link href="/" className="mt-4 block text-sm text-muted hover:text-berry">
          Вернуться к товарам
        </Link>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold">Корзина пуста</h1>
        <Link href="/" className="btn btn-primary mt-8">
          К товарам
        </Link>
      </div>
    );
  }

  const clearFieldError = (field: keyof FieldErrors) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: FieldErrors = {};

    if (name.trim().length < 2) {
      next.name = "Укажите ваше имя";
    }

    if (phoneDigits.length < 10) {
      next.phone = "Введите полностью 10 цифр номера после +7";
    }

    if (delivery !== "pickup" && address.trim().length < 5) {
      next.address = delivery === "almaty" ? "Укажите улицу и номер дома" : "Укажите город и адрес доставки";
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      if (next.name) nameRef.current?.focus();
      else if (next.phone) phoneRef.current?.focus();
      else if (next.address) addressRef.current?.focus();
      return;
    }

    setErrors({});
    setSending(true);
    try {
      const res = await submitOrder({
        customer: { name: name.trim(), phone: `+7 ${formatKzLocal(phoneDigits)}` },
        delivery,
        address: delivery === "pickup" ? undefined : address.trim(),
        payment,
        comment: comment.trim() || undefined,
        isWholesale,
        total,
        lines: lines.map((l) => ({
          name: l.product.name,
          brand: l.product.brand,
          shade: l.shade,
          qty: l.qty,
          unitPrice: l.unitPrice,
          palomaId: l.product.palomaId || l.product.id,
        })),
      });
      // Очищаем корзину и localStorage ДО перехода в WhatsApp, чтобы браузер гарантированно сохранил пустую корзину
      clear();
      closeDrawer();
      const popup = window.open(res.redirectUrl, "_blank");
      setSent({
        redirectUrl: res.redirectUrl,
        orderNumber: res.orderNumber,
        total: res.total,
        popupBlocked: !popup,
      });
    } catch (err) {
      setErrors({
        general: err instanceof Error ? err.message : "Не удалось отправить заказ. Попробуйте ещё раз.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-4xl font-semibold sm:text-5xl">Оформление заказа</h1>
        <Link href="/cart" className="text-sm text-muted hover:text-berry">
          ← В корзину
        </Link>
      </div>

      <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_380px] lg:gap-8">
        <div className="space-y-5">
          <Section title="Контактные данные">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted" htmlFor="checkout-name">
                  Имя
                </label>
                <input
                  id="checkout-name"
                  ref={nameRef}
                  className={`input ${errors.name ? "input-error" : ""}`}
                  placeholder="Алия"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError("name");
                  }}
                />
                {errors.name && <p className="mt-1.5 text-xs font-medium text-[#c81e45]">{errors.name}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted" htmlFor="checkout-phone">
                  Телефон / WhatsApp
                </label>
                <div
                  className={`flex items-center overflow-hidden rounded-[14px] border bg-white transition focus-within:border-berry ${
                    errors.phone ? "border-[#c81e45] bg-[#fff5f7]" : "border-powder"
                  }`}
                >
                  <span className="select-none border-r border-powder/70 bg-cream/70 px-3.5 py-3 text-base font-semibold text-ink">
                    +7
                  </span>
                  <input
                    id="checkout-phone"
                    ref={phoneRef}
                    className="w-full bg-transparent px-3 py-3 text-base outline-none"
                    placeholder="771-123-45-67"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    aria-invalid={Boolean(errors.phone)}
                    value={formatKzLocal(phoneDigits)}
                    onChange={(e) => {
                      setPhoneDigits(normalizeKzDigits(e.target.value));
                      clearFieldError("phone");
                    }}
                  />
                </div>
                {errors.phone && <p className="mt-1.5 text-xs font-medium text-[#c81e45]">{errors.phone}</p>}
              </div>
            </div>
          </Section>

          <Section title="Способ получения">
            <div className="grid gap-2.5 md:grid-cols-3">
              {(Object.keys(deliveryLabels) as DeliveryMethod[]).map((d) => (
                <Option
                  key={d}
                  active={delivery === d}
                  onClick={() => {
                    setDelivery(d);
                    clearFieldError("address");
                  }}
                >
                  {deliveryLabels[d]}
                </Option>
              ))}
            </div>

            {delivery === "pickup" ? (
              <p className="mt-3 text-sm text-muted">Бутик: ТЦ «Адем 3», сектор F2, бутик 777 · Вт–Вс 08:00–19:00.</p>
            ) : (
              <div className="mt-3">
                <input
                  ref={addressRef}
                  className={`input ${errors.address ? "input-error" : ""}`}
                  autoComplete="street-address"
                  aria-invalid={Boolean(errors.address)}
                  placeholder={delivery === "almaty" ? "Улица, дом, квартира" : "Город, адрес или отделение"}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    clearFieldError("address");
                  }}
                />
                {errors.address && <p className="mt-1.5 text-xs font-medium text-[#c81e45]">{errors.address}</p>}
              </div>
            )}
          </Section>

          <Section title="Оплата">
            <div className="grid gap-2.5 md:grid-cols-2">
              {(Object.keys(paymentLabels) as PaymentMethod[]).map((p) => (
                <Option key={p} active={payment === p} onClick={() => setPayment(p)}>
                  <span className="mr-2 rounded bg-[#f14635] px-1.5 py-0.5 text-[10px] font-bold text-white">Kaspi</span>
                  {paymentLabels[p]}
                </Option>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">Реквизиты для оплаты менеджер отправит после подтверждения заказа.</p>
          </Section>

          <Section title="Комментарий">
            <textarea
              className="input min-h-24"
              placeholder="Пожелания к заказу или времени доставки"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </Section>
        </div>

        <aside className="h-fit space-y-4 rounded-3xl border border-powder/60 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl font-semibold">Ваш заказ</h2>
          <ul className="divide-y divide-powder/40 text-sm">
            {lines.map((l) => (
              <li key={l.productId + (l.shade ?? "")} className="flex justify-between gap-3 py-2.5 first:pt-0">
                <span className="text-muted">
                  {l.product.brand} {l.product.name}
                  {l.shade ? ` (${l.shade})` : ""} × {l.qty}
                  {!l.product.inStock && (
                    <span className="ml-1.5 inline-block rounded bg-[#fff5f7] px-1.5 py-0.5 text-[10px] font-semibold text-[#c81e45]">
                      нет на складе
                    </span>
                  )}
                </span>
                <span className="shrink-0 font-medium">{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-powder pt-3 text-xs text-muted">
            Цены: {isWholesale ? "оптовые" : "розничные"} · доставка рассчитывается менеджером
          </div>
          <div className="flex items-end justify-between">
            <span className="font-semibold">Итого</span>
            <span className="text-2xl font-bold">{formatPrice(total)}</span>
          </div>
          {errors.general && <p className="rounded-xl bg-[#fff5f7] p-3 text-xs font-medium text-[#c81e45]">{errors.general}</p>}
          <button type="submit" className="btn btn-primary w-full" disabled={sending}>
            {sending ? "Оформляем заказ…" : "Подтвердить заказ"}
          </button>
          <p className="text-center text-xs text-muted">
            Заказ создастся для подтверждения менеджером и откроется WhatsApp
          </p>
        </aside>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-powder/60 bg-white p-5 sm:p-6">
      <h2 className="mb-4 font-serif text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Option({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-12 items-center rounded-2xl border-2 px-4 py-3 text-left text-sm font-medium transition ${
        active ? "border-berry bg-berry/5" : "border-powder hover:border-rose"
      }`}
    >
      {children}
    </button>
  );
}

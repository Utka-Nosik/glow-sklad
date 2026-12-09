"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/config";
import { deliveryLabels, paymentLabels, submitOrder, type DeliveryMethod, type PaymentMethod } from "@/lib/orders";

export default function CheckoutPage() {
  const { lines, ready, total, isWholesale, clear } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+7 ");
  const [delivery, setDelivery] = useState<DeliveryMethod>("almaty");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("kaspi-transfer");
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");

  if (!ready) return <div className="mx-auto max-w-7xl px-4 py-24 text-center text-muted">Загрузка…</div>;

  if (sent) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="text-6xl">💛</div>
        <h1 className="mt-4 font-serif text-4xl font-semibold">Спасибо за заказ!</h1>
        <p className="mt-2 text-muted">Мы открыли WhatsApp с текстом заказа — отправьте сообщение, и менеджер свяжется с вами для подтверждения и оплаты через Kaspi.</p>
        <a href={sent} target="_blank" rel="noreferrer" className="btn btn-primary mt-8">Открыть WhatsApp ещё раз</a>
        <Link href="/catalog" className="mt-4 block text-sm text-muted hover:text-berry">Вернуться в каталог</Link>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold">Корзина пуста</h1>
        <Link href="/catalog" className="btn btn-primary mt-8">В каталог</Link>
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Укажите имя");
    if (phone.replace(/\D/g, "").length < 11) return setError("Укажите корректный номер телефона");
    if (delivery !== "pickup" && address.trim().length < 5) return setError("Укажите адрес доставки");

    setSending(true);
    try {
      const { redirectUrl } = await submitOrder({
        customer: { name: name.trim(), phone: phone.trim() },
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
          palomaId: l.product.palomaId,
        })),
      });
      window.open(redirectUrl, "_blank");
      clear();
      setSent(redirectUrl);
    } catch {
      setError("Не удалось отправить заказ. Попробуйте ещё раз.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="font-serif text-5xl font-semibold">Оформление заказа</h1>
      <form onSubmit={onSubmit} onInput={() => error && setError("")} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Section title="Контактные данные">
            <div className="grid gap-3 md:grid-cols-2">
              <input className="input" placeholder="Имя" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              <input className="input" placeholder="Телефон" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </Section>

          <Section title="Способ получения">
            <div className="grid gap-3 md:grid-cols-3">
              {(Object.keys(deliveryLabels) as DeliveryMethod[]).map((d) => (
                <Option key={d} active={delivery === d} onClick={() => setDelivery(d)}>{deliveryLabels[d]}</Option>
              ))}
            </div>
            {delivery === "pickup" ? (
              <p className="mt-3 text-sm text-muted">Бутик: ТЦ «Адем 3», сектор F2, бутик 777. Вт–Вс 08:00–19:00.</p>
            ) : (
              <input
                className="input mt-3"
                autoComplete="street-address"
                placeholder={delivery === "almaty" ? "Адрес: улица, дом, квартира" : "Город, адрес / отделение"}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            )}
          </Section>

          <Section title="Оплата">
            <div className="grid gap-3 md:grid-cols-2">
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
            <textarea className="input min-h-24" placeholder="Пожелания к заказу" value={comment} onChange={(e) => setComment(e.target.value)} />
          </Section>
        </div>

        <aside className="h-fit space-y-4 rounded-3xl bg-white p-6 lg:sticky lg:top-32">
          <h2 className="font-serif text-2xl font-semibold">Ваш заказ</h2>
          <ul className="space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.productId + (l.shade ?? "")} className="flex justify-between gap-3">
                <span className="text-muted">{l.product.brand} {l.product.name}{l.shade ? ` (${l.shade})` : ""} × {l.qty}</span>
                <span className="shrink-0">{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-powder pt-3 text-sm text-muted">Цены: {isWholesale ? "оптовые" : "розничные"} · доставка рассчитывается менеджером</div>
          <div className="flex items-end justify-between">
            <span className="font-semibold">Итого</span>
            <span className="text-2xl font-bold">{formatPrice(total)}</span>
          </div>
          {error && <p className="rounded-xl bg-berry/10 p-3 text-sm text-berry">{error}</p>}
          <button type="submit" className="btn btn-primary w-full" disabled={sending}>
            {sending ? "Отправляем…" : "Подтвердить заказ"}
          </button>
          <p className="text-center text-xs text-muted">Заказ будет отправлен менеджеру в WhatsApp</p>
        </aside>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-6">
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
      className={`flex items-center rounded-2xl border-2 p-4 text-left text-sm font-medium transition ${active ? "border-berry bg-berry/5" : "border-powder hover:border-rose"}`}
    >
      {children}
    </button>
  );
}

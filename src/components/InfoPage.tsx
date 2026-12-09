export function InfoPage({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="font-serif text-5xl font-semibold">{title}</h1>
      {subtitle && <p className="mt-3 text-lg text-muted">{subtitle}</p>}
      <div className="mt-10 space-y-6">{children}</div>
    </div>
  );
}

export function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-7">
      <h2 className="mb-3 font-serif text-2xl font-semibold">{title}</h2>
      <div className="space-y-2 leading-relaxed text-muted">{children}</div>
    </section>
  );
}

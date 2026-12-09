import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="font-serif text-8xl font-semibold text-berry">404</div>
      <h1 className="mt-4 font-serif text-3xl font-semibold">Страница не найдена</h1>
      <Link href="/catalog" className="btn btn-primary mt-8">В каталог</Link>
    </div>
  );
}

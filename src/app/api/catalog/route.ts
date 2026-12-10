import { NextResponse } from "next/server";
import { getPalomaCatalog } from "@/lib/paloma";

export async function GET() {
  try {
    const snapshot = await getPalomaCatalog();
    return NextResponse.json(snapshot, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
      },
    });
  } catch (err) {
    console.error("[api/catalog] Failed to load Paloma365 catalog:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Не удалось загрузить каталог из Paloma365. Попробуйте обновить страницу." },
      { status: 503 },
    );
  }
}

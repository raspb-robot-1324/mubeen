import { NextResponse } from "next/server";
import { getNewsFeed } from "@/lib/news";
import { warmTashkeel } from "@/lib/tashkeel";

export async function GET() {
  try {
    // Warm the free neural diacritizer in the background (first download ~22MB).
    void warmTashkeel();
    const feed = await getNewsFeed();
    return NextResponse.json(feed, {
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "تعذّر جلب الأخبار" },
      { status: 500 },
    );
  }
}

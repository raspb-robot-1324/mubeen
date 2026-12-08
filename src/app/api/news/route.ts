import { NextResponse } from "next/server";
import { getNewsFeed } from "@/lib/news";

export async function GET() {
  try {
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

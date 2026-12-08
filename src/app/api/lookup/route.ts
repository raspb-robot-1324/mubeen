import { NextRequest, NextResponse } from "next/server";
import { refuseCrossSiteWrite } from "@/lib/csrf";
import { lookupSelection } from "@/lib/lookup";

export async function POST(request: NextRequest) {
  const blocked = refuseCrossSiteWrite(request);
  if (blocked) return blocked;

  try {
    const body = (await request.json()) as {
      text?: string;
      showHarakat?: boolean;
    };
    const text = typeof body.text === "string" ? body.text : "";
    if (!text.trim()) {
      return NextResponse.json({ error: "النص فارغ" }, { status: 400 });
    }
    if (text.length > 800) {
      return NextResponse.json(
        { error: "النص طويل جداً — حدّد جملة أقصر" },
        { status: 400 },
      );
    }

    // Warm neural tashkeel only when a lookup needs it (keeps /api/news free of ichkil).
    if (body.showHarakat !== false) {
      const { warmTashkeel } = await import("@/lib/tashkeel");
      void warmTashkeel();
    }

    const result = await lookupSelection(text, {
      showHarakat: body.showHarakat !== false,
    });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "فشل التحليل" }, { status: 500 });
  }
}

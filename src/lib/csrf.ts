import { NextRequest, NextResponse } from "next/server";

/** Block cross-site state-changing requests; allow missing header (same-origin navigations / older clients). */
export function refuseCrossSiteWrite(request: NextRequest): NextResponse | null {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

import { NextResponse, type NextRequest } from "next/server";
import { searchTargets } from "@/lib/community/rules";

/** Type-ahead for "which animation did you improve?": our animations and published community ones. */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 60);
  return NextResponse.json({ targets: await searchTargets(q) }, { headers: { "Cache-Control": "no-store" } });
}

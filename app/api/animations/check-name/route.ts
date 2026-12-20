import { NextResponse, type NextRequest } from "next/server";
import { checkName } from "@/lib/community/rules";

export async function GET(request: NextRequest) {
  const name = (request.nextUrl.searchParams.get("name") ?? "").trim().slice(0, 60);
  return NextResponse.json(await checkName(name), { headers: { "Cache-Control": "no-store" } });
}

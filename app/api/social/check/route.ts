import { NextResponse } from "next/server";
import { clientIp } from "@/lib/community/http";
import { checkSocial } from "@/lib/community/socials-server";
import type { Platform } from "@/lib/community/socials";

/**
 * Live check for the GitHub / X boxes in the sign-up form: GET /api/social/check?platform=github&value=...
 * It is open to anyone (people haven't logged in yet), so each visitor gets 30 checks a minute.
 * This counter lives in memory, which is enough to stop a script from using up your GitHub allowance.
 */
const hits = new Map<string, { count: number; resetAt: number }>();

function allowed(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + 60_000 });
    if (hits.size > 5000) for (const [key, value] of hits) if (value.resetAt < now) hits.delete(key);
    return true;
  }
  entry.count += 1;
  return entry.count <= 30;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const platform = searchParams.get("platform");
  if (platform !== "github" && platform !== "twitter") return NextResponse.json({ ok: false, error: "Unknown site." }, { status: 400 });
  if (!allowed(clientIp(request) ?? "unknown")) return NextResponse.json({ ok: false, error: "Slow down a little and try again." }, { status: 429 });

  const result = await checkSocial(platform as Platform, (searchParams.get("value") ?? "").slice(0, 200));
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}

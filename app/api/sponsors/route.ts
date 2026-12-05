import { NextResponse } from "next/server";
import { fetchGithubSponsors } from "@/lib/github-sponsors";

export async function GET() {
  try {
    const sponsors = await fetchGithubSponsors();
    return NextResponse.json(
      { sponsors },
      // Browsers and the CDN keep the list for an hour, then refresh it quietly.
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch (error) {
    console.error("[sponsors]", error);
    // The page falls back to its empty state instead of breaking.
    return NextResponse.json({ sponsors: [] }, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}

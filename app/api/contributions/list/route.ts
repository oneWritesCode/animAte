import { NextResponse } from "next/server";
import { listContributions } from "@/lib/community/queries";

/** Public list used by the library's search ("From the community"). No code in here, only names and links. */
export async function GET() {
  const items = await listContributions();
  return NextResponse.json(
    {
      items: items
        .filter((item) => !item.improves) // improvements live on the original's history, new animations are searchable
        .map(({ slug, name, category, description, tags }) => ({ slug, name, category, description, tags })),
    },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}

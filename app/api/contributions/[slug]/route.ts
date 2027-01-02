import { NextResponse } from "next/server";
import { asFiles, getPublishedAnimation } from "@/lib/community/queries";
import { fail } from "@/lib/community/http";

/**
 * The code of every version of one contribution, for the card previews in /contribution.
 * Cards fetch this the first time someone hovers them, so the list page stays light.
 * includeAll matches /contribution/[slug], which shows the same versions.
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/contributions/[slug]">,
) {
  const { slug } = await ctx.params;
  const animation = await getPublishedAnimation(slug, { includeAll: true });
  if (!animation) return fail("Not found", 404);
  return NextResponse.json(
    {
      versions: animation.versions.map((version) => ({
        number: version.number,
        files: asFiles(version.files),
      })),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    },
  );
}

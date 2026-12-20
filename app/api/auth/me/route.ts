import { NextResponse } from "next/server";
import { getContributor, isAdminEmail } from "@/lib/community/auth";

/** Who is logged in? The page asks this to decide whether to show the login popup. */
export async function GET() {
  const contributor = await getContributor();
  return NextResponse.json(
    {
      contributor: contributor && {
        email: contributor.email,
        name: contributor.name,
        twitter: contributor.twitter,
        github: contributor.github,
        isAdmin: isAdminEmail(contributor.email),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

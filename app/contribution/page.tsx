import { Suspense } from "react";
import type { Metadata } from "next";
import AddYoursButton from "@/components/community/AddYoursButton";
import ContributionBrowser from "@/components/community/ContributionBrowser";
import ReviewQueue from "@/components/community/ReviewQueue";
import { getContributor, isAdminEmail } from "@/lib/community/auth";
import { listContributions } from "@/lib/community/queries";

export const metadata: Metadata = {
  title: "Contributions · animAte",
  description: "Animations and improvements posted by the animAte community, each with its creator and full history.",
};

export default function ContributionPage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 text-[#2D1810]">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Contributions</h1>
          <p className="mt-1 max-w-xl text-zinc-600">New animations and improvements from the community. Every one is reviewed, and every version keeps its author&rsquo;s name.</p>
        </div>
        <AddYoursButton />
      </header>

      <Suspense fallback={<p className="mt-10 text-zinc-500">Loading…</p>}>
        <Content />
      </Suspense>
    </main>
  );
}

async function Content() {
  const [person, contributions] = await Promise.all([getContributor(), listContributions({ includeAll: true })]);
  const items = contributions.map((item) => ({
    ...item,
    updated: item.updatedAt.toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" }),
    updatedAt: undefined,
  }));

  return (
    <>
      {/* Only you (an email in ADMIN_EMAILS) see the review queue here. */}
      {person && isAdminEmail(person.email) ? (
        <section className="mt-10 rounded-3xl border border-zinc-200 bg-[#FBF7F4] p-5">
          <h2 className="mb-4 text-sm font-semibold">Waiting for your review</h2>
          <ReviewQueue />
        </section>
      ) : null}
      <ContributionBrowser items={items} />
    </>
  );
}

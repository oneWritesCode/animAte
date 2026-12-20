import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReviewQueue from "@/components/community/ReviewQueue";
import { getContributor, isAdminEmail } from "@/lib/community/auth";

export const metadata: Metadata = { title: "Review submissions", robots: { index: false, follow: false } };

export default function SubmissionsPage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 text-[#2D1810]">
      <h1 className="text-3xl font-semibold tracking-tight">Waiting for review</h1>
      <div className="mt-6">
        <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
          <Queue />
        </Suspense>
      </div>
    </main>
  );
}

async function Queue() {
  // Only the emails in ADMIN_EMAILS get in. Everyone else sees a plain 404.
  const person = await getContributor();
  if (!person || !isAdminEmail(person.email)) notFound();
  return <ReviewQueue />;
}

import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import CodeViewer from "@/components/community/CodeViewer";
import Credit from "@/components/community/Credit";
import ImproveButton from "@/components/community/ImproveButton";
import { asFiles, builtInInfo, getPublishedAnimation } from "@/lib/community/queries";

export const metadata: Metadata = { title: "Contribution · animAte" };

export default function ContributionPage({ params }: PageProps<"/contribution/[slug]">) {
  return (
    <Suspense fallback={<main className="mx-auto max-w-5xl px-4 py-12 text-zinc-500">Loading…</main>}>
      <Animation params={params} />
    </Suspense>
  );
}

async function Animation({ params }: { params: PageProps<"/contribution/[slug]">["params"] }) {
  const { slug } = await params;
  const animation = await getPublishedAnimation(slug, { includeAll: true });
  if (!animation) notFound();

  const original = builtInInfo(animation.builtInId);
  const [latest] = animation.versions; // newest approved version
  const date = (value: Date) => value.toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" });

  // Everyone who has an approved version, with how many they made.
  const contributors = new Map<string, { author: (typeof latest)["author"]; count: number }>();
  for (const version of animation.versions) {
    const entry = contributors.get(version.author.id);
    contributors.set(version.author.id, { author: version.author, count: (entry?.count ?? 0) + 1 });
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 text-[#2D1810]">
      <Link href="/contribution" className="text-sm text-zinc-500 hover:text-zinc-900">← Contributions</Link>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-zinc-500">{original ? "Improvement" : "New animation"} · {animation.category}</p>
          <h1 className="mt-0.5 text-3xl font-semibold tracking-tight">{animation.name}</h1>
          <p className="mt-2 max-w-2xl text-zinc-600">{animation.description}</p>
          {original ? (
            <p className="mt-3 text-sm text-zinc-500">
              Builds on our original, <Link href={original.href} className="underline">{original.name}</Link>.
            </p>
          ) : (
            <p className="mt-3 text-sm text-zinc-500">
              Created by <Credit name={animation.createdBy.name} github={animation.createdBy.github} twitter={animation.createdBy.twitter} />
            </p>
          )}
        </div>
        <ImproveButton target={original ? { type: "builtin", id: animation.builtInId! } : { type: "community", id: animation.slug }} name={animation.name} />
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <CodeViewer files={asFiles(latest.files)} dependencies={latest.dependencies} />

        <aside className="space-y-8">
          <section>
            <h2 className="text-sm font-semibold">Contributors</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {[...contributors.values()].map(({ author, count }) => (
                <li key={author.id} className="flex items-center justify-between gap-2">
                  <Credit name={author.name} github={author.github} twitter={author.twitter} />
                  <span className="text-xs text-zinc-400">{count} {count === 1 ? "version" : "versions"}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-sm font-semibold">History</h2>
            <ol className="mt-3 space-y-4 border-l border-zinc-200 pl-4">
              {animation.versions.map((version, index) => (
                <li key={version.id} className="relative text-sm">
                  <span className={`absolute -left-[21px] top-1.5 size-2.5 rounded-full ${index === 0 ? "bg-black" : "bg-zinc-300"}`} />
                  <p className="font-medium">
                    v{version.number}
                    {index === 0 ? <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-normal text-zinc-500">latest</span> : null}
                  </p>
                  <p className="text-zinc-600">{version.message}</p>
                  <p className="mt-0.5 text-xs text-zinc-400">{version.author.name ?? "Anonymous"} · {date(version.createdAt)}</p>
                </li>
              ))}
              {original ? (
                <li className="relative text-sm">
                  <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-zinc-300" />
                  <p className="font-medium">Original</p>
                  <p className="text-zinc-600">The version in the animAte library.</p>
                  <Link href={original.href} className="mt-0.5 inline-block text-xs text-zinc-500 underline">Open the original</Link>
                </li>
              ) : null}
            </ol>
          </section>
        </aside>
      </div>
    </main>
  );
}

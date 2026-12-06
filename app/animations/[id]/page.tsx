import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { JsonLd } from "@/components/JsonLd";
import { ComponentPreview } from "@/components/ComponentPreview";
import { AnimationPreview } from "@/components/Preview";
import { allAnimations } from "@/lib/animations";
import {
  AUTHOR_NAME,
  CATEGORY_LABEL,
  GITHUB_URL,
  SITE_NAME,
  SITE_URL,
  animationPath,
  describeAnimation,
  frameworkOf,
} from "@/lib/site";
import type { AnimationCode, AnimationItem } from "@/lib/types";

type Params = Promise<{ id: string }>;

export function generateStaticParams() {
  return allAnimations.map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const item = allAnimations.find((candidate) => candidate.id === id);
  if (!item) return {};

  const title = `${item.name}: free ${CATEGORY_LABEL[item.category].toLowerCase()} animation (${frameworkOf(item)})`;
  const description = describeAnimation(item);
  return {
    title,
    description,
    keywords: [item.name, ...item.tags, `${frameworkOf(item)} animation`, "copy paste animation"],
    alternates: { canonical: animationPath(item) },
    openGraph: { title, description, url: animationPath(item), type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

async function loadCode(item: AnimationItem): Promise<AnimationCode> {
  if (item.source === "css") {
    return {
      dependencies: [],
      files: [
        { name: "styles.css", language: "css", code: item.css },
        { name: "index.html", language: "html", code: item.html },
      ],
    };
  }
  // Written by scripts/build-registry.ts
  const json = await readFile(path.join(process.cwd(), "public/r", `${item.id}.json`), "utf8");
  return JSON.parse(json) as AnimationCode;
}

export default function AnimationPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<main className="mx-auto min-h-screen max-w-5xl px-4 py-16" />}>
      <AnimationDetails params={params} />
    </Suspense>
  );
}

async function AnimationDetails({ params }: { params: Params }) {
  const { id } = await params;
  const item = allAnimations.find((candidate) => candidate.id === id);
  if (!item) notFound();

  const code = await loadCode(item);
  const url = `${SITE_URL}${animationPath(item)}`;
  const related = allAnimations.filter((other) => other.category === item.category && other.id !== item.id).slice(0, 8);
  const installCommand = code.dependencies.length ? `npm install ${code.dependencies.join(" ")}` : null;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-20 pt-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "SoftwareSourceCode",
              name: item.name,
              description: describeAnimation(item),
              url,
              codeRepository: GITHUB_URL,
              programmingLanguage: item.source === "css" ? "CSS" : "TypeScript",
              runtimePlatform: "Web browser",
              keywords: item.tags.join(", "),
              dateCreated: new Date(item.date).toISOString(),
              author: { "@type": "Person", name: AUTHOR_NAME },
              isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
                { "@type": "ListItem", position: 2, name: "Library", item: `${SITE_URL}/library` },
                { "@type": "ListItem", position: 3, name: item.name, item: url },
              ],
            },
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
        <Link href="/" className="hover:text-zinc-900">{SITE_NAME}</Link> /{" "}
        <Link href="/library" className="hover:text-zinc-900">Library</Link> / <span className="text-zinc-900">{item.name}</span>
      </nav>

      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">{item.name}</h1>
      <p className="mt-3 max-w-2xl text-base text-zinc-600">{describeAnimation(item)}</p>

      <ul className="mt-4 flex flex-wrap gap-2 text-xs">
        <li className="rounded-full bg-zinc-100 px-3 py-1">{CATEGORY_LABEL[item.category]}</li>
        <li className="rounded-full bg-zinc-100 px-3 py-1">{frameworkOf(item)}</li>
        {item.tags.slice(0, 6).map((tag) => (
          <li key={tag} className="rounded-full bg-zinc-100 px-3 py-1">{tag}</li>
        ))}
      </ul>

      {/* Live preview. CSS animations bring their own styles. */}
      {item.source === "css" ? <style>{item.css}</style> : null}
      <section aria-label="Live preview" className="relative mt-8 h-80 overflow-hidden rounded-[28px] border border-zinc-100 bg-white shadow-sm">
        <div className="absolute inset-0 flex items-center justify-center">
          {item.source === "css" ? <AnimationPreview item={item} replayKey={0} /> : <ComponentPreview item={item} replayKey={0} />}
        </div>
      </section>

      <div className="mt-4 flex flex-wrap gap-3">
        <Link href="/library" className="rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium shadow-sm hover:border-zinc-300">
          Browse all animations
        </Link>
        {item.source === "component" ? (
          <Link href={`/playground/${item.id}`} className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white shadow-sm">
            Edit in the playground
          </Link>
        ) : null}
      </div>

      <h2 className="mt-12 text-2xl font-semibold">How to use {item.name}</h2>
      <p className="mt-2 text-zinc-600">
        {installCommand ? (
          <>Install the dependency, then copy the code below into your project: <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-sm">{installCommand}</code></>
        ) : (
          <>This animation is plain CSS. Copy the CSS and HTML below into your project; no install needed.</>
        )}
      </p>

      {code.files.map((file) => (
        <section key={file.name} className="mt-6">
          <h3 className="text-sm font-semibold text-zinc-700">{file.name}</h3>
          <pre className="mt-2 max-h-[32rem] overflow-auto rounded-2xl bg-[#13151c] p-4 text-[12px] leading-5 text-zinc-200">
            <code>{file.code}</code>
          </pre>
        </section>
      ))}

      {related.length > 0 ? (
        <>
          <h2 className="mt-14 text-2xl font-semibold">More {CATEGORY_LABEL[item.category].toLowerCase()} animations</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {related.map((other) => (
              <li key={other.id}>
                <Link href={animationPath(other)} className="block rounded-2xl border border-zinc-100 bg-white px-4 py-3 text-sm font-medium shadow-sm hover:border-zinc-300">
                  {other.name} <span className="font-normal text-zinc-500">· {frameworkOf(other)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </main>
  );
}

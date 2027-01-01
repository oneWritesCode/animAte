"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Item = { slug: string; name: string; category: string; description: string; tags: string[] };

// One request per page visit, shared by every render.
let cache: Promise<Item[]> | null = null;
const load = () => (cache ??= fetch("/api/contributions/list").then((response) => (response.ok ? response.json() : { items: [] })).then((data) => data.items as Item[]).catch(() => []));

/**
 * "From the community": animations people posted that match the library search.
 * Drop it into Library.tsx next to the results: <CommunityMatches query={query} />
 */
export default function CommunityMatches({ query }: { query: string }) {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    let alive = true;
    void load().then((list) => alive && setItems(list));
    return () => {
      alive = false;
    };
  }, []);

  const q = query.trim().toLowerCase();
  if (q.length < 2) return null;
  const matches = items.filter((item) => [item.name, item.category, ...item.tags].some((text) => text.toLowerCase().includes(q))).slice(0, 6);
  if (!matches.length) return null;

  return (
    <section aria-label="From the community" className="mb-6 rounded-2xl border border-zinc-200 bg-white p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold">From the community</h2>
        <Link href="/contribution" className="text-xs text-zinc-500 underline">All contributions</Link>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((item) => (
          <li key={item.slug}>
            <Link href={`/contribution/${item.slug}`} className="block rounded-xl border border-zinc-100 p-3 transition hover:border-zinc-300">
              <p className="text-sm font-medium">{item.name}</p>
              <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">{item.category} · {item.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export type BrowseItem = {
  slug: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  improves: { name: string; href: string } | null;
  versions: number;
  contributors: string[];
  updated: string; // already formatted, so the server decides the date format
};

const TABS = [
  ["all", "All"],
  ["new", "New animations"],
  ["improved", "Improvements"],
] as const;

/** Search and filter the published contributions. The list is small, so it all happens in the browser. */
export default function ContributionBrowser({ items }: { items: BrowseItem[] }) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("all");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (tab === "new" && item.improves) return false;
      if (tab === "improved" && !item.improves) return false;
      if (!q) return true;
      return [item.name, item.category, item.description, item.improves?.name ?? "", ...item.tags, ...item.contributors].some((text) => text.toLowerCase().includes(q));
    });
  }, [items, query, tab]);

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="flex gap-1 rounded-xl border border-zinc-200 bg-white p-1">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-lg px-3 py-1.5 text-sm transition ${tab === id ? "bg-black text-white" : "text-zinc-600 hover:text-zinc-900"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, tag or person"
          aria-label="Search contributions"
          className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-zinc-900 sm:w-72"
        />
      </div>

      {shown.length === 0 ? (
        <p className="mt-10 text-center text-sm text-zinc-500">{items.length ? "Nothing matches that search." : "No contributions yet. Yours could be the first."}</p>
      ) : (
        <ul className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
          {shown.map((item) => (
            <li key={item.slug}>
              <Link href={`/contribution/${item.slug}`} className="group grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:gap-x-8">
                <div className="min-w-0">
                  <p className="text-xs text-zinc-500">
                    {item.improves ? <>Improvement to <span className="font-medium text-zinc-700">{item.improves.name}</span></> : "New animation"} · {item.category}
                  </p>
                  <h2 className="mt-0.5 text-lg font-semibold tracking-tight group-hover:underline">{item.improves ? item.improves.name : item.name}</h2>
                  <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-zinc-600">{item.description}</p>
                </div>
                <p className="text-xs text-zinc-500 sm:text-right">
                  {item.contributors.slice(0, 3).join(", ")}
                  {item.contributors.length > 3 ? ` +${item.contributors.length - 3}` : ""}
                  <br />
                  {item.versions} {item.versions === 1 ? "version" : "versions"} · {item.updated}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { LayoutGrid } from "lucide-react";
import { SegmentedToggle } from "@/components/ui/SegmentedToggle";
import type { ContributorSummary } from "@/lib/community/queries";
import { ContributionCard, type BrowseItem } from "./ContributionCard";
import { ContributorStack } from "./ContributorStack";
import { MasonryGrid } from "./MasonryGrid";
import { SubmitSlot } from "./SubmitSlot";

export type { BrowseItem } from "./ContributionCard";

type Tab = "all" | "new" | "improved";
const SUBMIT_KEY = "__submit";

/** Contributors, filters, search and the card grid. The list is small, so filtering happens in the browser. */
export default function ContributionBrowser({
  items,
  people,
}: {
  items: BrowseItem[];
  people: ContributorSummary[];
}) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("all");

  const improvedCount = items.filter((item) => item.improves).length;
  const options = [
    {
      id: "all" as const,
      label: "All",
      icon: <LayoutGrid aria-hidden="true" />,
      count: items.length,
    },
    {
      id: "new" as const,
      label: "New animations",
      count: items.length - improvedCount,
    },
    { id: "improved" as const, label: "Improvements", count: improvedCount },
  ];

  const gridItems = useMemo(
    () => [
      ...items.map((item) => ({
        key: item.slug,
        node: <ContributionCard item={item} />,
      })),
      { key: SUBMIT_KEY, node: <SubmitSlot /> },
    ],
    [items],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = items.filter((item) => {
      if (tab === "new" && item.improves) return false;
      if (tab === "improved" && !item.improves) return false;
      if (!q) return true;
      return [
        item.name,
        item.category,
        item.description,
        item.improves?.name ?? "",
        ...item.tags,
        ...item.contributors,
      ].some((text) => text.toLowerCase().includes(q));
    });
    // The "add yours" slot stays at the end unless someone is searching.
    return [...matches.map((item) => item.slug), ...(q ? [] : [SUBMIT_KEY])];
  }, [items, query, tab]);

  const nothing = !shown.some((key) => key !== SUBMIT_KEY);

  return (
    <>
      <ContributorStack
        people={people}
        onShowWork={(name) => {
          setTab("all");
          setQuery(name);
        }}
      />

      <div className="mb-[22px] flex flex-wrap justify-between gap-3">
        <SegmentedToggle
          options={options}
          value={tab}
          onChange={setTab}
          label="Filter contributions"
        />
        <input
          type="search"
          className="h-[46px] w-[300px] max-w-full appearance-none rounded-2xl border border-line bg-white px-[18px] text-base text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, tag or person"
          aria-label="Search contributions"
        />
      </div>

      {nothing ? (
        <p className="mb-6 text-center text-sm">
          {items.length
            ? "Nothing matches that."
            : "No contributions yet. Yours could be the first."}
        </p>
      ) : null}
      <MasonryGrid items={gridItems} shown={shown} />
    </>
  );
}

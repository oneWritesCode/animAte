"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { categories } from "@/lib/animations/css/animations";
import { allAnimations } from "@/lib/animations";
import type { AnimationCategory, AnimationItem } from "@/lib/types";
import { getTileRatio } from "@/lib/cardSize";
import { AnimationCard } from "./AnimationCard";
import { CodePanel } from "./CodePanel";
import { GitHubIcon, SearchIcon } from "./icons";

const STORAGE_KEY = "ilove-animations-favourites";
const PAGE_SIZE = 40; // cards rendered per batch
const LOAD_MORE_MARGIN = "800px"; // start loading the next batch this early
const SPONSOR_URL = "https://github.com/sponsors/onewritescode";
const MIN_TILE_PX = 220; // snippets are at least 260 px wide, so a column never gets narrower
const GAP_PX = 20;
const MAX_COLUMNS = 7;
/** The name row under a tile, as a share of the tile width (for balancing the columns). */
const CAPTION_RATIO = 0.2;
const GITHUB_URL = "https://github.com/onewritescode/animate";
type SortMode = "featured" | "newest" | "az";
const SORT_LABEL: Record<SortMode, string> = { featured: "Featured", newest: "Newest", az: "A to Z" };

/** React/GSAP/framer-motion snippets first, plain CSS after them. */
const featuredOrder: AnimationItem[] = [
  ...allAnimations.filter((item) => item.source === "component"),
  ...allAnimations.filter((item) => item.source === "css"),
];

export function Library() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<(typeof categories)[number]["id"]>("all");
  const [sort, setSort] = useState<SortMode>("featured");
  const [favourites, setFavourites] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [replayAllKey, setReplayAllKey] = useState(0);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage has to happen after mount
      if (raw) setFavourites(JSON.parse(raw) as string[]);
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favourites));
    } catch {
      /* ignore */
    }
  }, [favourites, hydrated]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // Only CSS items contribute to the global stylesheet; component items bring their own styles.
  const cssBundle = useMemo(
    () => allAnimations.flatMap((item) => (item.source === "css" ? [item.css] : [])).join("\n\n"),
    [],
  );

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = featuredOrder.filter((item) => {
      const matchesTab =
        tab === "all"
          ? true
          : tab === "favourites"
            ? favourites.includes(item.id)
            : item.category === (tab as AnimationCategory);
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.includes(q) ||
        item.id.includes(q) ||
        (item.tags ?? []).some((tag) => tag.toLowerCase().includes(q));
      return matchesTab && matchesQuery;
    });

    if (sort === "az") return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "newest") {
      const dateOf = (item: AnimationItem) => (item as { date?: number }).date ?? 0;
      return [...filtered].sort((a, b) => dateOf(b) - dateOf(a));
    }
    return filtered;
  }, [query, tab, sort, favourites]);

  /* ----------------------------- batched rendering ---------------------------- */
  // The batch size is stored together with the filters it belongs to, so changing a
  // filter starts over at PAGE_SIZE without needing an effect to reset it.
  const filterKey = `${tab}|${query}|${sort}`;
  const [batch, setBatch] = useState({ key: filterKey, count: PAGE_SIZE });
  const visibleCount = batch.key === filterKey ? batch.count : PAGE_SIZE;
  const hasMore = visibleCount < items.length;

  const showMore = useCallback(() => {
    setBatch((current) => ({
      key: filterKey,
      count: (current.key === filterKey ? current.count : PAGE_SIZE) + PAGE_SIZE,
    }));
  }, [filterKey]);

  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && showMore(),
      { rootMargin: LOAD_MORE_MARGIN },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, showMore, visibleCount]);

  const visibleItems = items.slice(0, visibleCount);

  // How many columns fit. The code panel floats above the grid, so opening it never changes this
  // and the cards stay exactly where they are.
  const [columnCount, setColumnCount] = useState(2);
  const rowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const measure = () => {
      const available = row.clientWidth;
      const fit = Math.floor((available + GAP_PX) / (MIN_TILE_PX + GAP_PX));
      setColumnCount(Math.min(MAX_COLUMNS, Math.max(1, fit)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  // Each tile goes into the currently shortest column, so columns stay level and
  // tiles already placed never move when the next batch loads.
  const columns = useMemo(() => {
    const lists: AnimationItem[][] = Array.from({ length: columnCount }, () => []);
    const heights = new Array<number>(columnCount).fill(0);
    for (const item of visibleItems) {
      const shortest = heights.indexOf(Math.min(...heights));
      lists[shortest].push(item);
      heights[shortest] += getTileRatio(item) + CAPTION_RATIO;
    }
    return lists;
  }, [visibleItems, columnCount]);
  const activeItem = useMemo(
    () => (activeId ? (allAnimations.find((item) => item.id === activeId) ?? null) : null),
    [activeId],
  );

  // Keep showing the last animation while the panel fades out.
  const [lastItem, setLastItem] = useState<AnimationItem | null>(null);
  if (activeItem && activeItem !== lastItem) setLastItem(activeItem);
  const panelItem = activeItem ?? lastItem;
  const panelOpen = activeItem !== null;

  const closePanel = useCallback(() => setActiveId(null), []);
  const openItem = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const showToast = useCallback((message = "Copied to clipboard") => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1600);
  }, []);

  function toggleFavourite(id: string) {
    setFavourites((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
  }

  return (
    <section id="library" className="w-full bg-background relative mx-auto px-4 pb-16 pt-6 sm:px-12">
      <style>{`${cssBundle}
.anim-preview-loop [class^="anim-"],
.anim-preview-loop[class^="anim-"] {
  animation-iteration-count: infinite;
}`}</style>

      {/* Back */}
      <button
        type="button"
        onClick={() => window.history.back()}
        className="inline-flex items-center gap-2 text-sm font-medium transition hover:-translate-x-0.5"
        aria-label="Go back"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
        Back
      </button>

      {/* Title row */}
      <header className="relative flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="relative inline-block text-3xl font-semibold tracking-tight sm:text-4xl">
            Animation <span className="text-[var(--color-pink)]">Library</span>
          </h1>
          <p className="text-xs text-zinc-500 sm:text-sm">Discover, preview and copy beautiful animations.</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={SPONSOR_URL}
           target="_blank"
            rel="noopener noreferrer"
            aria-label="sponsor on GitHub"
            className="inline-flex items-center gap-1.25 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium shadow-sm transition hover:border-zinc-300"
          >
            {/* <HeartFilled />  */}
            Sponsor
          </Link>
          <Link
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contribute on GitHub"
            className="inline-flex items-center gap-1.25 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium shadow-sm transition hover:border-zinc-300"
          >
           <GitHubIcon className="w-4 h-4 mb-0.25"/>
            Contribute
          </Link>
        </div>
      </header>

      {/* Search + restart */}
      <div className="relative mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="w-full py-2 flex items-center justify-center rounded-[0.75rem] border border-zinc-100 bg-white pr-4 shadow-sm outline-none transition">
          <span className="pointer-events-none px-4 text-zinc-400">
            <SearchIcon />
          </span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search animations..."
            aria-label="Search animations"
            className="w-full text-sm outline-none"
          />
        </label>
      </div>

      {/* Filters + sort */}
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="-mx-4 max-w-[100vw] overflow-x-auto px-2 sm:mx-0 sm:max-w-none sm:px-0 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div role="tablist" className="flex min-w-max gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={tab === category.id}
                onClick={() => setTab(category.id)}
                className={`rounded-xl border px-3 py-1 text-sm font-medium whitespace-nowrap transition ${
                  tab === category.id
                    ? "border-transparent bg-black text-white shadow-md shadow-[var(--color-primary)]/25"
                    : "border-zinc-100 bg-white text-zinc-700 shadow-sm hover:border-zinc-300"
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-zinc-500 rounded-xl border border-zinc-100 bg-white px-3 py-1.5 shadow-sm outline-none">
          Sort by
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortMode)}
            className="text-sm font-medium text-zinc-800 outline-none"
          >
            {(Object.keys(SORT_LABEL) as SortMode[]).map((mode) => (
              <option key={mode} value={mode}>
                {SORT_LABEL[mode]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="relative mb-4  text-sm text-zinc-500">
        {items.length} animation{items.length === 1 ? "" : "s"}
      </p>

      {/* Grid. The code panel below is not part of the layout, it floats on top. */}
      <div ref={rowRef} className="relative flex items-start">
        <div className="min-w-0 flex-1">
          {items.length === 0 ? (
            <EmptyResults query={query} />
          ) : (
            <>
              {/* Pinterest-style masonry: independent columns, each tile keeps its own height. */}
              <div className="flex items-start" style={{ gap: GAP_PX }}>
                {columns.map((column, index) => (
                  <div key={index} className="flex min-w-0 flex-1 flex-col" style={{ gap: GAP_PX }}>
                    {column.map((item) => (
                      <AnimationCard
                        key={item.id}
                        item={item}
                        isSelected={item.id === activeId}
                        isFavourite={favourites.includes(item.id)}
                        replayAllKey={replayAllKey}
                        onSelect={() => openItem(item.id)}
                        onToggleFavourite={() => toggleFavourite(item.id)}
                      />
                    ))}
                  </div>
                ))}
              </div>

              {hasMore ? (
                <div ref={sentinelRef} className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={showMore}
                    className="rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium shadow-sm transition hover:border-zinc-300"
                  >
                    Load more ({items.length - visibleCount} left)
                  </button>
                </div>
              ) : null}
            </>
          )}
        </div>

        {/* Floats above the page (a window on lg+, a bottom sheet on small screens), so it never moves the grid */}
        <CodePanel item={panelItem} open={panelOpen} onClose={closePanel} onCopied={showToast} />
      </div>

      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-zinc-950 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      ) : null}
    </section>
  );
}

/** Link to a new GitHub issue with the search term already filled in. */
function getRequestUrl(search: string) {
  const title = `Animation request: ${search}`;
  const body = `I searched for "${search}" in the animAte library and couldn't find it.\n\nWhat I'd like to see (a short description or a link to an example):\n`;
  return `${GITHUB_URL}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

/** Shown when nothing matches. A search with no results turns into an animation request. */
function EmptyResults({ query }: { query: string }) {
  const search = query.trim();
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-zinc-200 px-4 py-16 text-center">
      <p className="text-zinc-600">
        {search ? (
          <>
            No animations found for <span className="font-semibold text-zinc-900">&ldquo;{search}&rdquo;</span> yet.
          </>
        ) : (
          "No animations match that filter yet."
        )}
      </p>
      <p className="max-w-sm text-sm text-zinc-500">Missing something? Tell us which animation you want and we will consider building it.</p>
      <Link
        href={getRequestUrl(search || "new animation")}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:opacity-85"
      >
        <GitHubIcon className="size-4" />
        Request this animation
      </Link>
    </div>
  );
}

function HeartFilled() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 text-[var(--color-primary)]" fill="currentColor" aria-hidden="true">
      <path d="M12 21s-7.5-4.6-9.5-9.3C1.2 8.5 3 5 6.4 5c2 0 3.3 1.1 5.6 3.4C14.3 6.1 15.6 5 17.6 5 21 5 22.8 8.5 21.500 11.7 19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

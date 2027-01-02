"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Code, Play } from "lucide-react";
import PreviewFrame from "@/components/playground/PreviewFrame";
import { CardBadge, CardBody, CardFooter, CardPreview, CardTop, cardActionClass, cardClass } from "@/components/ui/Card";
import type { PlaygroundFile } from "@/lib/playground/protocol";
import { Face, hashOf } from "./Face";

export type BrowseVersion = { number: number; message: string; date: string; author: string; authorId: string };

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
  /** Newest first. */
  history: BrowseVersion[];
};

type VersionFiles = { number: number; files: PlaygroundFile[] };

// Fetched once per contribution, the first time someone hovers its card.
const filesCache = new Map<string, Promise<VersionFiles[]>>();
function loadFiles(slug: string) {
  let request = filesCache.get(slug);
  if (!request) {
    request = fetch(`/api/contributions/${encodeURIComponent(slug)}`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { versions: VersionFiles[] }) => data.versions);
    request.catch(() => filesCache.delete(slug)); // let a later hover try again
    filesCache.set(slug, request);
  }
  return request;
}

// The design's preview heights, picked from the slug so a card keeps its height.
const PREVIEW_HEIGHTS = [140, 150, 160, 170, 180, 190, 210, 230, 240, 260];

/**
 * A community card: badge and category, a white preview that runs only while the card is hovered
 * or focused, a version picker, and a footer whose date turns into a Code link on hover.
 */
export function ContributionCard({ item }: { item: BrowseItem }) {
  const latest = item.history[0];
  const [selected, setSelected] = useState(latest.number);
  const [playing, setPlaying] = useState(false);
  const [versions, setVersions] = useState<VersionFiles[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!playing || versions) return;
    let live = true;
    loadFiles(item.slug).then(
      (data) => live && setVersions(data),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [playing, versions, item.slug]);

  const version = item.history.find((entry) => entry.number === selected) ?? latest;
  const files = versions?.find((entry) => entry.number === selected)?.files;
  const description = selected === latest.number ? item.description : version.message;
  const title = item.improves ? item.improves.name : item.name;

  return (
    <article
      className={cardClass}
      onPointerEnter={() => setPlaying(true)}
      onPointerLeave={() => setPlaying(false)}
      onFocus={() => setPlaying(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPlaying(false);
      }}
    >
      <CardTop badge={<CardBadge kind={item.improves ? "improved" : "new"} />} category={item.category} />

      <CardPreview hint="Hover to play" style={{ height: PREVIEW_HEIGHTS[hashOf(item.slug) % PREVIEW_HEIGHTS.length] }}>
        {playing && files ? (
          <div className="absolute inset-0">
            <PreviewFrame key={selected} files={files} entry="index.tsx" restartKey={0} bare />
          </div>
        ) : (
          <span className="grid size-11 place-items-center rounded-full border border-line" aria-hidden="true">
            {playing && failed ? <small className="text-[10px]">Error</small> : <Play className="size-4" />}
          </span>
        )}
      </CardPreview>

      {item.history.length > 1 ? (
        <div className="flex items-center justify-between px-3.5 pb-0.5 pt-2.5 text-xs">
          <span>Versions</span>
          <div role="group" aria-label={`Versions of ${title}`} className="flex flex-wrap justify-end gap-1">
            {[...item.history].reverse().map((entry) => (
              <button
                key={entry.number}
                type="button"
                aria-pressed={entry.number === selected}
                aria-label={`Version ${entry.number}`}
                onClick={() => setSelected(entry.number)}
                className={`h-[26px] min-w-8 cursor-pointer rounded-lg border px-2 text-xs font-medium transition-[background-color,color,translate] duration-200 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  entry.number === selected ? "border-foreground bg-foreground text-white" : "border-line bg-white text-foreground"
                }`}
              >
                v{entry.number}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <CardBody>
        <h3 className="m-0 text-[17px] font-semibold">{title}</h3>
        <p key={selected} className={`mb-3 mt-[3px] text-sm ${selected === latest.number ? "" : "animate-fade-in"}`}>
          {description}
        </p>
        <CardFooter
          left={
            <>
              <span className="size-[26px] shrink-0 overflow-hidden rounded-full shadow-[0_0_0_2px_#fff,0_0_0_3px_var(--color-line)] contrast-110 grayscale">
                <Face seed={version.authorId} variant="small" />
              </span>
              <span className="truncate">{version.author}</span>
            </>
          }
          meta={`${item.versions} ${item.versions === 1 ? "version" : "versions"} · ${version.date}`}
          actions={
            <Link href={`/contribution/${item.slug}`} className={cardActionClass} aria-label={`Open the code of ${title}`}>
              <Code className="size-4" aria-hidden="true" />
              Code
            </Link>
          }
        />
      </CardBody>
    </article>
  );
}

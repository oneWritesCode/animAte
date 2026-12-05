"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { AnimationItem } from "@/lib/types";
import { ComponentPreview } from "./ComponentPreview";
import { CodeIcon, CopyIcon, PlayIcon, SparkleIcon } from "./icons";
import { AnimationPreview } from "./Preview";

/** A month. Anything newer than this still shows the New badge. */
const NEW_BADGE_MS = 30 * 24 * 60 * 60 * 1000;

function isNewAnimation(date: number, now: number) {
  return now - date <= NEW_BADGE_MS;
}

export function AnimationCard({
  item,
  onOpen,
  onCopied,
}: {
  item: AnimationItem;
  onOpen: () => void;
  onCopied: (message?: string) => void;
}) {
  const [replayKey, setReplayKey] = useState(0);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
  }, []);

  const darkPreview = item.id === "neon-text";
  const showNew = now !== null && isNewAnimation(item.date, now);

  const playgroundHref = `/playground/${item.id}`;

  async function copyCss() {
    if (item.source !== "css") return;
    await navigator.clipboard.writeText(item.css);
    onCopied("CSS copied to clipboard");
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[28px] border border-zinc-100 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div
        className={`relative aspect-[4/3]`}
      >
        {showNew ? (
          <span className="absolute top-3 left-3 z-10 flex items-center gap-0.5 rounded-full border border-zinc-200 bg-white px-2 py-1 text-[10px] font-semibold tracking-wide uppercase">
            <SparkleIcon className="size-3"/>
            New
          </span>
        ) : null}
        <div className="flex h-full items-center justify-center">
          {item.source === "css" ? (
            <AnimationPreview item={item} replayKey={replayKey} />
          ) : (
            <ComponentPreview item={item} replayKey={replayKey} />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
            {item.name}
          </h2>
          <ul className="mt-2 flex flex-wrap gap-1">
            {item.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600"
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-center gap-1 rounded-full border border-zinc-200 bg-white p-1 shadow-sm">
          {item.source === "css" ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  copyCss();
                }}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium hover:bg-zinc-100"
              >
                <CopyIcon /> Copy
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen();
                }}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium hover:bg-zinc-100"
              >
                <CodeIcon /> Code
              </button>
            </>
          ) : (
            <Link
              href={playgroundHref}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium hover:bg-zinc-100"
            >
              <CodeIcon /> Playground
            </Link>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setReplayKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium hover:bg-zinc-100"
          >
            <PlayIcon /> Replay
          </button>
        </div>
      </div>
    </article>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AnimationItem } from "@/lib/types";
import { ComponentPreview } from "./ComponentPreview";
import { CodeIcon, CopyIcon, PlayIcon } from "./icons";
import { AnimationPreview } from "./Preview";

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
  const darkPreview = item.id === "neon-text";

  const playgroundHref = `/playground/${item.id}`;

  async function copyCss() {
    if (item.source !== "css") return;
    await navigator.clipboard.writeText(item.css);
    onCopied("CSS copied to clipboard");
  }


  return (
    <article
      className="group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-[28px] border border-zinc-100 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
    >
      <div className={`absolute inset-0 ${darkPreview ? "bg-zinc-950" : "bg-white"}`}>
        <div className="flex h-full items-center justify-center">
          {item.source === "css" ? (
            <AnimationPreview item={item} replayKey={replayKey} />
          ) : (
            <ComponentPreview item={item} replayKey={replayKey} />
          )}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center p-3 opacity-0 transition group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 max-sm:pointer-events-auto max-sm:opacity-100">
        <div className="flex items-center gap-1 rounded-full border border-zinc-200 bg-white p-1 nset-shadow-[1px_1px_0px_0px_rgba(0,0,0,0.6)] shadow-sm backdrop-blur">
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
"use client"; // only needed for Next.js App Router

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "copying" | "copied";

const LOADING_MS = 1100; // how long the arrow animation shows
const COPIED_MS = 1600; // how long "Copied!" stays

export default function CopyInstallButton({ command }: { command: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => timers.current.forEach((id) => window.clearTimeout(id)),
    [],
  );

  const handleClick = async () => {
    if (status !== "idle") return;
    setStatus("copying");

    try {
      // copy right away (browsers require it to happen on the click)
      await navigator.clipboard.writeText(command);
    } catch {
      setStatus("idle");
      return;
    }

    timers.current = [
      window.setTimeout(() => setStatus("copied"), LOADING_MS),
      window.setTimeout(() => setStatus("idle"), LOADING_MS + COPIED_MS),
    ];
  };

  // all three states share one grid cell, so the button width never jumps
  const layer = (name: Status) =>
    `col-start-1 row-start-1 flex min-w-0 items-center justify-center gap-2 transition duration-300 ${
      status === name ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
    }`;

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Copy install command"
      aria-label={`Copy install command: ${command}`}
      className="inline-grid min-w-0 max-w-full grid-cols-[minmax(0,1fr)] overflow-hidden rounded-full border border-black/20 bg-white px-4 py-1.5 font-mono text-[11px] text-black transition hover:bg-zinc-100 active:scale-95"
    >
      <span aria-hidden className={layer("idle")}>
        <CodeGlyph />
        <span className="truncate">{command}</span>
      </span>

      <span aria-hidden className={layer("copying")}>
        {/* <span className="whitespace-nowrap">On its way</span> */}
        {status === "copying" && <FlyingArrow />}
      </span>

      <span aria-hidden className={layer("copied")}>
        {status === "copied" && <CheckGlyph />}
        <span className="whitespace-nowrap">Copied!</span>
      </span>

      <span className="sr-only" aria-live="polite">
        {status === "copied" ? "Install command copied" : ""}
      </span>
    </button>
  );
}

function FlyingArrow() {
  return (
    <svg
      width="22"
      height="12"
      viewBox="0 0 22 12"
      fill="none"
      className="shrink-0 overflow-hidden"
    >
      <style>{`
        @keyframes cib-fly {
          0%   { transform: translateX(-22px); opacity: 0; }
          35%  { transform: translateX(0);     opacity: 1; }
          65%  { transform: translateX(2px);   opacity: 1; }
          100% { transform: translateX(22px);  opacity: 0; }
        }
        .cib-arrow { animation: cib-fly .7s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .cib-arrow { animation: none; } }
      `}</style>
      <path
        className="cib-arrow"
        d="M2 6h16M13 1.5 18 6l-5 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckGlyph() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      className="shrink-0"
    >
      <style>{`
        @keyframes cib-draw { from { stroke-dashoffset: 14; } to { stroke-dashoffset: 0; } }
        .cib-check { stroke-dasharray: 14; animation: cib-draw .35s ease-out both; }
      `}</style>
      <path
        className="cib-check"
        d="M2 6.5 4.8 9 10 3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CodeGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      className="shrink-0"
    >
      <path
        d="m8 7-5 5 5 5M16 7l5 5-5 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

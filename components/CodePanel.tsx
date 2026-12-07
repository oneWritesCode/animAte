"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { getInstallCommand, useAnimationCode } from "@/lib/animations/code";
import type { AnimationItem, CodeLanguage } from "@/lib/types";
import {
  CheckIcon,
  CloseIcon,
  CodeIcon,
  CopyIcon,
  PlayIcon,
  SparkleIcon,
} from "./icons";

/* -------------------------------------------------------------------------- */
/*  Small syntax highlighter (CSS, HTML, TSX), so we don't need a library      */
/* -------------------------------------------------------------------------- */

type Grammar = "css" | "html" | "tsx";

// First rule that matches at the current position wins, so order matters.
const TOKEN_RULES: Record<Grammar, { pattern: RegExp; color: string }[]> = {
  css: [
    { pattern: /\/\*.*?\*\//y, color: "text-zinc-500 italic" },
    { pattern: /@[\w-]+/y, color: "text-pink-400" },
    { pattern: /#[0-9a-fA-F]{3,8}\b/y, color: "text-pink-400" },
    {
      pattern: /-?\d*\.?\d+(?:px|rem|em|vh|vw|ms|s|deg|%)?/y,
      color: "text-orange-400",
    },
    { pattern: /[\w-]+(?=\s*:)/y, color: "text-cyan-300" },
    { pattern: /[.#]?[\w-]+(?=\s*\{)/y, color: "text-yellow-300" },
    { pattern: /[\w-]+(?=\()/y, color: "text-yellow-100" },
    { pattern: /[{}();:,]/y, color: "text-zinc-500" },
  ],
  html: [
    { pattern: /<!--.*?-->/y, color: "text-zinc-500 italic" },
    { pattern: /<\/?[\w-]+/y, color: "text-pink-400" },
    { pattern: /\/?>/y, color: "text-pink-400" },
    { pattern: /[\w-]+(?==)/y, color: "text-cyan-300" },
    { pattern: /"[^"]*"/y, color: "text-lime-300" },
    { pattern: /=/y, color: "text-zinc-500" },
  ],
  tsx: [
    { pattern: /\/\/.*/y, color: "text-zinc-500 italic" },
    {
      pattern: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/y,
      color: "text-lime-300",
    },
    {
      pattern:
        /\b(?:import|export|from|default|const|let|var|function|return|if|else|for|while|new|type|interface|as|typeof|extends|satisfies|use)\b/y,
      color: "text-pink-400",
    },
    { pattern: /\b(?:true|false|null|undefined)\b/y, color: "text-orange-400" },
    { pattern: /-?\d*\.?\d+/y, color: "text-orange-400" },
    { pattern: /<\/?[A-Z][\w.]*|<\/?[a-z][\w-]*/y, color: "text-yellow-300" },
    { pattern: /[A-Za-z_$][\w$]*(?=\()/y, color: "text-cyan-300" },
    { pattern: /[{}();:,<>=]/y, color: "text-zinc-500" },
  ],
};

const GRAMMAR_BY_LANGUAGE: Record<CodeLanguage, Grammar> = {
  css: "css",
  html: "html",
  tsx: "tsx",
  ts: "tsx",
  jsx: "tsx",
  js: "tsx",
};

function highlightLine(line: string, grammar: Grammar): ReactNode[] {
  const rules = TOKEN_RULES[grammar];
  const parts: ReactNode[] = [];
  let plain = "";
  let position = 0;

  const flushPlain = () => {
    if (plain) parts.push(plain);
    plain = "";
  };

  while (position < line.length) {
    let matched = false;
    for (const { pattern, color } of rules) {
      pattern.lastIndex = position;
      const match = pattern.exec(line);
      if (match && match[0].length > 0) {
        flushPlain();
        parts.push(
          <span key={position} className={color}>
            {match[0]}
          </span>,
        );
        position += match[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      plain += line[position];
      position += 1;
    }
  }

  flushPlain();
  return parts;
}

const CATEGORY_LABEL: Record<AnimationItem["category"], string> = {
  entrance: "Entrance",
  attention: "Attention",
  hover: "Hover",
  loaders: "Loader",
  text: "Text",
  background: "Background",
};

/* -------------------------------------------------------------------------- */
/*  The panel                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Shows the code of the selected animation.
 * Desktop (lg+): a sticky card in the sidebar. Smaller screens: a bottom sheet.
 */
export function CodePanel({
  item,
  onClose,
  onCopied,
}: {
  item: AnimationItem | null;
  onClose: () => void;
  onCopied: (message?: string) => void;
}) {
  const state = useAnimationCode(item);
  const itemId = item?.id;
  // The tab belongs to one animation; picking another one starts at the first file without an effect.
  const [tabState, setTabState] = useState({ id: itemId, index: 0 });
  const fileIndex = tabState.id === itemId ? tabState.index : 0;
  const setFileIndex = (index: number) => setTabState({ id: itemId, index });
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | undefined>(undefined);

  // Escape closes; on small screens the sheet also locks page scroll.
  useEffect(() => {
    if (!item) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    const isSheet = window.matchMedia("(max-width: 1023px)").matches;
    const previousOverflow = document.body.style.overflow;
    if (isSheet) document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [item, onClose]);

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), []);

  const files = state.status === "ready" ? state.code.files : [];
  const file = files[Math.min(fileIndex, Math.max(files.length - 1, 0))];
  const grammar = file ? GRAMMAR_BY_LANGUAGE[file.language] : "tsx";
  const lines = useMemo(() => (file ? file.code.split("\n") : []), [file]);
  const installCommand =
    state.status === "ready"
      ? getInstallCommand(state.code.dependencies)
      : null;

  async function copy(text: string, message: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopied(message);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      {/* Backdrop for the bottom sheet (hidden on desktop) */}
      {item ? (
        <button
          type="button"
          aria-label="Close code panel"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-sm lg:hidden cursor-pointer"
        />
      ) : null}

      <aside
        aria-label="Animation code"
        className={`${item ? "" : "hidden lg:flex"} fixed inset-x-0 bottom-0 z-50 flex max-h-[88vh] flex-col overflow-hidden rounded-t-[28px] border border-zinc-100 bg-white shadow-2xl shadow-zinc-900/20 lg:static lg:max-h-[88vh] lg:min-h-[28rem] lg:rounded-[28px] lg:shadow-[0_12px_40px_-20px_rgba(0,0,0,0.25)]`}
      >
        {!item ? (
          <EmptyState />
        ) : (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-5">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold leading-tight text-zinc-950">
                  {item.name}
                </h2>
                <p className="text-xs text-zinc-500">
                  {CATEGORY_LABEL[item.category]} animation
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid size-6 shrink-0 place-items-center rounded-full border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50 cursor-pointer"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Code */}
            <div className="mx-1 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-[#13151c]">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pl-2 pr-1">
                <div
                  role="tablist"
                  className="flex min-w-0 gap-1 overflow-x-auto"
                >
                  {files.map((candidate, index) => (
                    <button
                      key={candidate.name}
                      type="button"
                      role="tab"
                      aria-selected={index === fileIndex}
                      onClick={() => setFileIndex(index)}
                      className={`relative shrink-0 px-2 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        index === fileIndex
                          ? "text-white"
                          : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {candidate.name}
                      {index === fileIndex ? (
                        <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[var(--color-secondary)]" />
                      ) : null}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={!file}
                  onClick={() => file && copy(file.code, `${file.name} copied`)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-[1rem] bg-[var(--color-secondary)] mt-0.25 px-3 py-1.25 text-xs font-semibold text-white shadow-md shadow-[var(--color-secondary)]/30 transition hover:brightness-105 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              {state.status === "loading" || state.status === "idle" ? (
                <div className="flex-1 space-y-2 p-4" aria-busy="true">
                  {[60, 80, 45, 70, 55, 75].map((width, index) => (
                    <div
                      key={index}
                      className="h-3 animate-pulse rounded bg-white/10"
                      style={{ width: `${width}%` }}
                    />
                  ))}
                </div>
              ) : state.status === "error" ? (
                <p className="p-4 text-sm text-red-300">{state.message}</p>
              ) : (
                <pre className="min-h-[10rem] flex-1 overflow-auto py-3 font-mono text-[12px] leading-5 text-zinc-200">
                  <code className="block min-w-max">
                    {lines.map((line, index) => (
                      <span key={index} className="flex">
                        <span className="w-10 shrink-0 select-none pr-3 text-right text-zinc-600">
                          {index + 1}
                        </span>
                        <span className="whitespace-pre pr-5">
                          {highlightLine(line, grammar)}
                        </span>
                      </span>
                    ))}
                  </code>
                </pre>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center gap-2 px-4 py-3">
              {installCommand ? (
                <button
                  type="button"
                  onClick={() => copy(installCommand, "Install command copied")}
                  title="Copy install command"
                  className="inline-flex min-w-0 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-[11px] text-zinc-700 transition hover:border-zinc-300 cursor-pointer"
                >
                  <CodeIcon />
                  <span className="truncate">{installCommand}</span>
                </button>
              ) : (
                <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                  Plain CSS, no install needed
                </span>
              )}
              {item.source === "component" ? (
                <Link
                  href={`/playground/${item.id}`}
                  className="ml-auto inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 shadow-sm transition hover:border-zinc-300"
                >
                  <PlayIcon /> Open in playground
                </Link>
              ) : null}
            </div>
          </>
        )}
      </aside>
    </>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-[var(--color-secondary)]/10 text-[var(--color-secondary)]">
        <SparkleIcon className="size-6" />
      </span>
      <h2 className="text-lg font-semibold text-zinc-950">Pick an animation</h2>
      <p className="max-w-[16rem] text-sm text-zinc-500">
        Press <b className="font-semibold text-zinc-700">Code</b> on any card
        and its code shows up here, ready to copy.
      </p>
    </div>
  );
}

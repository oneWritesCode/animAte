"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { getInstallCommand, useAnimationCode, useShadcnCommand } from "@/lib/animations/code";
import type { AnimationItem, CodeLanguage } from "@/lib/types";
import { CheckIcon, CloseIcon, CodeIcon, CopyIcon, PlayIcon } from "./icons";
import {
  CORNER_HANDLES,
  useFloatingWindow,
} from "@/lib/hooks/useFloatingWindow";
import CopyInstallButton from "./CopyInstallButton";

/* -------------------------------------------------------------------------- */
/*  Screen size: on lg+ the panel is a floating window, below that a bottom sheet */
/* -------------------------------------------------------------------------- */

const desktopQuery = "(min-width: 1024px)";
function subscribeDesktop(onChange: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const getDesktop = () => window.matchMedia(desktopQuery).matches;
const getDesktopOnServer = () => false;

/** Small icons for the expand button (the other icons already live in ./icons). */
function ExpandIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {expanded ? (
        <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
      ) : (
        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
      )}
    </svg>
  );
}

function GripIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0 text-zinc-300"
      fill="currentColor"
      aria-hidden="true"
    >
      {[8, 12, 16].flatMap((y) =>
        [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" />),
      )}
    </svg>
  );
}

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
 * Desktop (lg+): a floating window you can drag, resize and expand. Smaller screens: a bottom sheet.
 */
export function CodePanel({
  item,
  open,
  onClose,
  onCopied,
}: {
  item: AnimationItem | null;
  /** false while the panel is closed or sliding shut (the last item stays rendered for the exit animation) */
  open: boolean;
  onClose: () => void;
  onCopied: (message?: string) => void;
}) {
  const state = useAnimationCode(item);
  const shadcnCommand = useShadcnCommand(item);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktop,
    getDesktopOnServer,
  );
  const {
    windowRef,
    box,
    isInteracting,
    isExpanded,
    isAnimating,
    startDrag,
    startResize,
    toggleExpand,
  } = useFloatingWindow();
  const itemId = item?.id;
  // The tab belongs to one animation; picking another one starts at the first file without an effect.
  const [tabState, setTabState] = useState({ id: itemId, index: 0 });
  const fileIndex = tabState.id === itemId ? tabState.index : 0;
  const setFileIndex = (index: number) => setTabState({ id: itemId, index });
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | undefined>(undefined);

  // Escape closes; on small screens the sheet also locks page scroll.
  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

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

  if (!item) return null;

  // Only the header drags the window, and only when it is a window (not the bottom sheet).
  const onHeaderPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (isDesktop) startDrag(event);
  };
  // Buttons inside the header must click, not start a drag.
  const stopDrag = (event: ReactPointerEvent<HTMLElement>) =>
    event.stopPropagation();

  return (
    <>
      {/* Backdrop for the bottom sheet (hidden on desktop) */}
      <button
        type="button"
        aria-label="Close code panel"
        onClick={onClose}
        tabIndex={open ? 0 : -1}
        className={`fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        ref={windowRef}
        aria-label="Animation code"
        inert={!open}
        // Sheet (small screens): slides up. Window (lg+): fades and scales in, then stays where you leave it.
        className={`fixed inset-x-0 bottom-0 z-50 flex max-h-[88vh] flex-col overflow-hidden rounded-t-[28px] border border-zinc-100 bg-white shadow-2xl shadow-zinc-900/20 transition-[translate,scale,opacity] duration-300 ease-out ${
          open ? "translate-y-0" : "pointer-events-none translate-y-full"
        } lg:bottom-auto lg:left-auto lg:max-h-[95vh] lg:max-w-[95vw] lg:min-h-[260px] lg:min-w-[320px] lg:translate-y-0 lg:rounded-[28px] lg:border-zinc-200 lg:shadow-zinc-900/25 ${
          open
            ? "lg:scale-100 lg:opacity-100"
            : "lg:pointer-events-none lg:scale-95 lg:opacity-0"
        } ${box ? "" : "lg:right-8 lg:top-24 lg:h-[min(620px,calc(100vh-7rem))] lg:w-[540px]"} ${
          isAnimating
            ? "lg:transition-[left,top,width,height,translate,scale,opacity]"
            : ""
        }`}
        style={
          isDesktop && box
            ? {
                left: box.left,
                top: box.top,
                width: box.width,
                height: box.height,
              }
            : undefined
        }
      >
        {
          <>
            {/* Header: drag the window by it (on lg+) */}
            <div
              onPointerDown={onHeaderPointerDown}
              className={`flex items-start justify-between gap-3 px-5 pb-3 pt-5 lg:touch-none lg:select-none ${
                isExpanded ? "" : "lg:cursor-grab lg:active:cursor-grabbing"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                {isExpanded ? null : (
                  <span className="hidden lg:block">
                    <GripIcon />
                  </span>
                )}
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold leading-tight text-zinc-950">
                    {item.name}
                  </h2>
                  <p className="text-xs text-zinc-500">
                    {CATEGORY_LABEL[item.category]} animation
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onPointerDown={stopDrag}
                  onClick={toggleExpand}
                  aria-label={isExpanded ? "Shrink window" : "Expand window"}
                  title={isExpanded ? "Shrink" : "Expand"}
                  className="hidden size-6 place-items-center rounded-full border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50 lg:grid"
                >
                  <ExpandIcon expanded={isExpanded} />
                </button>
                <button
                  type="button"
                  onPointerDown={stopDrag}
                  onClick={onClose}
                  aria-label="Close"
                  className="grid size-6 shrink-0 place-items-center rounded-full border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50"
                >
                  <CloseIcon />
                </button>
              </div>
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
                      className={`relative shrink-0 px-2 py-2 text-xs font-medium transition-colors ${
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
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-[1rem] bg-[var(--color-secondary)] mt-0.25 px-3 py-1.25 text-xs font-semibold text-white shadow-md shadow-[var(--color-secondary)]/30 transition hover:brightness-105 active:scale-95 disabled:opacity-50"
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
                <pre
                  data-lenis-prevent
                  className="min-h-[10rem] flex-1 overflow-auto py-3 font-mono text-[12px] leading-5 text-zinc-200"
                >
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
              {/* {installCommand ? (
                <button
                  type="button"
                  onClick={() => copy(installCommand, "Install command copied")}
                  title="Copy install command"
                  className="inline-flex min-w-0 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-[11px] text-zinc-700 transition hover:border-zinc-300"
                >
                  <CodeIcon />
                  <span className="truncate">{installCommand}</span>
                </button>
              ) : (
                <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                  Plain CSS, no install needed
                </span>
              )} */}
              {installCommand ? (
                <CopyInstallButton
                  key={installCommand}
                  command={installCommand}
                />
              ) : (
                <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                  Plain CSS, no install needed
                </span>
              )}
              {shadcnCommand ? (
                <CopyInstallButton key={shadcnCommand} command={shadcnCommand} />
              ) : null}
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
        }

        {/* Resize handles (window only, and not while expanded) */}
        {isDesktop && !isExpanded
          ? CORNER_HANDLES.map(({ corner, className }) => (
              <div
                key={corner}
                onPointerDown={(event) => startResize(event, corner)}
                className={`absolute z-10 size-4 touch-none ${className}`}
                aria-label={`Resize from ${corner} corner`}
              />
            ))
          : null}
        {/* While dragging or resizing, nothing underneath should react to the pointer. */}
        {isInteracting ? <div className="absolute inset-0 z-20" /> : null}
      </aside>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type { AnimationItem } from "@/lib/types";
import { getTileRatio } from "@/lib/cardSize";
import { ComponentPreview } from "./ComponentPreview";
import { CodeIcon, HeartIcon, PlayIcon, SparkleIcon } from "./icons";
import { AnimationPreview } from "./Preview";

/** A month. Anything newer than this still shows the New badge. */
const NEW_BADGE_MS = 30 * 24 * 60 * 60 * 1000;

// Tweak these (motion)
const SKELETON_MIN_MS = 450; // how long the shimmer shows after a tile scrolls into view
const HEART_BURST_DOTS = 7; // little dots that fly out when you favourite something
const HEART_BURST_RADIUS = 20; // px
const ENTRANCE_SPRING = { type: "spring", stiffness: 140, damping: 20, mass: 0.9 } as const;
const HOVER_SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;

const CATEGORY_LABEL: Record<AnimationItem["category"], string> = {
  entrance: "Entrance",
  attention: "Attention",
  hover: "Hover",
  loaders: "Loader",
  text: "Text",
  background: "Background",
};

/**
 * One Pinterest-style tile: the animation fills the tile, the name sits underneath,
 * and the actions appear when you hover (always visible on touch screens).
 *
 * Motion: tiles rise in once as they scroll into view (with a shimmer while they "load"),
 * lift and press on interaction, buttons slide up one after another, the replay icon spins,
 * and the heart pops with a small burst.
 */
export function AnimationCard({
  item,
  isSelected,
  isFavourite,
  replayAllKey,
  onSelect,
  onToggleFavourite,
}: {
  item: AnimationItem;
  isSelected: boolean;
  isFavourite: boolean;
  replayAllKey: number;
  onSelect: () => void;
  onToggleFavourite: () => void;
}) {
  const [replayKey, setReplayKey] = useState(0);
  const [now, setNow] = useState<number | null>(null);
  // Loading shimmer: starts when the tile enters the viewport, ends a moment later.
  const [seen, setSeen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  // Heart burst: bumps every time something is favourited.
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Date.now() must be read after mount to avoid a hydration mismatch
    setNow(Date.now());
  }, []);

  useEffect(() => {
    if (!seen) return;
    const timer = window.setTimeout(() => setLoaded(true), SKELETON_MIN_MS);
    return () => window.clearTimeout(timer);
  }, [seen]);

  const showNew = now !== null && now - item.date <= NEW_BADGE_MS;
  const framework = item.source === "css" ? "CSS" : (item.dependencies[0] ?? "React");

  return (
    <MotionConfig reducedMotion="user">
      <motion.article
        className="group"
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        transition={ENTRANCE_SPRING}
        onViewportEnter={() => setSeen(true)}
      >
        <motion.div
          role="button"
          tabIndex={0}
          aria-label={`Show code for ${item.name}`}
          onClick={onSelect}
          onKeyDown={(event) => {
            if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
              event.preventDefault();
              onSelect();
            }
          }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.985 }}
          transition={HOVER_SPRING}
          style={{ aspectRatio: `1 / ${getTileRatio(item)}` }}
          className={`relative w-full cursor-pointer overflow-hidden rounded-[22px] border bg-white transition-shadow duration-300 ${
            isSelected
              ? "border-[var(--color-secondary)]/60 shadow-[0_0_0_3px_rgba(232,83,74,0.14)]"
              : "border-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.04)] group-hover:shadow-[0_18px_40px_-20px_rgba(232,83,74,0.45)]"
          }`}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            {item.source === "css" ? (
              <AnimationPreview item={item} replayKey={replayKey + replayAllKey} />
            ) : (
              <ComponentPreview item={item} replayKey={replayKey + replayAllKey} />
            )}
          </div>

          {/* Loading shimmer: a soft light sweeps across until the preview has settled. */}
          <AnimatePresence>
            {!loaded ? (
              <motion.div
                key="shimmer"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[5] bg-white"
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <motion.div
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(110deg, transparent 30%, rgba(238,76,168,0.10) 50%, transparent 70%)",
                    backgroundSize: "250% 100%",
                  }}
                  animate={{ backgroundPosition: ["150% 0", "-50% 0"] }}
                  transition={{ duration: 1.1, ease: "easeInOut", repeat: Infinity }}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* One soft ring pulse each time the tile gets selected. */}
          {isSelected ? (
            <motion.span
              key="select-pulse"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[6] rounded-[22px] border-2 border-[var(--color-secondary)]"
              initial={{ opacity: 0.7 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          ) : null}

          {showNew ? (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25, ...ENTRANCE_SPRING }}
              className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-secondary)] shadow-sm backdrop-blur"
            >
              {/* The sparkle turns while the tile is hovered. */}
              <span className="inline-flex transition-transform duration-700 ease-out group-hover:rotate-180">
                <SparkleIcon className="size-3" />
              </span>
              New
            </motion.span>
          ) : null}

          {/* Hover actions */}
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center gap-1.5 bg-gradient-to-t from-black/2 to-transparent p-3 pt-8 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onSelect();
              }}
              className="inline-flex translate-y-3 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-medium shadow-md transition-all duration-300 ease-out group-focus-within:translate-y-0 group-hover:translate-y-0 hover:scale-105 active:scale-95 [@media(hover:none)]:translate-y-0"
            >
              <CodeIcon /> Code
            </button>
            {/* {item.source === "component" ? (
              <Link
                href={`/playground/${item.id}`}
                onClick={(event) => event.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-medium shadow-md transition hover:scale-105"
              >
                <PlayIcon /> Playground
              </Link>
            ) : null} */}
            <button
              type="button"
              aria-label="Replay animation"
              onClick={(event) => {
                event.stopPropagation();
                setReplayKey((key) => key + 1);
              }}
              className="grid size-8 translate-y-3 place-items-center rounded-full bg-white shadow-md transition-all delay-75 duration-300 ease-out group-focus-within:translate-y-0 group-hover:translate-y-0 hover:scale-105 active:scale-95 [@media(hover:none)]:translate-y-0"
            >
              {/* A full turn per press, so repeated clicks keep spinning the same way. */}
              <motion.span
                className="grid place-items-center"
                animate={{ rotate: replayKey * -360 }}
                transition={{ type: "spring", stiffness: 140, damping: 16 }}
              >
                <ReplayIcon />
              </motion.span>
            </button>
          </div>
        </motion.div>

        <div className="flex items-center justify-between gap-2 px-1.5 pb-1 pt-2.5">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-950 transition-colors duration-200 group-hover:text-[var(--color-secondary)]">
              {item.name}
            </h2>
            <p className="truncate text-xs text-zinc-500">
              {CATEGORY_LABEL[item.category]} · {framework}
            </p>
          </div>
          <button
            type="button"
            aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
            aria-pressed={isFavourite}
            onClick={() => {
              if (!isFavourite) setBurstKey((key) => key + 1);
              onToggleFavourite();
            }}
            className={`relative grid size-8 shrink-0 place-items-center rounded-full transition hover:bg-zinc-100 ${
              isFavourite ? "text-[var(--color-pink)]" : "text-[var(--color-pink)]"
            }`}
          >
            {/* The heart pops every time it is toggled... */}
            <motion.span
              key={`${isFavourite}`}
              className="grid place-items-center"
              initial={{ scale: isFavourite ? 0.4 : 1 }}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.8 }}
              transition={{ type: "spring", stiffness: 500, damping: 12 }}
            >
              <HeartIcon className={`size-4 ${isFavourite ? "fill-current" : ""}`} />
            </motion.span>

            {/* ...and a few dots fly out when it is switched on. */}
            {burstKey > 0 && isFavourite ? (
              <span key={burstKey} aria-hidden="true" className="pointer-events-none absolute inset-0">
                {Array.from({ length: HEART_BURST_DOTS }, (_, index) => {
                  const angle = (index / HEART_BURST_DOTS) * Math.PI * 2;
                  return (
                    <motion.span
                      key={index}
                      className="absolute left-1/2 top-1/2 size-1 rounded-full bg-[var(--color-pink)]"
                      initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                      animate={{
                        x: Math.cos(angle) * HEART_BURST_RADIUS,
                        y: Math.sin(angle) * HEART_BURST_RADIUS,
                        opacity: 0,
                        scale: 0.3,
                      }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                    />
                  );
                })}
              </span>
            ) : null}
          </button>
        </div>
      </motion.article>
    </MotionConfig>
  );
}

function ReplayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type { AnimationItem } from "@/lib/types";
import { getTileRatio } from "@/lib/cardSize";
import { Code } from "lucide-react";
import {
  CardBadge,
  CardBody,
  CardFooter,
  CardPreview,
  CardTop,
  cardActionClass,
  cardClass,
  cardIconClass,
} from "./ui/Card";
import { ComponentPreview } from "./ComponentPreview";
import { CodeIcon, HeartIcon } from "./icons";
import { AnimationPreview } from "./Preview";

/** A month. Anything newer than this still shows the New badge. */
const NEW_BADGE_MS = 30 * 24 * 60 * 60 * 1000;

// Tweak these (motion)
const SKELETON_MIN_MS = 450; // how long the shimmer shows after a tile scrolls into view
const HEART_BURST_DOTS = 7; // little dots that fly out when you favourite something
const HEART_BURST_RADIUS = 20; // px
const ENTRANCE_SPRING = {
  type: "spring",
  stiffness: 140,
  damping: 20,
  mass: 0.9,
} as const;

// Fixed zone and locale, so the server and the browser print the same date.
const DATE_FORMAT = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const CATEGORY_LABEL: Record<AnimationItem["category"], string> = {
  entrance: "Entrance",
  attention: "Attention",
  hover: "Hover",
  loaders: "Loader",
  text: "Text",
  background: "Background",
};

/**
 * One Pinterest-style tile in the white card style shared with /contribution: New badge and category
 * on top, the animation in a white inset, the name, and a footer whose date turns into the actions
 * (replay, playground, Code) on hover (always visible on touch screens).
 *
 * Motion: tiles rise in once as they scroll into view (with a shimmer while they "load"),
 * lift slowly on hover, the replay icon spins, and the heart pops with a small burst.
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
  const framework =
    item.source === "css" ? "CSS" : (item.dependencies[0] ?? "React");

  return (
    <MotionConfig reducedMotion="user">
      <motion.article
        className="rounded-2xl"
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        transition={ENTRANCE_SPRING}
        onViewportEnter={() => setSeen(true)}
      >
        <div className={cardClass}>
          <CardTop
            badge={showNew ? <CardBadge kind="new" /> : undefined}
            category={CATEGORY_LABEL[item.category]}
          />

          <div
            role="button"
            tabIndex={0}
            aria-label={`Show code for ${item.name}`}
            onClick={onSelect}
            onKeyDown={(event) => {
              if (
                event.target === event.currentTarget &&
                (event.key === "Enter" || event.key === " ")
              ) {
                event.preventDefault();
                onSelect();
              }
            }}
            className="cursor-pointer rounded-xl"
          >
            <CardPreview
              hint={item.source === "css" ? "Hover to play" : undefined}
              style={{ aspectRatio: `1 / ${getTileRatio(item)}` }}
              // CSS animations wait for hover (or focus) like the community cards. Touch screens always play them.
              pauseCss={item.source === "css"}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                {item.source === "css" ? (
                  <AnimationPreview
                    item={item}
                    replayKey={replayKey + replayAllKey}
                  />
                ) : (
                  <ComponentPreview
                    item={item}
                    replayKey={replayKey + replayAllKey}
                  />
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
                      transition={{
                        duration: 1.1,
                        ease: "easeInOut",
                        repeat: Infinity,
                      }}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* One soft ring pulse each time the tile gets selected. */}
              {isSelected ? (
                <motion.span
                  key="select-pulse"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[6] rounded-xl ring-2 ring-[var(--color-pink)]"
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              ) : null}
            </CardPreview>
          </div>

          <CardBody>
            <h3 className="m-0 truncate text-[17px] font-semibold">
              {item.name}
            </h3>
            {item.tags.length ? (
              <p className="mb-2 mt-0 truncate text-xs">
                {item.tags.slice(0, 3).join(" · ")}
              </p>
            ) : null}
            <CardFooter
              left={<span>{framework}</span>}
              meta={DATE_FORMAT.format(item.date)}
              actions={
                <>
                  {/* <button
                    type="button"
                    aria-label="Replay animation"
                    onClick={() => setReplayKey((key) => key + 1)}
                    className={cardIconClass}
                  >
                    <motion.span
                      className="grid place-items-center"
                      animate={{ rotate: replayKey * -360 }}
                      transition={{
                        type: "spring",
                        stiffness: 140,
                        damping: 16,
                      }}
                    >
                      <ReplayIcon />
                    </motion.span>
                  </button> */}
                  {item.source === "component" ? (
                    <Link
                      href={`/playground/${item.id}`}
                      aria-label={`Open ${item.name} in the playground`}
                      className={cardIconClass}
                    >
                      <CodeIcon />
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={onSelect}
                    className={cardActionClass}
                  >
                    <Code className="size-3" aria-hidden="true" />
                    Code
                  </button>
                </>
              }
            />
          </CardBody>
          {/* <button
            type="button"
            aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
            aria-pressed={isFavourite}
            onClick={() => {
              if (!isFavourite) setBurstKey((key) => key + 1);
              onToggleFavourite();
            }}
            className={`relative grid size-8 shrink-0 place-items-center rounded-full transition cursor-pointer hover:bg-zinc-100 ${
              isFavourite ? "text-[var(--color-pink)]" : "text-[var(--color-pink)]"
            }`}
          >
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
          </button> */}
        </div>
      </motion.article>
    </MotionConfig>
  );
}

function ReplayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}

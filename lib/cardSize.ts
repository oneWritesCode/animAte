import type { AnimationItem } from "@/lib/types";

export const MIN_COMPONENT_RATIO = 0.8;

/** Exact ratios for animations that need something special. Add yours here by id. */
const OVERRIDES: Record<string, number> = {
  "fm-stacked-widget-cards": 1.6,
  "fm-animated-icon-grid": 1.05,
  // landing-page effects: they fill their tile, so give them room
  "react-glass-shatter-page": 1.1,
  "react-silk-hero-cloth": 1.15,
  "react-flashlight-dark-page": 1.1,
  "react-pond-ripple-hero": 1.15,
  "react-photo-trail-cursor": 1.1,
  "react-follow-text-letters": 0.9,
  "react-pour-scroll-liquid": 1.15,
  "react-sunset-scroll-night": 1.15,
  "react-book-flip-scroll": 0.95,
  "react-liquid-glass-menu": 1.2,
};

const SHORT_TAGS = ["button", "toggle", "switch", "pill", "input"];
const TALL_TAGS = ["card", "cards", "stack", "photo", "folder", "widget", "chat", "voice", "menu"];

// A few ratios per kind; the animation's id picks one, so the same animation always gets the same tile.
const RATIOS = {
  componentDefault: [0.9, 1, 0.85],
  componentShort: [0.8, 0.85],
  componentTall: [1.3, 1.45],
  loader: [0.72, 0.85, 0.78],
  box: [0.72, 0.85, 0.78],
  text: [0.55, 0.65],
  background: [1.1, 1.25, 1.0],
};

function pick(options: number[], id: string): number {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  return options[hash % options.length];
}

/** Height divided by width of the tile's preview area. */
export function getTileRatio(item: AnimationItem): number {
  const override = OVERRIDES[item.id];
  if (override) return override;

  const tags = (item.tags ?? []).map((tag) => tag.toLowerCase());
  const hasTag = (list: string[]) => list.some((tag) => tags.includes(tag));

  if (item.source === "component") {
    if (hasTag(TALL_TAGS)) return pick(RATIOS.componentTall, item.id);
    if (hasTag(SHORT_TAGS)) return pick(RATIOS.componentShort, item.id);
    return Math.max(pick(RATIOS.componentDefault, item.id), MIN_COMPONENT_RATIO);
  }
  if (item.kind === "bg") return pick(RATIOS.background, item.id);
  if (item.kind === "text") return pick(RATIOS.text, item.id);
  if (item.kind === "loader") return pick(RATIOS.loader, item.id);
  return pick(RATIOS.box, item.id);
}

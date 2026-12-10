import type {
  AnimationCategory,
  CssAnimationItem,
  CssPreviewKind,
} from "@/lib/types";

// Kept so imports in your existing css/animations files keep compiling.
export type { AnimationCategory, CssAnimationItem };
export type { PreviewKind } from "@/lib/types";
export type AnimationItem = CssAnimationItem;

export type Def = {
  id: string;
  name: string;
  category: AnimationCategory;
  /** When the animation was added, as `Date.now()`. */
  date: number;
  /** Multiple searchable tags, e.g. ["css", "loader", "spinner", "infinite"] */
  tags: string[];
  kind?: CssPreviewKind;
  keyframes?: string;
  duration?: string;
  easing?: string;
  infinite?: boolean;
  classBody?: string;
  hoverBody?: string;
  extraCss?: string;
  html?: string;
  previewText?: string;
};

export const box = `  width: 72px;
  height: 72px;
  border-radius: 18px;
  background: linear-gradient(135deg, #f5a57ace, #F5A67A);`;

/** The class that gives a demo element its size and colour (kept apart from the animation classes). */
const DEMO_CLASS = "demo-box";

/** Same as before, plus the two new fields: `source` and `dependencies`. */
export function build(def: Def): CssAnimationItem {
  const className = `anim-${def.id}`;
  const kind =
    def.kind ??
    (def.category === "loaders"
      ? "loader"
      : def.category === "text"
        ? "text"
        : def.category === "background"
          ? "bg"
          : "box");
  const duration = def.duration ?? "0.9s";
  const easing = def.easing ?? "ease";
  const iteration = def.infinite ? "infinite" : "both";

  const lines: string[] = [`/* ${def.name} */`];
  if (def.keyframes) {
    lines.push(`@keyframes ${className} {`, def.keyframes, `}`);
  }
  // Items that only use the shared demo box keep the box out of their class:
  // `.anim-x` holds the animation and nothing else, so it works on any element.
  const usesDemoBox = def.classBody === box;
  const ownBody = usesDemoBox ? undefined : def.classBody;
  const hasClassRule = !!def.keyframes || !!ownBody;
  if (hasClassRule) {
    lines.push(`.${className} {`);
    if (def.keyframes) {
      lines.push(
        `  animation: ${className} ${duration} ${easing} ${iteration};`,
      );
    }
    if (ownBody) lines.push(ownBody);
    lines.push(`}`);
  }
  if (def.hoverBody) {
    lines.push(`.${className}:hover {`, def.hoverBody, `}`);
  }
  if (def.extraCss) lines.push(def.extraCss);
  if (usesDemoBox) {
    lines.push(
      `/* Demo only: the little box the preview shows. Skip it and put .${className} on your own element. */`,
      `.${DEMO_CLASS} {`,
      box,
      `}`,
    );
  }

  const classAttr = usesDemoBox ? `${className} ${DEMO_CLASS}` : className;
  const defaultHtml =
    kind === "text"
      ? `<p class="${classAttr}">Motion</p>`
      : `<div class="${classAttr}"></div>`;

  return {
    source: "css",
    id: def.id,
    name: def.name,
    category: def.category,
    date: def.date,
    tags: def.tags,
    kind,
    dependencies: [],
    className,
    demoClassName: usesDemoBox ? DEMO_CLASS : undefined,
    css: lines.join("\n"),
    html: def.html ?? defaultHtml,
    previewText: def.previewText,
    loopsInPreview:
      !def.infinite && !!def.keyframes && def.category !== "hover",
  };
}

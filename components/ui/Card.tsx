import type { CSSProperties, ReactNode } from "react";
import { Sparkle, TrendingUp } from "lucide-react";

/**
 * The white animation card (library and community), from the approved design (contrib-v22).
 * Server-safe: no hooks. Put `cardClass` on the card's root; the parts react to its hover (group/card).
 */

export const cardClass =
  "group/card relative overflow-hidden rounded-2xl bg-white leading-[1.55] text-foreground transition-[translate,box-shadow] duration-[450ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-[3px] hover:shadow-[0_18px_40px_-18px_rgba(45,24,16,.28)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:**:animate-none!";

/** Dark pill for the footer's main action ("Code"). */
export const cardActionClass =
  "inline-flex p-1.5 border border-black/20 cursor-pointer items-center gap-1.5 rounded-[12px] border-0 bg-foreground px-3 text-[13px] font-medium text-white no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

/** Small white square for icon actions (replay, playground). */
export const cardIconClass =
  "grid p-1.5 cursor-pointer flex item-center justify-center rounded-[10px] bg-white p-0 text-foreground hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary border border-black/20";

export function CardBadge({ kind }: { kind: "new" | "improved" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-2xl bg-white px-2.5 py-0.5 text-[11px] font-medium ${kind === "new" ? "text-primary" : "text-foreground"}`}
    >
      {kind === "new" ? (
        <Sparkle className="size-3" aria-hidden="true" />
      ) : (
        <TrendingUp className="size-3" aria-hidden="true" />
      )}
      {kind === "new" ? "New" : "Improved"}
    </span>
  );
}

/** Badge on the left (or nothing), category on the right. */
export function CardTop({
  badge,
  category,
}: {
  badge?: ReactNode;
  category: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-2 py-2">
      {badge ?? <span />}
      <span className="text-xs text-black/70">{category}</span>
    </div>
  );
}

/**
 * The white inset the animation plays in. `hint` shows until the card is hovered.
 * `pauseCss` pauses CSS animations inside until the card is hovered or focused (touch screens always play).
 */
export function CardPreview({
  children,
  hint,
  pauseCss = false,
  style,
}: {
  children: ReactNode;
  hint?: string;
  pauseCss?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div
      style={style}
      className={`relative mx-2.5 grid place-items-center overflow-hidden rounded-xl bg-white ${
        pauseCss
          ? "**:[animation-play-state:paused]! group-hover/card:**:[animation-play-state:running]! group-focus-within/card:**:[animation-play-state:running]! [@media(hover:none)]:**:[animation-play-state:running]!"
          : ""
      }`}
    >
      {children}
      {hint ? (
        <span className="pointer-events-none absolute right-3 top-2.5 z-[7] text-[11px] transition-opacity duration-[250ms] group-hover/card:opacity-0 [@media(hover:none)]:hidden">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/** Title block padding. */
export function CardBody({ children }: { children: ReactNode }) {
  return <div className="px-3.5 pb-3.5 pt-1">{children}</div>;
}

/** Footer: `left` stays, `meta` fades out and `actions` fade in while the card is hovered or focused. */
export function CardFooter({
  left,
  meta,
  actions,
}: {
  left: ReactNode;
  meta: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="relative flex min-h-8 items-center justify-between text-[13px]">
      <span className="flex min-w-0 items-center gap-2 text-xs shrink-0 transition-opacity duration-200 group-hover/card:opacity-0 group-focus-within/card:opacity-0 [@media(hover:none)]:opacity-0">{left}</span>
      <span className="shrink-0 transition-opacity duration-200 group-hover/card:opacity-0 group-focus-within/card:opacity-0 [@media(hover:none)]:opacity-0">
        {meta}
      </span>
      <div className="pointer-events-none absolute right-0 flex translate-y-1 items-center gap-1.5 opacity-0 transition-[opacity,translate] duration-200 group-hover/card:pointer-events-auto group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:pointer-events-auto group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
        {actions}
      </div>
    </div>
  );
}

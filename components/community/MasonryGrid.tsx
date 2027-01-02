"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const OUT_MS = 180;
const MOVE_MS = 480;
const IN_MS = 380;

/**
 * Pinterest-style columns. Every item stays mounted (so cards keep their state) and hidden ones get
 * `hidden`. When the shown set changes, leaving cards shrink away, then the rest glide to their new
 * places (FLIP) and new ones pop in. Reduced motion skips all of it.
 */
export function MasonryGrid({ items, shown }: { items: { key: string; node: ReactNode }[]; shown: string[] }) {
  const [visible, setVisible] = useState(() => new Set(shown));
  const visibleRef = useRef(visible);
  const nodes = useRef(new Map<string, HTMLDivElement>());
  const before = useRef<Map<string, DOMRect> | null>(null);
  const target = shown.join("\n");

  useEffect(() => {
    const next = new Set(target ? target.split("\n") : []);
    const current = visibleRef.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    before.current = reduced ? null : new Map([...current].flatMap((key) => {
      const node = nodes.current.get(key);
      return node ? [[key, node.getBoundingClientRect()] as const] : [];
    }));
    const leaving = [...current].filter((key) => !next.has(key));
    if (reduced || leaving.length === 0) {
       
      setVisible(next);
      return;
    }
    const exits = leaving.map((key) =>
      nodes.current.get(key)?.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.92)" }], { duration: OUT_MS, easing: "ease-in", fill: "forwards" }),
    );
    const timer = window.setTimeout(() => {
      exits.forEach((animation) => animation?.cancel());
      setVisible(next);
    }, OUT_MS);
    return () => {
      window.clearTimeout(timer);
      exits.forEach((animation) => animation?.cancel());
    };
  }, [target]);

  useLayoutEffect(() => {
    visibleRef.current = visible;
    const first = before.current;
    before.current = null;
    if (!first) return;
    for (const key of visible) {
      const node = nodes.current.get(key);
      if (!node) continue;
      const from = first.get(key);
      if (!from) {
        node.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }], { duration: IN_MS, easing: "cubic-bezier(.2,.9,.25,1.1)" });
        continue;
      }
      const to = node.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (dx || dy) node.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: MOVE_MS, easing: "cubic-bezier(.2,.9,.25,1.05)" });
    }
  }, [visible]);

  return (
    <div className="columns-[240px] gap-x-4">
      {items.map(({ key, node }) => (
        <div
          key={key}
          hidden={!visible.has(key)}
          className="mb-4 break-inside-avoid"
          ref={(element) => {
            if (element) nodes.current.set(key, element);
            else nodes.current.delete(key);
          }}
        >
          {node}
        </div>
      ))}
    </div>
  );
}

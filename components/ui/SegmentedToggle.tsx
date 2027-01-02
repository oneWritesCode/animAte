"use client";

import {
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export type SegmentOption<T extends string> = {
  id: T;
  label: ReactNode;
  icon?: ReactNode;
  /** Shown in a small badge after the label. */
  count?: number;
};

/**
 * A row of tabs with one dark indicator that slides to the chosen tab (design contrib-v22).
 * Arrow keys, Home and End move between tabs.
 */
export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  label,
  nowrap = false,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Read by screen readers, e.g. "Filter by category". */
  label: string;
  /** One line that scrolls sideways (the library) instead of wrapping onto a second line. */
  nowrap?: boolean;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const indicator = indicatorRef.current;
    if (!row || !indicator) return;
    const place = () => {
      const tab = row.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!tab) return;
      indicator.style.width = `${tab.offsetWidth}px`;
      indicator.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
    };
    if (!placed.current) {
      // First paint: jump straight to the tab instead of sliding in from the left.
      indicator.style.transition = "none";
      place();
      void indicator.offsetWidth;
      indicator.style.transition = "";
      placed.current = true;
    } else place();
    const observer = new ResizeObserver(place);
    observer.observe(row);
    return () => observer.disconnect();
  }, [value, options]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = options.findIndex((option) => option.id === value);
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % options.length
        : event.key === "ArrowLeft"
          ? (index - 1 + options.length) % options.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? options.length - 1
              : -1;
    if (next < 0) return;
    event.preventDefault();
    onChange(options[next].id);
    rowRef.current
      ?.querySelectorAll<HTMLElement>('[role="tab"]')
      [next]?.focus();
  }

  return (
    <div
      ref={rowRef}
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`relative flex gap-1 shadow-sm rounded-xl bg-white ${nowrap ? "w-max flex-nowrap" : "flex-wrap"}`}
    >
      <span
        ref={indicatorRef}
        aria-hidden="true"
        className="absolute left-0 top-0 z-0 h-[38px] rounded-xl bg-foreground transition-[transform,width] duration-[450ms] ease-[cubic-bezier(.2,.9,.25,1.1)] motion-reduce:transition-none"
      />
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.id)}
            className={`relative z-[1] inline-flex h-[38px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border-0 bg-transparent px-3.5 text-[15px] font-normal transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0 ${
              active ? "text-background" : "text-foreground"
            }`}
          >
            {option.icon}
            {option.label}
            {option.count !== undefined ? (
              <span
                className={`grid h-5 min-w-5 place-items-center rounded-md text-xs transition-colors duration-300 motion-reduce:transition-none ${active ? "bg-white/15 text-background" : "bg-background"}`}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

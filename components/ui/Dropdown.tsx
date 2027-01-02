"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

const ROW = 22; // height of one value line in px

export type DropdownOption<T extends string> = { value: T; label: string };

type DropdownProps<T extends string> = {
  label?: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  className?: string;
};

export function Dropdown<T extends string>({
  label = "Sort by",
  value,
  options,
  onChange,
  className = "",
}: DropdownProps<T>) {
  const id = useId();
  const cur = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(cur);
  const [valueWidth, setValueWidth] = useState<number>();
  const [highlightY, setHighlightY] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  // The value box animates to the width of the selected label.
  useLayoutEffect(() => {
    const measure = () => setValueWidth(labelRefs.current[cur]?.offsetWidth);
    measure();
    document.fonts?.ready.then(measure);
  }, [cur, options]);

  // The grey highlight slides to the focused row.
  useLayoutEffect(() => {
    const item = itemRefs.current[focus];
    if (item) setHighlightY(item.offsetTop - 6);
  }, [focus, open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const toggle = (next: boolean) => {
    setOpen(next);
    if (next) {
      setFocus(cur);
      menuRef.current?.focus({ preventScroll: true });
    } else {
      buttonRef.current?.focus({ preventScroll: true });
    }
  };

  const pick = (index: number) => {
    if (index !== cur) onChange(options[index].value);
    toggle(false);
  };

  const onMenuKeyDown = (event: React.KeyboardEvent) => {
    const n = options.length;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setFocus((focus + 1) % n);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setFocus((focus + n - 1) % n);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(focus);
    } else if (event.key === "Escape" || event.key === "Tab") {
      toggle(false);
    }
  };

  return (
    <div ref={rootRef} className={`relative`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={() => toggle(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            toggle(true);
          }
        }}
        className={`flex p-1.5 cursor-pointer items-center gap-1.5 rounded-xl border bg-white pr-[18px] pl-5 text-base text-[#111] shadow-[0_1px_2px_rgba(0,0,0,.04),0_6px_20px_rgba(0,0,0,.04)] transition-[border-color,box-shadow] duration-300 hover:border-black/16 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#111] motion-reduce:transition-none ${
          open ? "border-black/16" : "border-black/8"
        }`}
      >
        <span className="text-[#8a8a8a] text-sm">{label}</span>

        <span
          className="relative h-[22px] overflow-hidden text-left font-medium text-md transition-[width] duration-450 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
          style={{ width: valueWidth }}
        >
          {/* Every label sits in one column; the column rolls to the selected one. */}
          <span
            className="flex flex-col items-start transition-transform duration-450 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
            style={{ transform: `translateY(${-cur * ROW}px)` }}
          >
            {options.map((option, i) => (
              <span
                key={option.value}
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
                aria-hidden={i !== cur}
                className={`block w-max leading-[22px] whitespace-nowrap transition-[opacity,filter] duration-350 motion-reduce:transition-none ${
                  i === cur ? "opacity-100" : "opacity-0 blur-[3px]"
                }`}
              >
                {option.label}
              </span>
            ))}
          </span>
        </span>

        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="#111"
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className={`size-3 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>

      <ul
        ref={menuRef}
        id={`${id}-menu`}
        role="listbox"
        tabIndex={-1}
        aria-activedescendant={open ? `${id}-opt-${focus}` : undefined}
        onKeyDown={onMenuKeyDown}
        onMouseLeave={() => setFocus(cur)}
        className={`absolute top-[calc(100%+8px)] right-0 z-30 m-0 min-w-full origin-top-right list-none rounded-2xl bg-white p-1 shadow-[0_12px_40px_rgba(0,0,0,.08)] outline-none [transition:opacity_.3s,translate_.45s_cubic-bezier(.22,1,.36,1),scale_.45s_cubic-bezier(.22,1,.36,1),clip-path_.45s_cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100 [clip-path:inset(0_0_0_0_round_16px)]"
            : "pointer-events-none -translate-y-1.5 scale-[.96] opacity-0 [clip-path:inset(0_0_100%_0_round_16px)]"
        }`}
      >
        <li
          role="presentation"
          aria-hidden
          className={`pointer-events-none absolute inset-x-1 top-1 h-8 rounded-xl bg-[#f4f4f4] [transition:transform_.35s_cubic-bezier(.22,1,.36,1),opacity_.2s] motion-reduce:transition-none ${
            open ? "opacity-100" : "opacity-0"
          }`}
          style={{
            transform: `translateY(${highlightY}px)`,
          }}
        />

        {options.map((option, i) => (
          <li
            key={option.value}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            id={`${id}-opt-${i}`}
            role="option"
            aria-selected={i === cur}
            onMouseEnter={() => setFocus(i)}
            onClick={() => pick(i)}
            className={`relative flex h-8 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 whitespace-nowrap [transition:opacity_.3s,translate_.4s_cubic-bezier(.22,1,.36,1),color_.2s] motion-reduce:transition-none ${
              open ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
            } ${i === cur ? "font-medium text-[#111]" : i === focus ? "text-[#111]" : "text-[#555]"}`}
            style={{
              transitionDelay: open ? `${i * 40}ms` : "0ms",
            }}
          >
            {option.label}
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="#111"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={20}
              aria-hidden
              className="size-4 [transition:stroke-dashoffset_.4s_.1s_cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
              style={{
                strokeDashoffset: i === cur ? 0 : 20,
              }}
            >
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}

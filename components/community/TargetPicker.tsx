"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/community/draft";

export type Picked = {
  type: "builtin" | "community";
  id: string;
  name: string;
};
type Found = Picked & { category: string; href: string };

const INPUT =
  "w-full rounded-xl bg-white px-3 py-2.5 text-sm outline-none transition focus:border-zinc-900";

/** Search box for "which animation did you improve?". Shows our animations and published community ones. */
export default function TargetPicker({
  value,
  onChange,
}: {
  value: Picked | null;
  onChange: (value: Picked | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; items: Found[] } | null>(
    null,
  );
  const q = query.trim();

  useEffect(() => {
    if (q.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const { data } = await api<{ targets: Found[] }>(
        `/api/contributions/targets?q=${encodeURIComponent(q)}`,
      );
      if (!cancelled) setFound({ query: q, items: data.targets ?? [] });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [q]);

  if (value) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl bg-zinc-50 px-3 py-2.5 text-sm">
        <span>
          <span className="text-zinc-500">Improving </span>
          <span className="font-medium">{value.name}</span>
        </span>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="text-xs text-zinc-500 underline"
        >
          Change
        </button>
      </div>
    );
  }

  const items =
    found && found.query === q && q.length >= 2 ? found.items : null;
  return (
    <div>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search for the animation you improved"
        className={INPUT}
        aria-label="Animation you improved"
      />
      {items ? (
        items.length ? (
          <ul className="mt-2 divide-y divide-zinc-100 overflow-hidden rounded-xl bg-white">
            {items.map((item) => (
              <li
                key={`${item.type}:${item.id}`}
                className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
              >
                <button
                  type="button"
                  onClick={() =>
                    onChange({ type: item.type, id: item.id, name: item.name })
                  }
                  className="min-w-0 flex-1 text-left hover:underline"
                >
                  {item.name}
                  <span className="ml-2 text-xs text-zinc-500">
                    {item.type === "builtin" ? "animAte" : "community"} ·{" "}
                    {item.category}
                  </span>
                </button>
                <Link
                  href={item.href}
                  target="_blank"
                  className="shrink-0 text-xs text-zinc-500 underline"
                >
                  View
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-zinc-500">
            Nothing found. If it&rsquo;s a different animation, choose &ldquo;A
            new animation&rdquo; above.
          </p>
        )
      ) : null}
    </div>
  );
}

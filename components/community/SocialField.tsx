"use client";

import { useEffect, useState } from "react";
import { parseHandle, platformLabel, profileUrl, type Platform } from "@/lib/community/socials";

type Server = { value: string; ok: boolean; error?: string; handle?: string | null; verified?: boolean; avatar?: string };

/** What the form needs to know about a box: can the form be sent? */
export type SocialStatus = "empty" | "checking" | "ok" | "bad";

const INPUT = "w-full rounded-xl border bg-white px-3 py-2.5 text-sm outline-none transition focus:border-zinc-900";
const PLACEHOLDER = { github: "username or github.com/username", twitter: "@handle or x.com/handle" } as const;

/**
 * A GitHub or X box. It accepts a username or a whole link, shows what it understood,
 * and (for GitHub) checks the account really exists before the person can continue.
 */
export default function SocialField({ platform, value, onChange, onStatus }: { platform: Platform; value: string; onChange: (value: string) => void; onStatus: (status: SocialStatus) => void }) {
  const [server, setServer] = useState<Server | null>(null);
  const label = platformLabel(platform);

  // Typing rules are checked instantly in the browser; no waiting, no network.
  const local = parseHandle(platform, value);
  const typed = value.trim();
  const needsServer = local.ok && Boolean(local.handle);
  const current = server && server.value === typed ? server : null;

  // The server check runs half a second after the person stops typing.
  useEffect(() => {
    if (!needsServer) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/social/check?platform=${platform}&value=${encodeURIComponent(typed)}`, { cache: "no-store" });
        const data = (await response.json()) as Omit<Server, "value">;
        if (!cancelled) setServer({ value: typed, ...data });
      } catch {
        if (!cancelled) setServer({ value: typed, ok: false, error: "No connection. Check your internet and try again." });
      }
    }, 500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [needsServer, platform, typed]);

  const status: SocialStatus = !typed ? "empty" : !local.ok ? "bad" : !current ? "checking" : current.ok ? "ok" : "bad";
  useEffect(() => onStatus(status), [status, onStatus]);

  const message = !local.ok ? local.error : current && !current.ok ? current.error : null;
  const handle = current?.ok ? current.handle : null;

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium">
        {label} <span className="font-normal text-zinc-500">(optional)</span>
      </label>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={PLACEHOLDER[platform]}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-invalid={status === "bad"}
        className={`${INPUT} ${status === "bad" ? "border-red-400" : "border-zinc-200"}`}
      />
      <div className="min-h-5 text-xs" aria-live="polite">
        {status === "checking" ? <p className="text-zinc-500">Checking…</p> : null}
        {message ? <p role="alert" className="text-red-600">{message}</p> : null}
        {status === "ok" && handle ? (
          <p className="flex items-center gap-2 text-zinc-600">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {current?.avatar ? <img src={current.avatar} alt="" width={18} height={18} className="size-[18px] rounded-full" /> : null}
            <span>
              {platform === "github" ? "Found " : "We'll use "}
              <a href={profileUrl(platform, handle)} target="_blank" rel="noopener noreferrer" className="font-medium underline">
                {platform === "github" ? `github.com/${handle}` : `@${handle}`}
              </a>
              {platform === "twitter" ? <span className="text-zinc-500"> · we can&rsquo;t check X automatically, so open the link to make sure it&rsquo;s yours</span> : null}
            </span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

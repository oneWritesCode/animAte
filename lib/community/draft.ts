import { useMemo, useSyncExternalStore } from "react";
import type { PlaygroundFile } from "@/lib/playground/protocol";

/** The playground hands its code to the /submit page through sessionStorage (it stays in this browser tab only). */
const DRAFT_KEY = "animate:draft";

export function saveDraft(files: PlaygroundFile[]) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ files }));
  } catch {
    // Private mode or full storage: the submit page will just ask the person to go back to the playground.
  }
}

function readRaw(): string | null {
  try {
    return sessionStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

/**
 * The saved code: `undefined` while the page is still loading (the server can't see sessionStorage),
 * then the files, or `null` when there is nothing saved.
 */
export function useDraft(): PlaygroundFile[] | null | undefined {
  const raw = useSyncExternalStore(
    () => () => {}, // sessionStorage never changes under us while this page is open
    readRaw,
    () => undefined,
  );
  return useMemo(() => {
    if (raw === undefined) return undefined;
    try {
      const files = raw ? (JSON.parse(raw) as { files?: PlaygroundFile[] }).files : null;
      return Array.isArray(files) && files.length > 0 ? files : null;
    } catch {
      return null;
    }
  }, [raw]);
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // nothing to clean
  }
}

/** POST/GET JSON and return { ok, data }. Network errors become a readable message. */
export async function api<T = Record<string, unknown>>(url: string, body?: unknown): Promise<{ ok: boolean; data: T & { error?: string } }> {
  try {
    const response = await fetch(url, body === undefined ? { cache: "no-store" } : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { ok: response.ok, data: (await response.json().catch(() => ({}))) as T & { error?: string } };
  } catch {
    return { ok: false, data: { error: "No connection. Check your internet and try again." } as T & { error?: string } };
  }
}

/* ---------------------------- "improve this one" ---------------------------- */

/** Which animation the person wants to improve, remembered while they write the code in the playground. */
const TARGET_KEY = "animate:target";
export type SavedTarget = { type: "builtin" | "community"; id: string; name: string };

export function saveTarget(target: SavedTarget) {
  try {
    sessionStorage.setItem(TARGET_KEY, JSON.stringify(target));
  } catch {
    // Without storage the form simply starts with nothing selected.
  }
}

function readTarget(): string | null {
  try {
    return sessionStorage.getItem(TARGET_KEY);
  } catch {
    return null;
  }
}

/** `undefined` while loading, then the saved animation or `null`. */
export function useSavedTarget(): SavedTarget | null | undefined {
  const raw = useSyncExternalStore(() => () => {}, readTarget, () => undefined);
  return useMemo(() => {
    if (raw === undefined) return undefined;
    try {
      const value = raw ? (JSON.parse(raw) as SavedTarget) : null;
      return value?.id && value?.name ? value : null;
    } catch {
      return null;
    }
  }, [raw]);
}

export function clearTarget() {
  try {
    sessionStorage.removeItem(TARGET_KEY);
  } catch {
    // nothing to clean
  }
}

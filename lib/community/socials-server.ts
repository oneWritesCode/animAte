import { parseHandle, platformLabel, type Platform } from "./socials";

/* -------------------------------------------------------------------------- */
/*  Server-side checks that a handle really exists.                             */
/*                                                                              */
/*  GitHub has a free public API, so we can know for sure.                      */
/*  X has no free way to look a handle up, so for X we check the format only    */
/*  and the form shows a "check your profile" link for the person to confirm.   */
/* -------------------------------------------------------------------------- */

export type SocialResult =
  | { ok: true; handle: string | null; url: string | null; verified: boolean; avatar?: string; fromLink: boolean }
  | { ok: false; error: string };

type GithubLookup = { status: "found"; login: string; avatar: string; isUser: boolean } | { status: "missing" } | { status: "unavailable" };

async function lookupGithub(handle: string): Promise<GithubLookup> {
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(handle)}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "animate-site",
        // A token lifts the limit from 60 to 5000 lookups an hour. Optional, but worth it on a live site.
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (response.status === 404) return { status: "missing" };
    if (!response.ok) return { status: "unavailable" }; // rate limit or GitHub trouble
    const data = (await response.json()) as { login?: string; avatar_url?: string; type?: string };
    if (!data.login) return { status: "unavailable" };
    return { status: "found", login: data.login, avatar: data.avatar_url ?? "", isUser: data.type === "User" };
  } catch {
    return { status: "unavailable" };
  }
}

/** Parse what the person typed, then (for GitHub) make sure the account is real. */
export async function checkSocial(platform: Platform, input: string): Promise<SocialResult> {
  const parsed = parseHandle(platform, input);
  if (!parsed.ok) return parsed;
  if (!parsed.handle) return { ok: true, handle: null, url: null, verified: false, fromLink: false };

  if (platform === "twitter") return { ok: true, handle: parsed.handle, url: parsed.url, verified: false, fromLink: parsed.fromLink };

  const found = await lookupGithub(parsed.handle);
  if (found.status === "missing") {
    return { ok: false, error: `We couldn't find "${parsed.handle}" on ${platformLabel(platform)}. Check the spelling, or leave it empty.` };
  }
  if (found.status === "unavailable") {
    return { ok: false, error: "We couldn't reach GitHub to check that username. Please try again in a minute, or leave it empty." };
  }
  if (!found.isUser) return { ok: false, error: `"${found.login}" is an organisation. Enter your own GitHub username.` };

  // GitHub returns the exact capital letters, so store that spelling.
  return { ok: true, handle: found.login, url: parsed.url?.replace(parsed.handle, found.login) ?? null, verified: true, avatar: found.avatar, fromLink: parsed.fromLink };
}

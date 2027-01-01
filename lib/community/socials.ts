/* -------------------------------------------------------------------------- */
/*  Turning what a person typed into a clean GitHub / X handle.                 */
/*  Pure functions, so the browser (live hints) and the server (final check)    */
/*  run exactly the same rules.                                                 */
/* -------------------------------------------------------------------------- */

export type Platform = "github" | "twitter";

export type ParsedHandle =
  | { ok: true; handle: string | null; url: string | null; fromLink: boolean }
  | { ok: false; error: string };

const PLATFORM = {
  github: {
    label: "GitHub",
    hosts: ["github.com"],
    // 1-39 letters, digits or single hyphens; no hyphen at the start or end.
    handle: /^(?!-)(?!.*--)[A-Za-z0-9-]{1,39}(?<!-)$/,
    // First path pieces that are GitHub pages, not people.
    reserved: new Set([
      "orgs", "settings", "topics", "marketplace", "features", "pricing", "about", "login", "join", "explore",
      "sponsors", "notifications", "new", "search", "pulls", "issues", "codespaces", "collections", "trending",
      "enterprise", "contact", "security", "apps", "organizations", "readme", "site", "pages", "events",
    ]),
    url: (handle: string) => `https://github.com/${handle}`,
    handleError: "A GitHub username has 1-39 letters, numbers or single hyphens, and can't start or end with a hyphen.",
  },
  twitter: {
    label: "X (Twitter)",
    hosts: ["x.com", "twitter.com"],
    handle: /^[A-Za-z0-9_]{1,15}$/,
    reserved: new Set([
      "home", "i", "intent", "share", "search", "explore", "settings", "messages", "notifications", "hashtag",
      "login", "signup", "compose", "tos", "privacy", "about", "jobs", "download", "account",
    ]),
    url: (handle: string) => `https://x.com/${handle}`,
    handleError: "An X handle has 1-15 letters, numbers or underscores.",
  },
} as const;

export const platformLabel = (platform: Platform) => PLATFORM[platform].label;
export const profileUrl = (platform: Platform, handle: string) => PLATFORM[platform].url(handle);

/**
 * Accepts "triordeep", "@triordeep", "github.com/triordeep" or "https://github.com/triordeep/repo?tab=x"
 * and returns just the handle. Rejects links to other sites, email addresses and pages that are not a profile.
 * An empty input is fine: both socials are optional.
 */
export function parseHandle(platform: Platform, input: string): ParsedHandle {
  const rule = PLATFORM[platform];
  const raw = input.trim();
  if (!raw) return { ok: true, handle: null, url: null, fromLink: false };

  // "name@gmail.com": an email, not a handle.
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) return { ok: false, error: `That looks like an email address. Enter your ${rule.label} username instead.` };
  if (/\s/.test(raw)) return { ok: false, error: `A ${rule.label} username has no spaces.` };

  // Usernames never contain "." or "/", so those mean the person pasted a link.
  const isLink = /[./]/.test(raw);
  let candidate = raw;

  if (isLink) {
    let url: URL;
    try {
      url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
    } catch {
      return { ok: false, error: `That link doesn't look right. Paste your ${rule.label} profile link or just your username.` };
    }
    const host = url.hostname.toLowerCase().replace(/^(www|m|mobile)\./, "");
    if (!(rule.hosts as readonly string[]).includes(host)) {
      return { ok: false, error: `That's a link to ${host}, not ${rule.label}. Paste your ${rule.label} profile link or just your username.` };
    }
    const first = url.pathname.split("/").filter(Boolean)[0];
    if (!first) return { ok: false, error: `That link has no username in it. It should look like ${rule.url("yourname")}.` };
    candidate = decodeURIComponent(first);
  }

  candidate = candidate.replace(/^@+/, "");
  if ((rule.reserved as Set<string>).has(candidate.toLowerCase())) {
    return { ok: false, error: `"${candidate}" is a ${rule.label} page, not a profile. Paste the link to your own profile.` };
  }
  if (!rule.handle.test(candidate)) return { ok: false, error: rule.handleError };

  return { ok: true, handle: candidate, url: rule.url(candidate), fromLink: isLink };
}

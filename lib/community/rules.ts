import { allAnimations } from "@/lib/animations";
import { animationPath } from "@/lib/site";
import { prisma } from "@/lib/prisma";
import type { PlaygroundFile } from "@/lib/playground/protocol";

/* -------------------------------------------------------------------------- */
/*  The rules for a submission: names, limits and what the code may import.     */
/* -------------------------------------------------------------------------- */

export const CATEGORIES = ["entrance", "attention", "hover", "loaders", "text", "background"] as const;
export const LIMITS = {
  nameMin: 3,
  nameMax: 40,
  descriptionMin: 10,
  descriptionMax: 300,
  messageMin: 10,
  messageMax: 300,
  maxTags: 6,
  maxFiles: 6,
  maxFileBytes: 60_000,
  maxTotalBytes: 120_000,
  maxPendingPerPerson: 5,
};

/** "Fade In-Up!" and "fade in up" give the same key, so they count as the same name. */
export const nameKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

export const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/* ------------------------------- name check -------------------------------- */

const builtIn = allAnimations.map((item) => ({ name: item.name, key: nameKey(item.name), href: animationPath(item) }));

/** Our own animations, by id, so an improvement can point at one. */
export const findBuiltIn = (id: string) => allAnimations.find((item) => item.id === id);

export type Target = { type: "builtin" | "community"; id: string; name: string; category: string; href: string };

/** Animations a person can improve: ours and published community ones. Used by the "which one?" search box. */
export async function searchTargets(query: string, limit = 8): Promise<Target[]> {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const key = nameKey(q);

  const builtin: Target[] = allAnimations
    .filter((item) => item.name.toLowerCase().includes(q) || nameKey(item.name).includes(key) || item.tags.some((tag) => tag.toLowerCase().includes(q)))
    .slice(0, limit)
    .map((item) => ({ type: "builtin", id: item.id, name: item.name, category: item.category, href: animationPath(item) }));

  const community = await prisma.communityAnimation.findMany({
    where: { status: "PUBLISHED", builtInId: null, OR: [{ nameKey: { contains: key } }, { name: { contains: q, mode: "insensitive" } }] },
    take: limit,
    select: { slug: true, name: true, category: true },
  });

  return [
    ...community.map((item): Target => ({ type: "community", id: item.slug, name: item.name, category: item.category, href: `/contribution/${item.slug}` })),
    ...builtin,
  ].slice(0, limit);
}

export type NameCheck = {
  available: boolean;
  /** Why it is not available: an animation of ours, or one a community member already posted. */
  taken?: "library" | "community";
  similar: { name: string; href?: string }[];
};

export async function checkName(name: string): Promise<NameCheck> {
  const key = nameKey(name);
  if (key.length < 2) return { available: true, similar: [] };

  // Community names are few, so load them and compare in memory (both directions: "fade" in "fadein" and back).
  const community = await prisma.communityAnimation.findMany({
    where: { status: { not: "REJECTED" }, builtInId: null },
    select: { name: true, nameKey: true, slug: true, status: true },
    take: 1000,
  });
  const communityMatches = community.filter((item) => item.nameKey.includes(key) || (item.nameKey.length >= 4 && key.includes(item.nameKey)));

  const libraryMatches = builtIn.filter((item) => item.key.includes(key) || (item.key.length >= 4 && key.includes(item.key)));

  const exactLibrary = builtIn.some((item) => item.key === key);
  const exactCommunity = communityMatches.some((item) => item.nameKey === key);

  const similar = [
    ...libraryMatches.map((item) => ({ name: item.name, href: item.href })),
    // A name that is still waiting for review is shown without a link, because it has no public page yet.
    ...communityMatches.map((item) => ({ name: item.name, href: item.status === "PUBLISHED" ? `/contribution/${item.slug}` : undefined })),
  ].slice(0, 6);

  return {
    available: !exactLibrary && !exactCommunity,
    taken: exactLibrary ? "library" : exactCommunity ? "community" : undefined,
    similar,
  };
}

/* ---------------------------------- code ----------------------------------- */

// Same list the playground preview can run (see lib/playground/runtime-entry.ts).
const ALLOWED_PACKAGES = ["react", "react-dom", "gsap", "framer-motion"];
const FILE_NAME = /^[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(tsx|ts|jsx|js|css)$/;
const IMPORT_PATTERN = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)|import\(\s*['"]([^'"]+)['"]\s*\)/g;

export type CodeCheck = { ok: true; files: PlaygroundFile[]; dependencies: string[] } | { ok: false; error: string };

export function checkFiles(input: unknown): CodeCheck {
  if (!Array.isArray(input) || input.length === 0) return { ok: false, error: "Add at least one file." };
  if (input.length > LIMITS.maxFiles) return { ok: false, error: `Use at most ${LIMITS.maxFiles} files.` };

  const files: PlaygroundFile[] = [];
  let total = 0;
  for (const entry of input) {
    const name = typeof entry?.name === "string" ? entry.name : "";
    const code = typeof entry?.code === "string" ? entry.code : "";
    if (!FILE_NAME.test(name)) return { ok: false, error: `"${name}" is not a valid file name.` };
    if (files.some((file) => file.name === name)) return { ok: false, error: `"${name}" appears twice.` };
    if (!code.trim()) return { ok: false, error: `"${name}" is empty.` };
    const bytes = Buffer.byteLength(code);
    total += bytes;
    if (bytes > LIMITS.maxFileBytes) return { ok: false, error: `"${name}" is too big (limit ${LIMITS.maxFileBytes / 1000} KB).` };
    files.push({ name, code });
  }
  if (total > LIMITS.maxTotalBytes) return { ok: false, error: "The code is too big in total." };
  if (!files.some((file) => file.name === "index.tsx")) return { ok: false, error: "The main file must be called index.tsx." };

  // Only packages the preview can run (and our install command can name).
  const dependencies = new Set<string>();
  for (const file of files.filter((item) => !item.name.endsWith(".css"))) {
    for (const match of file.code.matchAll(IMPORT_PATTERN)) {
      const target = match[1] ?? match[2] ?? match[3] ?? match[4];
      if (!target || target.startsWith(".")) continue;
      const root = target.startsWith("@") ? target.split("/").slice(0, 2).join("/") : target.split("/")[0];
      if (!ALLOWED_PACKAGES.includes(root)) {
        return { ok: false, error: `"${root}" isn't supported yet. You can import react, gsap and framer-motion.` };
      }
      if (root !== "react" && root !== "react-dom") dependencies.add(root);
    }
  }
  return { ok: true, files, dependencies: [...dependencies].sort() };
}

/** Lowercase tags like "spring" or "hover-card". */
export function cleanTags(input: unknown): string[] {
  const raw = Array.isArray(input) ? input : typeof input === "string" ? input.split(",") : [];
  const tags = raw
    .map((tag) => String(tag).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""))
    .filter((tag) => tag.length >= 2 && tag.length <= 20);
  return [...new Set(tags)].slice(0, LIMITS.maxTags);
}

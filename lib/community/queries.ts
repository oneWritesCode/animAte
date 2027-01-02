import { io } from "next/cache";
import { allAnimations } from "@/lib/animations";
import { animationPath } from "@/lib/site";
import { prisma } from "@/lib/prisma";
import type { PlaygroundFile } from "@/lib/playground/protocol";

/** Reads for the public pages. Only approved versions of published animations are ever shown. */

const AUTHOR = { id: true, name: true, github: true, twitter: true } as const;

export const asFiles = (json: unknown) => json as PlaygroundFile[];

/** Our built-in animation an improvement belongs to, for the title and the link back. */
export function builtInInfo(builtInId: string | null) {
  const item = builtInId
    ? allAnimations.find((entry) => entry.id === builtInId)
    : undefined;
  return item ? { name: item.name, href: animationPath(item) } : null;
}

export async function getPublishedAnimation(
  slug: string,
  options?: { includeAll?: boolean },
) {
  await io();
  const animation = await prisma.communityAnimation.findUnique({
    where: { slug },
    include: {
      createdBy: { select: AUTHOR },
      versions: {
        ...(options?.includeAll ? {} : { where: { status: "APPROVED" } }),
        orderBy: { number: "desc" },
        include: { author: { select: AUTHOR } },
      },
    },
  });
  if (
    !animation ||
    (!options?.includeAll && animation.status !== "PUBLISHED") ||
    animation.versions.length === 0
  )
    return null;
  return animation;
}

export type ContributionCard = {
  slug: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  /** Set when this is a history of improvements to one of our animations. */
  improves: { name: string; href: string } | null;
  versions: number;
  contributors: string[];
  updatedAt: Date;
  /** Every shown version, newest first, for the card's version picker and the contributor stats. */
  history: {
    number: number;
    message: string;
    createdAt: Date;
    author: {
      id: string;
      name: string | null;
      github: string | null;
      twitter: string | null;
    };
  }[];
  createdById: string;
};

/** Everything public in /contribution: new animations and improvement histories, newest activity first. */
export async function listContributions(options?: {
  includeAll?: boolean;
}): Promise<ContributionCard[]> {
  await io();
  const rows = await prisma.communityAnimation.findMany({
    ...(options?.includeAll ? {} : { where: { status: "PUBLISHED" } }),
    take: 300,
    select: {
      slug: true,
      name: true,
      category: true,
      description: true,
      tags: true,
      builtInId: true,
      createdById: true,
      versions: {
        ...(options?.includeAll ? {} : { where: { status: "APPROVED" } }),
        orderBy: { number: "desc" },
        select: {
          number: true,
          message: true,
          createdAt: true,
          author: { select: AUTHOR },
        },
      },
    },
  });

  return rows
    .filter((row) => row.versions.length > 0)
    .map((row) => ({
      slug: row.slug,
      name: row.name,
      category: row.category,
      description: row.description,
      tags: row.tags,
      improves: builtInInfo(row.builtInId),
      versions: row.versions.length,
      contributors: [
        ...new Set(
          row.versions.map((version) => version.author.name ?? "Anonymous"),
        ),
      ],
      updatedAt: row.versions[0].createdAt,
      history: row.versions,
      createdById: row.createdById,
    }))
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

export type ContributorSummary = {
  id: string;
  name: string;
  github: string | null;
  twitter: string | null;
  /** Animations they posted from scratch. */
  posted: number;
  /** Other people's animations (or ours) they sent a version for. */
  improved: number;
  versions: number;
};

/** Everyone with a shown version, most versions first. Worked out from the list, so no extra query. */
export function summarizeContributors(
  cards: ContributionCard[],
): ContributorSummary[] {
  const people = new Map<string, ContributorSummary>();
  const touched = new Set<string>(); // "person|slug", so each animation counts once per person
  for (const card of cards) {
    for (const { author } of card.history) {
      let person = people.get(author.id);
      if (!person) {
        person = {
          id: author.id,
          name: author.name ?? "Anonymous",
          github: author.github,
          twitter: author.twitter,
          posted: 0,
          improved: 0,
          versions: 0,
        };
        people.set(author.id, person);
      }
      person.versions += 1;
      const key = `${author.id}|${card.slug}`;
      if (touched.has(key)) continue;
      touched.add(key);
      if (!card.improves && card.createdById === author.id) person.posted += 1;
      else person.improved += 1;
    }
  }
  return [...people.values()].sort(
    (a, b) => b.versions - a.versions || b.posted - a.posted,
  );
}

/** Waiting submissions, oldest first (for the admin queue). */
export function listPending() {
  return prisma.animationVersion.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    include: {
      animation: {
        select: { name: true, slug: true, category: true, builtInId: true },
      },
      author: {
        select: { name: true, email: true, github: true, twitter: true },
      },
      parent: { select: { number: true, files: true } },
    },
  });
}

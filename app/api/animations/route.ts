import { NextResponse } from "next/server";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getContributor } from "@/lib/community/auth";
import { sendAdminReviewEmail, sendReceivedEmail } from "@/lib/community/email";
import { asString, fail, readJson } from "@/lib/community/http";
import {
  CATEGORIES,
  LIMITS,
  checkFiles,
  checkName,
  cleanTags,
  findBuiltIn,
  nameKey,
  slugify,
} from "@/lib/community/rules";

type Contributor = NonNullable<Awaited<ReturnType<typeof getContributor>>>;
type Files = { name: string; code: string }[];
type Code = { files: Files; dependencies: string[] };

/** Stands for a mistake the person can fix; becomes a normal error message. */
class Refused extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

/**
 * Send in code for review. Two kinds (body.mode):
 *  - "new":     a separate animation of its own, with a name, category, tags and description.
 *  - "improve": a new version of an animation that already exists (ours or a community one).
 *               It joins that animation's history and needs no name or tags.
 * Nothing is public until you approve it.
 */
export async function POST(request: Request) {
  const contributor = await getContributor();
  if (!contributor) return fail("Please log in first.", 401);
  if (!contributor.name)
    return fail("Add your name to your profile first.", 403);

  const body = await readJson(request);
  if (!body) return fail("Send the animation as JSON.");
  if (body.acceptedLicense !== true)
    return fail(
      "Please confirm the animation is yours to share under the MIT license.",
    );

  const code = checkFiles(body.files);
  if (!code.ok) return fail(code.error);

  const waiting = await prisma.animationVersion.count({
    where: { authorId: contributor.id, status: "PENDING" },
  });
  if (waiting >= LIMITS.maxPendingPerPerson)
    return fail(
      "You already have several submissions waiting for review. Please wait for those first.",
      429,
    );

  try {
    const result =
      body.mode === "improve"
        ? await submitImprovement(contributor, body, code)
        : await submitNew(contributor, body, code);

    // Both emails are nice to have. A mail problem must not undo a saved submission.
    await Promise.allSettled([
      sendReceivedEmail(contributor.email, contributor.name, result.name),
      sendAdminReviewEmail({
        kind: result.kind,
        animationName: result.name,
        improves: result.kind === "improvement" ? result.name : undefined,
        message: result.message,
        authorName: contributor.name,
        authorEmail: contributor.email,
        github: contributor.github,
        twitter: contributor.twitter,
      }),
    ]);
    return NextResponse.json(
      { ok: true, slug: result.slug, kind: result.kind },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Refused) return fail(error.message, error.status);
    // Two people sent the same thing at the same moment: the database's unique keys say no to the second.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return fail(
        "Someone submitted at the same moment. Please try again.",
        409,
      );
    }
    throw error;
  }
}

/* ------------------------------- a new animation --------------------------- */

async function submitNew(
  contributor: Contributor,
  body: Record<string, unknown>,
  code: Code,
) {
  const name = asString(body.name, 100).replace(/\s+/g, " ");
  const description = asString(body.description, 1000);
  const category = asString(body.category, 20);
  const tags = cleanTags(body.tags);

  if (name.length < LIMITS.nameMin || name.length > LIMITS.nameMax)
    throw new Refused(
      `The name needs ${LIMITS.nameMin}-${LIMITS.nameMax} characters.`,
    );
  if (nameKey(name).length < 3)
    throw new Refused("The name needs some letters or numbers.");
  if (
    description.length < LIMITS.descriptionMin ||
    description.length > LIMITS.descriptionMax
  ) {
    throw new Refused(
      `The description needs ${LIMITS.descriptionMin}-${LIMITS.descriptionMax} characters.`,
    );
  }
  if (!(CATEGORIES as readonly string[]).includes(category))
    throw new Refused("Pick a category.");

  const check = await checkName(name);
  if (!check.available) {
    throw new Refused(
      check.taken === "library"
        ? 'An animation with this name is already in the library. Use another name, or choose "Improve an existing animation" instead.'
        : "Someone already posted an animation with this name. Use another name, or improve theirs instead.",
      409,
    );
  }

  const animation = await prisma.communityAnimation.create({
    data: {
      name,
      nameKey: nameKey(name),
      slug: slugify(name),
      category,
      tags,
      description,
      createdById: contributor.id,
      versions: {
        create: {
          number: 1,
          message: "First version",
          files: code.files,
          dependencies: code.dependencies,
          authorId: contributor.id,
        },
      },
    },
  });
  return {
    kind: "new" as const,
    name,
    slug: animation.slug,
    message: description,
  };
}

/* ------------------------------ an improvement ----------------------------- */

async function submitImprovement(
  contributor: Contributor,
  body: Record<string, unknown>,
  code: Code,
) {
  const target = body.target as { type?: string; id?: string } | undefined;
  const targetId = asString(target?.id, 120);
  const message = asString(body.message, 1000);
  if (!targetId || (target?.type !== "builtin" && target?.type !== "community"))
    throw new Refused("Pick the animation you improved.");
  if (
    message.length < LIMITS.messageMin ||
    message.length > LIMITS.messageMax
  ) {
    throw new Refused(
      `Describe what you changed in ${LIMITS.messageMin}-${LIMITS.messageMax} characters.`,
    );
  }

  // Find (or, for one of our own animations, start) the history this version joins.
  let repo: { id: string; name: string; slug: string } | null;
  if (target.type === "builtin") {
    const original = findBuiltIn(targetId);
    if (!original)
      throw new Refused(
        "We couldn't find that animation. Pick it from the list.",
        404,
      );
    repo = await prisma.communityAnimation.findUnique({
      where: { builtInId: original.id },
      select: { id: true, name: true, slug: true },
    });
    if (!repo) {
      // First ever improvement of this one: the history starts here. The original stays in our code.
      const created = await prisma.communityAnimation.create({
        data: {
          builtInId: original.id,
          name: original.name,
          nameKey: nameKey(original.name),
          slug: `improve-${slugify(original.id)}`,
          category: original.category,
          tags: original.tags,
          description: `Community improvements to ${original.name}.`,
          createdById: contributor.id,
          versions: {
            create: {
              number: 1,
              message,
              files: code.files,
              dependencies: code.dependencies,
              authorId: contributor.id,
            },
          },
        },
      });
      return {
        kind: "improvement" as const,
        name: created.name,
        slug: created.slug,
        message,
      };
    }
  } else {
    repo = await prisma.communityAnimation.findFirst({
      where: { slug: targetId, status: "PUBLISHED", builtInId: null },
      select: { id: true, name: true, slug: true },
    });
    if (!repo)
      throw new Refused(
        "That animation isn't published (any more). Pick another one.",
        404,
      );
  }

  // Add a version on top of the newest approved one.
  await prisma.$transaction(async (tx) => {
    const [last, head] = await Promise.all([
      tx.animationVersion.findFirst({
        where: { animationId: repo.id },
        orderBy: { number: "desc" },
        select: { number: true },
      }),
      tx.animationVersion.findFirst({
        where: { animationId: repo.id, status: "APPROVED" },
        orderBy: { number: "desc" },
        select: { id: true },
      }),
    ]);
    await tx.animationVersion.create({
      data: {
        animationId: repo.id,
        number: (last?.number ?? 0) + 1,
        parentId: head?.id ?? null,
        message,
        files: code.files,
        dependencies: code.dependencies,
        authorId: contributor.id,
      },
    });
  });
  return {
    kind: "improvement" as const,
    name: repo.name,
    slug: repo.slug,
    message,
  };
}

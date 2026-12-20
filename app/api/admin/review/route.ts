import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getContributor, isAdminEmail } from "@/lib/community/auth";
import { sendApprovedEmail, sendRejectedEmail } from "@/lib/community/email";
import { asString, fail, readJson } from "@/lib/community/http";

/** You (an email in ADMIN_EMAILS) approve or reject a waiting version. */
export async function POST(request: Request) {
  const admin = await getContributor();
  if (!admin || !isAdminEmail(admin.email)) return fail("Not allowed.", 403);

  const body = await readJson(request);
  const versionId = asString(body?.versionId, 50);
  const decision = body?.decision;
  const note = asString(body?.note, 500);
  if (!versionId || (decision !== "approve" && decision !== "reject")) return fail("Send versionId and decision.");

  const version = await prisma.animationVersion.findUnique({
    where: { id: versionId },
    include: { animation: true, author: true },
  });
  if (!version) return fail("That version doesn't exist.", 404);
  if (version.status !== "PENDING") return fail("That version was already reviewed.", 409);

  const approved = decision === "approve";
  const animation = version.animation;

  await prisma.$transaction(async (tx) => {
    await tx.animationVersion.update({
      where: { id: version.id },
      data: { status: approved ? "APPROVED" : "REJECTED", reviewNote: note || null, reviewedAt: new Date() },
    });

    if (approved) {
      // The first approved version makes the animation public.
      if (animation.status !== "PUBLISHED") await tx.communityAnimation.update({ where: { id: animation.id }, data: { status: "PUBLISHED" } });
      return;
    }

    // Rejected: if nothing of this animation is public or still waiting, it disappears from the site.
    // Its name and links are freed (so the same name can be sent again), but the record stays for your history.
    if (animation.status === "PUBLISHED") return;
    const stillAlive = await tx.animationVersion.count({ where: { animationId: animation.id, status: { in: ["PENDING", "APPROVED"] } } });
    if (stillAlive === 0) {
      await tx.communityAnimation.update({
        where: { id: animation.id },
        data: { status: "REJECTED", nameKey: `${animation.nameKey}~rejected~${animation.id}`, slug: `${animation.slug}~rejected~${animation.id}`, builtInId: null },
      });
    }
  });

  const authorName = version.author.name ?? "there";
  const send = approved
    ? sendApprovedEmail(version.author.email, authorName, version.animation.name, version.animation.slug)
    : sendRejectedEmail(version.author.email, authorName, version.animation.name, note);
  await send.catch((error) => console.error("[email]", error));

  return NextResponse.json({ ok: true });
}

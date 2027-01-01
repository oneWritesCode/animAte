import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  OTP_MAX_ATTEMPTS,
  otpMatches,
  startSession,
} from "@/lib/community/auth";
import { checkProfile } from "@/lib/community/profile";
import { EMAIL_PATTERN, asString, fail, readJson } from "@/lib/community/http";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return fail("Send the email and code as JSON.");

  const email = asString(body.email, 200).toLowerCase();
  const code = asString(body.code, 10);
  if (!EMAIL_PATTERN.test(email) || !/^\d{6}$/.test(code))
    return fail("Enter the 6-digit code.");

  // The newest code that is still usable.
  const otp = await prisma.emailOtp.findFirst({
    where: { email, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) return fail("That code has expired. Ask for a new one.", 410);
  if (otp.attempts >= OTP_MAX_ATTEMPTS)
    return fail("Too many wrong codes. Ask for a new one.", 429);

  // Count the attempt first, so guessing can't be done in parallel.
  await prisma.emailOtp.update({
    where: { id: otp.id },
    data: { attempts: { increment: 1 } },
  });
  if (!otpMatches(email, code, otp.codeHash)) {
    const left = OTP_MAX_ATTEMPTS - otp.attempts - 1;
    return fail(
      left > 0
        ? `Wrong code. ${left} ${left === 1 ? "try" : "tries"} left.`
        : "Too many wrong codes. Ask for a new one.",
      401,
    );
  }

  // The code is right. Check the profile again on the server (the browser could have sent anything),
  // before using up the code, so a typo in a username doesn't cost the person their code.
  const profile = await checkProfile(body);
  if (!profile.ok)
    return NextResponse.json(
      { error: profile.error, field: profile.field },
      { status: 400 },
    );

  await prisma.emailOtp.update({
    where: { id: otp.id },
    data: { consumedAt: new Date() },
  });
  // Signing in again with new details updates the profile: they just proved the email is theirs.
  const contributor = await prisma.contributor.upsert({
    where: { email },
    update: profile.profile,
    create: { email, ...profile.profile },
  });
  await startSession(contributor);

  return NextResponse.json({ ok: true });
}

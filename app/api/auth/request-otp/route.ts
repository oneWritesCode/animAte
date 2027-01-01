import { prisma } from "@/lib/prisma";
import { createOtp, hashOtp, OTP_VALID_MINUTES } from "@/lib/community/auth";
import { sendOtpEmail } from "@/lib/community/email";
import { checkProfile } from "@/lib/community/profile";
import { EMAIL_PATTERN, asString, clientIp, fail, readJson } from "@/lib/community/http";
import { NextResponse } from "next/server";

const WAIT_SECONDS = 60; // between two codes for the same email
const MAX_PER_EMAIL_PER_HOUR = 6;
const MAX_PER_IP_PER_HOUR = 15;

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return fail("Send the email as JSON.");

  // A hidden field real people never fill in: bots do. Pretend it worked.
  if (asString(body.website)) return NextResponse.json({ ok: true });

  const email = asString(body.email, 200).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) return fail("Enter a valid email address.");

  const ip = clientIp(request);
  const now = Date.now();
  const hourAgo = new Date(now - 3_600_000);

  const [lastForEmail, emailCount, ipCount] = await Promise.all([
    prisma.emailOtp.findFirst({ where: { email }, orderBy: { createdAt: "desc" } }),
    prisma.emailOtp.count({ where: { email, createdAt: { gte: hourAgo } } }),
    ip ? prisma.emailOtp.count({ where: { ip, createdAt: { gte: hourAgo } } }) : Promise.resolve(0),
  ]);

  if (lastForEmail && now - lastForEmail.createdAt.getTime() < WAIT_SECONDS * 1000) {
    const wait = Math.ceil((WAIT_SECONDS * 1000 - (now - lastForEmail.createdAt.getTime())) / 1000);
    return fail(`Please wait ${wait} seconds before asking for another code.`, 429);
  }
  if (emailCount >= MAX_PER_EMAIL_PER_HOUR || ipCount >= MAX_PER_IP_PER_HOUR) {
    return fail("Too many attempts. Try again in an hour.", 429);
  }

  // Check the name and socials before sending anything, so a wrong GitHub name is caught now, not after the code.
  const profile = await checkProfile(body);
  if (!profile.ok) return NextResponse.json({ error: profile.error, field: profile.field }, { status: 400 });

  const { code, expiresAt } = createOtp();
  await prisma.emailOtp.create({ data: { email, codeHash: hashOtp(email, code), expiresAt, ip } });
  // Tidy up: old rows are of no use to anyone.
  await prisma.emailOtp.deleteMany({ where: { createdAt: { lt: new Date(now - 86_400_000) } } });

  try {
    await sendOtpEmail(email, code, OTP_VALID_MINUTES);
  } catch (error) {
    console.error("[otp] email failed", error);
    return fail("We couldn't send the email. Please try again in a moment.", 502);
  }
  return NextResponse.json({ ok: true, profile: profile.profile });
}

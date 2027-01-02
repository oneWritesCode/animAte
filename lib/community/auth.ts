import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

/* -------------------------------------------------------------------------- */
/*  Email codes (OTP) and the login cookie. No passwords, no extra packages.    */
/* -------------------------------------------------------------------------- */

const OTP_MINUTES = 10;
const SESSION_DAYS = 30;
export const OTP_MAX_ATTEMPTS = 5;
export const SESSION_COOKIE = "animate_session";

function secret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 16)
    throw new Error(
      "Set AUTH_SECRET (at least 16 random characters) in your environment.",
    );
  return value;
}

const sign = (text: string) =>
  createHmac("sha256", secret()).update(text).digest("base64url");

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/* ------------------------------ the 6-digit code --------------------------- */

export function createOtp() {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  return { code, expiresAt: new Date(Date.now() + OTP_MINUTES * 60_000) };
}

/** Only this hash is stored. Without AUTH_SECRET a leaked database row is useless. */
export const hashOtp = (email: string, code: string) =>
  sign(`otp:${email}:${code}`);
export const otpMatches = (email: string, code: string, hash: string) =>
  safeEqual(hashOtp(email, code), hash);
export const OTP_VALID_MINUTES = OTP_MINUTES;

/* ------------------------------ the login cookie --------------------------- */

/**
 * Token = base64(payload) + "." + signature. The payload holds who, until when, and the
 * contributor's tokenVersion at login. Bumping tokenVersion in the database (logout, or a ban)
 * makes every token issued before it stop working at once.
 */
function makeToken(contributorId: string, version: number): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: contributorId,
      ver: version,
      exp: Date.now() + SESSION_DAYS * 86_400_000,
    }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function readToken(
  token: string | undefined,
): { sub: string; ver: number } | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !safeEqual(sign(payload), signature))
    return null;
  try {
    const { sub, ver, exp } = JSON.parse(
      Buffer.from(payload, "base64url").toString(),
    ) as { sub: string; ver?: number; exp: number };
    // Tokens from before tokenVersion existed have no `ver`: treat them as version 0.
    return exp > Date.now() ? { sub, ver: ver ?? 0 } : null;
  } catch {
    return null;
  }
}

/** Call from a route handler: logs the person in. */
export async function startSession(contributor: {
  id: string;
  tokenVersion: number;
}) {
  (await cookies()).set(
    SESSION_COOKIE,
    makeToken(contributor.id, contributor.tokenVersion),
    {
      httpOnly: true, // JavaScript on the page can never read it
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DAYS * 86_400,
    },
  );
}

/** Logs out everywhere: bumps tokenVersion so copies of the cookie stop working too. */
export async function endSession() {
  const jar = await cookies();
  const token = readToken(jar.get(SESSION_COOKIE)?.value);
  if (token) {
    await prisma.contributor.updateMany({
      where: { id: token.sub, tokenVersion: token.ver },
      data: { tokenVersion: { increment: 1 } },
    });
  }
  jar.delete(SESSION_COOKIE);
}

/** The logged-in contributor, or null. Works in route handlers and server components. */
export async function getContributor() {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  // readToken checks the expiry with Date.now(), so this must run at request time, never in a prerender.
  await connection();
  const token = readToken(raw);
  if (!token) return null;
  try {
    const contributor = await prisma.contributor.findUnique({
      where: { id: token.sub },
    });
    return contributor && contributor.tokenVersion === token.ver
      ? contributor
      : null;
  } catch (error) {
    // P2022: a column is missing because a migration hasn't run yet. Treat the person as logged out.
    if ((error as { code?: string }).code === "P2022") {
      console.error(
        "[auth] Contributor table is behind the schema. Run `npx prisma migrate deploy`.",
        error,
      );
      return null;
    }
    throw error;
  }
}

/** Admins are the emails listed in ADMIN_EMAILS (comma separated). */
export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export const isAdminEmail = (email: string) =>
  adminEmails().includes(email.toLowerCase());

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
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
  if (!value || value.length < 16) throw new Error("Set AUTH_SECRET (at least 16 random characters) in your environment.");
  return value;
}

const sign = (text: string) => createHmac("sha256", secret()).update(text).digest("base64url");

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
export const hashOtp = (email: string, code: string) => sign(`otp:${email}:${code}`);
export const otpMatches = (email: string, code: string, hash: string) => safeEqual(hashOtp(email, code), hash);
export const OTP_VALID_MINUTES = OTP_MINUTES;

/* ------------------------------ the login cookie --------------------------- */

/** Token = base64(payload) + "." + signature. The payload only holds who and until when. */
function makeToken(contributorId: string): string {
  const payload = Buffer.from(JSON.stringify({ sub: contributorId, exp: Date.now() + SESSION_DAYS * 86_400_000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function readToken(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !safeEqual(sign(payload), signature)) return null;
  try {
    const { sub, exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { sub: string; exp: number };
    return exp > Date.now() ? sub : null;
  } catch {
    return null;
  }
}

/** Call from a route handler: logs the person in. */
export async function startSession(contributorId: string) {
  (await cookies()).set(SESSION_COOKIE, makeToken(contributorId), {
    httpOnly: true, // JavaScript on the page can never read it
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The logged-in contributor, or null. Works in route handlers and server components. */
export async function getContributor() {
  const id = readToken((await cookies()).get(SESSION_COOKIE)?.value);
  return id ? prisma.contributor.findUnique({ where: { id } }) : null;
}

/** Admins are the emails listed in ADMIN_EMAILS (comma separated). */
export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
}

export const isAdminEmail = (email: string) => adminEmails().includes(email.toLowerCase());

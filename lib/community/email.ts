import nodemailer from "nodemailer";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { adminEmails } from "./auth";

/* -------------------------------------------------------------------------- */
/*  Sending email. Pick ONE way with environment variables:                    */
/*   1. Gmail:  GMAIL_USER + GMAIL_APP_PASSWORD  (your own Gmail, no other app)  */
/*   2. Resend: RESEND_API_KEY (+ EMAIL_FROM)    (best once you have a domain)   */
/*   3. Neither: the email is printed in the terminal (handy while developing)   */
/* -------------------------------------------------------------------------- */

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function sendWithGmail(user: string, password: string, to: string, subject: string, html: string, text: string) {
  // Gmail's own mail server. The password is an "app password", never your real Google password.
  const transport = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass: password } });
  await transport.sendMail({ from: process.env.EMAIL_FROM ?? `${SITE_NAME} <${user}>`, to, subject, html, text });
}

async function sendWithResend(key: string, to: string, subject: string, html: string, text: string) {
  const from = process.env.EMAIL_FROM ?? `${SITE_NAME} <onboarding@resend.dev>`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, html, text }),
  });
  if (!response.ok) throw new Error(`Email failed (${response.status}): ${await response.text()}`);
}

async function send(to: string, subject: string, html: string, text: string) {
  const gmailUser = process.env.GMAIL_USER;
  const gmailPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, ""); // Google shows it with spaces
  if (gmailUser && gmailPassword) return sendWithGmail(gmailUser, gmailPassword, to, subject, html, text);

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) return sendWithResend(resendKey, to, subject, html, text);

  console.log(`\n[email to ${to}] ${subject}\n${text}\n`);
}

/** One simple, readable layout for every email. `body` must already be safe HTML. */
function layout(heading: string, body: string) {
  return `<div style="font-family:Arial,sans-serif;background:#FDF5F5;padding:32px">
  <div style="max-width:480px;margin:auto;background:#fff;border-radius:16px;padding:28px;color:#2D1810">
    <p style="margin:0 0 4px;font-size:13px;color:#C47870">${SITE_NAME}</p>
    <h1 style="margin:0 0 16px;font-size:20px">${escapeHtml(heading)}</h1>
    ${body}
  </div></div>`;
}

const button = (href: string, label: string) =>
  `<p><a href="${href}" style="display:inline-block;background:#000;color:#fff;padding:10px 18px;border-radius:12px;text-decoration:none;font-size:14px">${escapeHtml(label)}</a></p>`;

export function sendOtpEmail(to: string, code: string, minutes: number) {
  const html = layout(
    "Your login code",
    `<p style="font-size:32px;letter-spacing:8px;font-weight:700;margin:16px 0">${code}</p>
     <p style="font-size:14px;color:#6b5b55">It works for ${minutes} minutes. If you didn't ask for it, ignore this email.</p>`,
  );
  return send(to, `${code} is your ${SITE_NAME} code`, html, `Your ${SITE_NAME} code is ${code}. It works for ${minutes} minutes.`);
}

export function sendReceivedEmail(to: string, name: string, animationName: string) {
  const html = layout(
    "We got your animation",
    `<p style="font-size:14px">Hi ${escapeHtml(name)}, thanks for posting <b>${escapeHtml(animationName)}</b>. We review every animation before it goes live, and we'll email you as soon as we have.</p>`,
  );
  return send(to, `We received ${animationName}`, html, `Hi ${name}, thanks for posting ${animationName}. We'll email you after the review.`);
}

export function sendApprovedEmail(to: string, name: string, animationName: string, slug: string) {
  const url = `${SITE_URL}/contribution/${slug}`;
  const html = layout(
    "Your animation is live 🎉",
    `<p style="font-size:14px">Hi ${escapeHtml(name)}, <b>${escapeHtml(animationName)}</b> is now on ${SITE_NAME} with your name on it. Share it:</p>${button(url, "See it live")}`,
  );
  return send(to, `${animationName} is live`, html, `Hi ${name}, ${animationName} is live: ${url}`);
}

export function sendRejectedEmail(to: string, name: string, animationName: string, note: string) {
  const html = layout(
    "About your animation",
    `<p style="font-size:14px">Hi ${escapeHtml(name)}, we couldn't publish <b>${escapeHtml(animationName)}</b> this time.</p>
     ${note ? `<p style="font-size:14px;background:#FDF5F5;border-radius:10px;padding:12px">${escapeHtml(note)}</p>` : ""}
     <p style="font-size:14px">You are welcome to improve it and post it again.</p>`,
  );
  return send(to, `About ${animationName}`, html, `Hi ${name}, we couldn't publish ${animationName}. ${note}`);
}

/** Tells you (everyone in ADMIN_EMAILS) that something is waiting for review. */
export async function sendAdminReviewEmail(info: {
  kind: "new" | "improvement";
  animationName: string;
  improves?: string; // the animation it improves, for improvements
  message: string;
  authorName: string;
  authorEmail: string;
  github: string | null;
  twitter: string | null;
}) {
  const admins = adminEmails();
  if (!admins.length) return;

  const reviewUrl = `${SITE_URL}/admin/submissions`;
  const what = info.kind === "new" ? "a new animation" : `an improvement to ${info.improves ?? info.animationName}`;
  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#6b5b55;font-size:13px">${label}</td><td style="padding:4px 0;font-size:14px">${value}</td></tr>`;
  const html = layout(
    "New submission to review",
    `<p style="font-size:14px"><b>${escapeHtml(info.authorName)}</b> sent ${escapeHtml(what)}.</p>
     <table style="border-collapse:collapse;margin:8px 0 16px">
       ${row("Animation", escapeHtml(info.animationName))}
       ${row("Type", info.kind === "new" ? "New animation" : "Improvement")}
       ${row("About it", escapeHtml(info.message))}
       ${row("Email", escapeHtml(info.authorEmail))}
       ${info.github ? row("GitHub", `<a href="https://github.com/${encodeURIComponent(info.github)}">${escapeHtml(info.github)}</a>`) : ""}
       ${info.twitter ? row("X", `<a href="https://x.com/${encodeURIComponent(info.twitter)}">@${escapeHtml(info.twitter)}</a>`) : ""}
     </table>${button(reviewUrl, "Review it")}`,
  );
  const text = `${info.authorName} (${info.authorEmail}) sent ${what}: ${info.animationName}.\n${info.message}\nReview it: ${reviewUrl}`;
  // One failed address must not stop the others.
  await Promise.allSettled(admins.map((admin) => send(admin, `Review: ${info.animationName}`, html, text)));
}

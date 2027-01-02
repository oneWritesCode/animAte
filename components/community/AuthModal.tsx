"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/community/draft";
import SocialField, { type SocialStatus } from "./SocialField";

type Step = "details" | "code";

const INPUT =
  "w-full rounded-xl bg-white px-3 py-2.5 text-sm outline-none transition focus:border-zinc-900";
const PRIMARY =
  "w-full rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-85 disabled:opacity-50";
const OK_TO_SEND: SocialStatus[] = ["empty", "ok"];

/**
 * The sign-in popup, in two steps:
 *  1. your email, name and (optionally) GitHub and X. Wrong or made-up usernames are stopped here.
 *  2. the 6-digit code we email you. Then you are signed in.
 * `onDone` runs when the person is signed in.
 */
export default function AuthModal({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: () => void;
}) {
  const [step, setStep] = useState<Step>("details");
  const [form, setForm] = useState({
    email: "",
    name: "",
    github: "",
    twitter: "",
  });
  const [status, setStatus] = useState<
    Record<"github" | "twitter", SocialStatus>
  >({ github: "empty", twitter: "empty" });
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0); // seconds until "resend" works again
  const [trap, setTrap] = useState(""); // a hidden field: bots fill it in, people never see it

  // Escape closes the popup.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Count the resend timer down.
  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(
      () => setWait((seconds) => seconds - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [wait]);

  const setGithubStatus = useCallback(
    (value: SocialStatus) => setStatus((old) => ({ ...old, github: value })),
    [],
  );
  const setTwitterStatus = useCallback(
    (value: SocialStatus) => setStatus((old) => ({ ...old, twitter: value })),
    [],
  );
  const socialsReady =
    OK_TO_SEND.includes(status.github) && OK_TO_SEND.includes(status.twitter);

  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    await task();
    setBusy(false);
  }

  const sendCode = () =>
    run(async () => {
      const { ok, data } = await api("/api/auth/request-otp", {
        ...form,
        website: trap,
      });
      if (!ok) return setError(data.error ?? "Something went wrong.");
      setStep("code");
      setWait(60);
    });

  const verifyCode = () =>
    run(async () => {
      const { ok, data } = await api("/api/auth/verify-otp", { ...form, code });
      if (!ok) return setError(data.error ?? "That code didn't work.");
      onDone();
    });

  const submit = (action: () => Promise<void>) => (event: FormEvent) => {
    event.preventDefault();
    void action();
  };

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-zinc-950/50 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sign in to contribute"
        onMouseDown={(event) => event.stopPropagation()}
        className="relative my-auto w-full max-w-md rounded-3xl bg-white p-6 text-[#2D1810] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid size-7 place-items-center rounded-full text-zinc-600 hover:bg-zinc-50"
        >
          ×
        </button>

        {step === "details" && (
          <form onSubmit={submit(sendCode)} className="space-y-4">
            <Header
              title="Contribute to animAte"
              text="Tell us who you are. We email you a 6-digit code to confirm it's you. No password."
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium">Email</label>
              <input
                type="email"
                required
                autoFocus
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                className={INPUT}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">Name</label>
              <input
                required
                minLength={2}
                maxLength={60}
                autoComplete="name"
                placeholder="Shown next to your animation"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                className={INPUT}
              />
            </div>
            <SocialField
              platform="github"
              value={form.github}
              onChange={(github) => setForm((old) => ({ ...old, github }))}
              onStatus={setGithubStatus}
            />
            <SocialField
              platform="twitter"
              value={form.twitter}
              onChange={(twitter) => setForm((old) => ({ ...old, twitter }))}
              onStatus={setTwitterStatus}
            />

            {/* honeypot */}
            <input
              value={trap}
              onChange={(event) => setTrap(event.target.value)}
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />
            <Message text={error} />
            <button
              type="submit"
              disabled={busy || !socialsReady}
              className={PRIMARY}
            >
              {busy ? "Checking…" : "Send code"}
            </button>
          </form>
        )}

        {step === "code" && (
          <form onSubmit={submit(verifyCode)} className="space-y-4">
            <Header
              title="Check your email"
              text={`We sent a 6-digit code to ${form.email}.`}
            />
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
              maxLength={6}
              placeholder="······"
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className={`${INPUT} text-center text-2xl font-semibold tracking-[0.5em]`}
            />
            <Message text={error} />
            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className={PRIMARY}
            >
              {busy ? "Checking…" : "Verify"}
            </button>
            <div className="flex justify-between text-xs text-zinc-500">
              <button
                type="button"
                onClick={() => {
                  setStep("details");
                  setCode("");
                  setError("");
                }}
                className="hover:text-zinc-900"
              >
                Change details
              </button>
              <button
                type="button"
                disabled={wait > 0 || busy}
                onClick={() => void sendCode()}
                className="hover:text-zinc-900 disabled:opacity-50"
              >
                {wait > 0 ? `Resend in ${wait}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Header({ title, text }: { title: string; text: string }) {
  return (
    <div className="pr-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-zinc-500">{text}</p>
    </div>
  );
}

function Message({ text }: { text: string }) {
  return text ? (
    <p role="alert" className="text-sm text-red-600">
      {text}
    </p>
  ) : null;
}

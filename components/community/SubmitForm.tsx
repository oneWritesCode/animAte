"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import PreviewFrame from "@/components/playground/PreviewFrame";
import AuthModal from "./AuthModal";
import TargetPicker, { type Picked } from "./TargetPicker";
import {
  api,
  clearDraft,
  clearTarget,
  useDraft,
  useSavedTarget,
} from "@/lib/community/draft";

const CATEGORIES = [
  ["entrance", "Entrance"],
  ["attention", "Attention"],
  ["hover", "Hover"],
  ["loaders", "Loader"],
  ["text", "Text"],
  ["background", "Background"],
] as const;

const INPUT =
  "w-full rounded-xl  bg-white px-3 py-2.5 text-sm outline-none transition focus:border-zinc-900";

type Me = { name: string | null; email: string } | null;
type NameState = {
  available: boolean;
  taken?: "library" | "community";
  similar: { name: string; href?: string }[];
} | null;

/** Step 2 of posting: details about the animation. The code itself comes from the playground. */
export default function SubmitForm() {
  const files = useDraft(); // undefined while loading, null when nothing was saved
  const [me, setMe] = useState<Me | undefined>(undefined); // undefined = still checking
  const saved = useSavedTarget(); // set when the person came from an "Improve this" button
  const [mode, setMode] = useState<"new" | "improve" | null>(null); // null = follow the saved target
  const [picked, setPicked] = useState<Picked | null | undefined>(undefined); // undefined = follow the saved target
  const [form, setForm] = useState({
    name: "",
    category: "",
    tags: "",
    description: "",
    message: "",
    acceptedLicense: false,
  });
  const [nameState, setNameState] = useState<NameState>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  // Find out who is logged in.
  useEffect(() => {
    void api<{ contributor: Me }>("/api/auth/me").then(({ data }) =>
      setMe(data.contributor ?? null),
    );
  }, []);

  const activeMode = mode ?? (saved ? "improve" : "new");
  const target = picked === undefined ? (saved ?? null) : picked;

  // Check the name 350 ms after the person stops typing (new animations only).
  const shortName = form.name.trim().length < 3 || activeMode !== "new";
  useEffect(() => {
    if (shortName) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const { data } = await api<NonNullable<NameState>>(
        `/api/animations/check-name?name=${encodeURIComponent(form.name)}`,
      );
      if (!cancelled) setNameState(data);
    }, 350);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [form.name, shortName]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const payload =
      activeMode === "improve"
        ? {
            mode: "improve",
            target: target && { type: target.type, id: target.id },
            message: form.message,
            acceptedLicense: form.acceptedLicense,
            files,
          }
        : {
            mode: "new",
            name: form.name,
            category: form.category,
            tags: form.tags,
            description: form.description,
            acceptedLicense: form.acceptedLicense,
            files,
          };
    const { ok, data } = await api("/api/animations", payload);
    setBusy(false);
    if (!ok) return setError(data.error ?? "Something went wrong.");
    clearDraft();
    clearTarget();
    setDone(true);
  }

  if (done) {
    return (
      <Shell>
        <div className="rounded-3xl bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold">Thank you</h1>
          <p className="mx-auto mt-2 max-w-md text-zinc-600">
            We emailed you a confirmation. We review every submission first, and
            we will email you again as soon as yours is live or if we have
            feedback.
          </p>
          <Link
            href="/contribution"
            className="mt-6 inline-block rounded-xl bg-black px-5 py-2.5 text-sm font-medium text-white"
          >
            See contributions
          </Link>
        </div>
      </Shell>
    );
  }

  if (files === undefined || me === undefined || saved === undefined) {
    // Reading sessionStorage and asking the server takes a moment.
    return (
      <Shell>
        <p className="text-zinc-500">Loading…</p>
      </Shell>
    );
  }

  if (!files)
    return (
      <Shell>
        <NoDraft />
      </Shell>
    );

  if (!me || !me.name) {
    return (
      <Shell>
        <p className="text-zinc-600">Log in to post your animation.</p>
        <AuthModal
          onClose={() => window.history.back()}
          onDone={() =>
            void api<{ contributor: Me }>("/api/auth/me").then(({ data }) =>
              setMe(data.contributor ?? null),
            )
          }
        />
      </Shell>
    );
  }

  const shownName = shortName ? null : nameState;
  const nameBlocked =
    activeMode === "new" && shownName ? !shownName.available : false;
  const missingTarget = activeMode === "improve" && !target;

  return (
    <Shell>
      <h1 className="text-3xl font-semibold tracking-tight">
        Send your animation
      </h1>
      <p className="mt-1 text-sm text-zinc-500">
        Posting as {me.name} ({me.email}).
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
        <form onSubmit={submit} className="space-y-5">
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">
              What are you sending?
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <ModeOption
                selected={activeMode === "new"}
                onSelect={() => setMode("new")}
                title="A new animation"
                text="It gets its own page and can be found in the library search."
              />
              <ModeOption
                selected={activeMode === "improve"}
                onSelect={() => setMode("improve")}
                title="An improvement"
                text="A better version of an existing animation. It is added to that animation's history with your name."
              />
            </div>
          </fieldset>

          {activeMode === "new" ? (
            <>
              <Field
                label="Name"
                hint="Search the library first. Names must be unique."
              >
                <input
                  required
                  minLength={3}
                  maxLength={40}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Bouncing Dots Loader"
                  className={INPUT}
                />
                <NameFeedback state={shownName} />
              </Field>

              <Field label="Category">
                <select
                  required
                  value={form.category}
                  onChange={(event) =>
                    setForm({ ...form, category: event.target.value })
                  }
                  className={INPUT}
                >
                  <option value="">Pick one…</option>
                  {CATEGORIES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Tags"
                hint="Comma separated, up to 6. For example: spring, button, hover"
              >
                <input
                  value={form.tags}
                  onChange={(event) =>
                    setForm({ ...form, tags: event.target.value })
                  }
                  placeholder="spring, button, hover"
                  className={INPUT}
                />
              </Field>

              <Field
                label="Description"
                hint="One or two sentences about what it does."
              >
                <textarea
                  required
                  minLength={10}
                  maxLength={300}
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  className={INPUT}
                />
              </Field>
            </>
          ) : (
            <>
              <Field label="Which animation did you improve?">
                <TargetPicker value={target} onChange={setPicked} />
              </Field>
              <Field
                label="What did you change?"
                hint="This is the note in the animation's history. For example: smoother spring, works on touch screens."
              >
                <textarea
                  required
                  minLength={10}
                  maxLength={300}
                  rows={3}
                  value={form.message}
                  onChange={(event) =>
                    setForm({ ...form, message: event.target.value })
                  }
                  className={INPUT}
                />
              </Field>
            </>
          )}

          <label className="flex items-start gap-2 text-sm text-zinc-600">
            <input
              type="checkbox"
              required
              checked={form.acceptedLicense}
              onChange={(event) =>
                setForm({ ...form, acceptedLicense: event.target.checked })
              }
              className="mt-1"
            />
            <span>
              I made this (or have the right to share it) and I agree to publish
              it under the{" "}
              <Link href="/license" target="_blank" className="underline">
                MIT license
              </Link>
              .
            </span>
          </label>

          {error ? (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy || nameBlocked || missingTarget}
            className="rounded-xl bg-black px-6 py-2.5 text-sm font-medium text-white transition hover:opacity-85 disabled:opacity-50"
          >
            {busy ? "Sending…" : "Send for review"}
          </button>
          {nameBlocked ? (
            <p className="text-sm text-zinc-500">
              Choose a different name, or switch to &ldquo;An
              improvement&rdquo;.
            </p>
          ) : null}
        </form>

        <aside className="space-y-3">
          <p className="text-sm font-medium">
            Your code ({files.length} {files.length === 1 ? "file" : "files"}:{" "}
            {files.map((file) => file.name).join(", ")})
          </p>
          <div className="h-72 overflow-hidden rounded-2xl  bg-white">
            <PreviewFrame files={files} entry="index.tsx" restartKey={0} />
          </div>
          <Link href="/playground" className="text-sm text-zinc-500 underline">
            Go back and edit the code
          </Link>
        </aside>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 text-[#2D1810]">
      {children}
    </main>
  );
}

function NoDraft() {
  return (
    <div className="rounded-3xl border border-dashed border-zinc-300 p-10 text-center">
      <h1 className="text-xl font-semibold">Nothing to post yet</h1>
      <p className="mx-auto mt-2 max-w-md text-zinc-600">
        Write your animation in the playground, then press &ldquo;Post your
        animation&rdquo; there.
      </p>
      <Link
        href="/playground"
        className="mt-5 inline-block rounded-xl bg-black px-5 py-2.5 text-sm font-medium text-white"
      >
        Open the playground
      </Link>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium">{label}</label>
      {children}
      {hint ? <p className="text-xs text-zinc-500">{hint}</p> : null}
    </div>
  );
}

/** Says if the name is free, and lists similar ones so the person can check before posting a copy. */
function NameFeedback({ state }: { state: NameState }) {
  if (!state) return null;
  return (
    <div className="space-y-1 text-sm">
      {state.available ? (
        <p className="text-emerald-700">This name is free.</p>
      ) : (
        <p className="text-red-600">
          {state.taken === "library"
            ? "This name is already in our library."
            : "Someone already posted this name."}{" "}
          Choose another name, or send an improvement to that animation instead
          of a copy.
        </p>
      )}
      {state.similar.length ? (
        <p className="text-zinc-500">
          Similar:{" "}
          {state.similar.map((item, index) => (
            <span key={item.name}>
              {index ? ", " : ""}
              {item.href ? (
                <Link href={item.href} target="_blank" className="underline">
                  {item.name}
                </Link>
              ) : (
                item.name
              )}
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}

function ModeOption({
  selected,
  onSelect,
  title,
  text,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  text: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`rounded-xl border p-3 text-left transition ${selected ? "border-zinc-900 bg-white ring-1 ring-zinc-900" : "border-zinc-200 bg-white hover:border-zinc-400"}`}
    >
      <span className="block text-sm font-medium">{title}</span>
      <span className="mt-0.5 block text-xs text-zinc-500">{text}</span>
    </button>
  );
}

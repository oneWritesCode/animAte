"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PreviewFrame, {
  type PreviewStatus,
} from "@/components/playground/PreviewFrame";
import { api } from "@/lib/community/draft";
import type { PlaygroundFile } from "@/lib/playground/protocol";

type Props = {
  versionId: string;
  kind: "new" | "improvement";
  title: string;
  meta: string;
  message: string;
  author: {
    name: string;
    email: string;
    github: string | null;
    twitter: string | null;
  };
  files: PlaygroundFile[];
  /** The version this one builds on, when it is a community animation. */
  previousFiles: PlaygroundFile[] | null;
  /** Link to our original, when this improves one of our own animations. */
  originalHref?: string;
};

/** One waiting submission: look at it, read the code, then approve or reject. */
export default function ReviewCard({
  versionId,
  kind,
  title,
  meta,
  message,
  author,
  files,
  previousFiles,
  originalHref,
}: Props) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Approve stays locked until the code has been seen running in the sandboxed preview.
  const [preview, setPreview] = useState<PreviewStatus>("loading");
  const canApprove = preview === "ready";

  async function decide(decision: "approve" | "reject") {
    setBusy(true);
    setError("");
    const { ok, data } = await api("/api/admin/review", {
      versionId,
      decision,
      note,
    });
    setBusy(false);
    if (!ok) return setError(data.error ?? "Failed.");
    router.refresh();
  }

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-zinc-500">
            {kind === "new" ? "New animation" : "Improvement"} · {meta}
          </p>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        </div>
        {originalHref ? (
          <Link
            href={originalHref}
            target="_blank"
            className="text-sm text-zinc-500 underline"
          >
            See the original
          </Link>
        ) : null}
      </div>

      <p className="mt-2 text-sm text-zinc-600">
        <span className="font-medium text-zinc-900">{author.name}</span> (
        {author.email})
        {author.github ? (
          <>
            {" "}
            ·{" "}
            <a
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://github.com/${author.github}`}
            >
              github/{author.github}
            </a>
          </>
        ) : null}
        {author.twitter ? (
          <>
            {" "}
            ·{" "}
            <a
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://x.com/${author.twitter}`}
            >
              @{author.twitter}
            </a>
          </>
        ) : null}
      </p>
      <p className="mt-1 text-sm">&ldquo;{message}&rdquo;</p>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="h-64 overflow-hidden rounded-xl border border-zinc-200">
          <PreviewFrame
            files={files}
            entry="index.tsx"
            restartKey={0}
            onStatusChange={setPreview}
          />
        </div>
        <div
          data-lenis-prevent
          className="h-64 overflow-auto rounded-xl bg-[#13151c] p-3 font-mono text-[11px] leading-5 text-zinc-200"
        >
          {files.map((file) => (
            <details key={file.name} open={file.name === "index.tsx"}>
              <summary className="cursor-pointer text-zinc-400">
                {file.name}
              </summary>
              <pre className="whitespace-pre-wrap break-words">{file.code}</pre>
            </details>
          ))}
        </div>
      </div>

      {previousFiles ? (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-zinc-500">
            Show the version this builds on
          </summary>
          <div
            data-lenis-prevent
            className="mt-2 max-h-64 overflow-auto rounded-xl bg-zinc-100 p-3 font-mono text-[11px] leading-5"
          >
            {previousFiles.map((file) => (
              <details key={file.name}>
                <summary className="cursor-pointer text-zinc-500">
                  {file.name}
                </summary>
                <pre className="whitespace-pre-wrap break-words">
                  {file.code}
                </pre>
              </details>
            ))}
          </div>
        </details>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Note to the author (sent if you reject)"
          className="min-w-0 flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900"
        />
        <button
          disabled={busy || !canApprove}
          title={
            canApprove
              ? undefined
              : "The preview has to run without errors first"
          }
          onClick={() => void decide("approve")}
          className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          Approve
        </button>
        <button
          disabled={busy}
          onClick={() => void decide("reject")}
          className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
        >
          Decline
        </button>
      </div>
      {!canApprove ? (
        <p className="mt-2 text-xs text-zinc-500">
          {preview === "error"
            ? "The preview failed to run, so this can't be approved. Decline it with a note."
            : "Approve unlocks once the preview has run."}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </article>
  );
}

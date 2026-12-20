"use client";

import { useState } from "react";
import PreviewFrame from "@/components/playground/PreviewFrame";
import type { PlaygroundFile } from "@/lib/playground/protocol";

/** A live (sandboxed) preview on top, the code with file tabs and a copy button below. */
export default function CodeViewer({ files, dependencies }: { files: PlaygroundFile[]; dependencies: string[] }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const file = files[Math.min(active, files.length - 1)];
  const install = dependencies.length ? `npm install ${dependencies.join(" ")}` : null;

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard blocked: the code is still selectable on screen.
    }
  }

  return (
    <div className="space-y-4">
      <div className="h-80 overflow-hidden rounded-3xl border border-zinc-200 bg-white">
        <PreviewFrame files={files} entry="index.tsx" restartKey={0} />
      </div>

      <div className="overflow-hidden rounded-3xl bg-[#13151c]">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-2">
          <div role="tablist" className="flex gap-1 overflow-x-auto">
            {files.map((item, index) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={index === active}
                onClick={() => setActive(index)}
                className={`px-3 py-2.5 text-xs font-medium ${index === active ? "text-white" : "text-zinc-400 hover:text-zinc-200"}`}
              >
                {item.name}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => void copy(file.code)} className="rounded-lg bg-white/10 px-3 py-1 text-xs font-medium text-white hover:bg-white/20">
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre data-lenis-prevent className="max-h-[28rem] overflow-auto p-4 font-mono text-[12px] leading-5 text-zinc-200">
          <code>{file.code}</code>
        </pre>
      </div>

      {install ? (
        <button type="button" onClick={() => void copy(install)} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-mono text-xs text-zinc-700" title="Copy install command">
          {install}
        </button>
      ) : null}
    </div>
  );
}

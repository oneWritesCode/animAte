import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const LEGAL_UPDATED = "6 December 2026";
export const LEGAL_CONTACT_EMAIL = "deepak.coding78@gmail.com";

/** Shared frame for the legal pages: navbar, readable column, footer. */
export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main className="flex-1 overflow-x-clip">
      <Navbar />
      <article className="mx-auto w-full max-w-3xl px-4 pb-20 pt-28 sm:px-6 sm:pt-36">
        <p className="text-sm font-medium text-[var(--color-primary)]">Last updated {LEGAL_UPDATED}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 text-base text-zinc-600 sm:text-lg">{intro}</p>
        <div className="mt-10 space-y-10">{children}</div>
      </article>
      <Footer />
    </main>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="[&_a]:text-[var(--color-primary)] [&_a]:underline [&_a]:underline-offset-2 [&_li]:mt-2 [&_p+p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
      <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
      <div className="mt-3 text-[15px] leading-7 text-zinc-700">{children}</div>
    </section>
  );
}

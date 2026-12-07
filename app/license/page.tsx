import type { Metadata } from "next";
import { LegalPage, Section } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "License",
  description: "animAte is open source under the MIT License: free for personal and commercial use.",
  alternates: { canonical: "/license" },
};

const MIT_TEXT = `MIT License

Copyright (c) 2026 Deepak (onewritescode)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

export default function LicensePage() {
  return (
    <LegalPage
      title="License"
      intro="animAte is open source. You can use its animations and code in personal and commercial projects, for free, with no sign-up."
    >
      <Section title="In plain words">
        <ul>
          <li>You may use, copy, change and ship the code, including in paid products.</li>
          <li>Keep the copyright notice and licence text if you redistribute the code itself.</li>
          <li>Attribution on your finished website is appreciated but not required.</li>
          <li>The code comes with no warranty, and the author is not liable for how you use it.</li>
        </ul>
        <p>
          The summary is only a guide. The licence text below is what counts. Third-party libraries used in the animations (such as React, GSAP and
          Framer Motion) keep their own licences, so check the terms of anything you install. GSAP in particular has its own licence terms.
        </p>
      </Section>

      <Section title="The MIT License">
        <pre className="overflow-x-auto rounded-2xl border border-zinc-200 bg-zinc-50 p-5 text-[13px] leading-6 whitespace-pre-wrap text-zinc-800">
          {MIT_TEXT}
        </pre>
      </Section>
    </LegalPage>
  );
}

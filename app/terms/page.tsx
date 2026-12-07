import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_CONTACT_EMAIL, LegalPage, Section } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The rules for using the animAte website and its animations.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      intro="By using the animAte website you agree to these terms. They are short on purpose. If you do not agree, please do not use the site."
    >
      <Section title="What animAte is">
        <p>
          animAte is a free, open source library of web animations. You can preview animations, copy their code and edit them in the playground.
          The site is run by Deepak, an individual developer (&ldquo;we&rdquo;, &ldquo;us&rdquo;).
        </p>
      </Section>

      <Section title="Using the code">
        <p>
          The animations and source code are released under the open source licence described on the <Link href="/license">License page</Link>.
          That licence, not these terms, decides what you may do with the code. In short: you may use it in personal and commercial projects.
        </p>
      </Section>

      <Section title="Acceptable use">
        <p>Please do not:</p>
        <ul>
          <li>attack, overload or try to break the site, its API or the hosting behind it;</li>
          <li>scrape it in a way that harms its availability for others (normal search and AI crawling that follows robots.txt is fine);</li>
          <li>use the playground to run code that tries to harm other people or services;</li>
          <li>pretend the site, or a sponsor relationship with us, is something it is not.</li>
        </ul>
      </Section>

      <Section title="Sponsorships">
        <p>
          Sponsoring animAte is voluntary and happens on GitHub Sponsors, under GitHub&apos;s terms. A sponsorship supports the project; unless we
          say otherwise in writing, it does not give you ownership, control or any guaranteed feature. Sponsors who make their sponsorship
          public may appear on the sponsors wall. We may remove a name or logo that is misleading, offensive or unlawful.
        </p>
      </Section>

      <Section title="Contributions">
        <p>
          If you contribute an animation or change through GitHub, you confirm that you have the right to share it and that it may be published
          under the project&apos;s licence.
        </p>
      </Section>

      <Section title="No warranty">
        <p>
          The site and all code are provided &ldquo;as is&rdquo;, without warranty of any kind. We do not promise that the animations are error
          free, accessible in every situation, or suitable for your particular project, or that the site will always be available. Test any code
          before you ship it.
        </p>
      </Section>

      <Section title="Limit of liability">
        <p>
          To the fullest extent the law allows, we are not liable for any loss or damage that comes from using the site or the code, including lost
          profits, lost data or business interruption.
        </p>
      </Section>

      <Section title="Third-party services">
        <p>
          The site links to and depends on services such as GitHub, Vercel and analytics providers. We do not control them and are not
          responsible for their content or terms. See the <Link href="/privacy-policy">Privacy Policy</Link> for details.
        </p>
      </Section>

      <Section title="Changes and governing law">
        <p>
          We may update these terms; the date at the top shows the latest version, and continued use means you accept it. These terms are governed
          by the laws of India, and courts in India have jurisdiction, unless your local consumer law says otherwise.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about these terms: <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>
        </p>
      </Section>
    </LegalPage>
  );
}

import type { Metadata } from "next";
import { LEGAL_CONTACT_EMAIL, LegalPage, Section } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What animAte collects, what it does not, and which third-party services are involved.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="animAte is a free, open source animation library. It has no accounts and no sign-up, and it does not sell or share personal data. This page explains the little that is collected."
    >
      <Section title="What we do not collect">
        <ul>
          <li>No accounts, passwords or email addresses: you can use the whole site without telling us who you are.</li>
          <li>No payment details. Sponsorships are handled entirely by GitHub Sponsors (see below).</li>
          <li>No advertising and no advertising cookies.</li>
          <li>The code you type into the playground stays in your browser. It runs in a sandboxed frame and is not sent to our server.</li>
        </ul>
      </Section>

      <Section title="Analytics">
        <p>
          To learn which animations are useful and how many people visit, the site uses three privacy-friendly analytics services:
          Vercel Web Analytics, GoatCounter and Umami. They count page views and collect basic, anonymous technical data such as the page
          visited, referrer, country, browser and device type. They are designed to work without tracking you across other sites, and
          to our knowledge they do not use tracking cookies.
        </p>
        <p>
          The visitor counter in the navigation bar shows the total visit count reported by GoatCounter. It does not show anything about individual visitors.
        </p>
      </Section>

      <Section title="Data stored in your browser">
        <p>Two small items are saved in your own browser (local storage) and never leave your device:</p>
        <ul>
          <li>Your favourite animations in the library.</li>
          <li>Your light or dark choice in the playground editor.</li>
        </ul>
        <p>You can remove them at any time by clearing this site&apos;s data in your browser settings.</p>
      </Section>

      <Section title="Sponsors">
        <p>
          The sponsors wall shows the public GitHub profile picture, name and username of people who sponsor animAte and have chosen to make
          their sponsorship public on GitHub. We read this from GitHub&apos;s public API. Private sponsors are never shown. If you want to be
          removed from the wall, make your sponsorship private on GitHub or email us.
        </p>
        <p>
          Payments are processed by GitHub and its payment partner under their own policies. See the{" "}
          <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">
            GitHub Privacy Statement
          </a>
          . animAte never sees your card or bank details.
        </p>
      </Section>

      <Section title="Other services that see your visit">
        <ul>
          <li>Our hosting provider (Vercel) processes standard server logs, such as your IP address, to deliver and secure the site.</li>
          <li>GitHub serves sponsor profile pictures, so your browser requests them from GitHub when the wall is shown.</li>
          <li>Links to GitHub, X and other sites lead to services with their own privacy policies.</li>
        </ul>
      </Section>

      <Section title="Your rights">
        <p>
          Because we hold no personal profile about you, there is usually nothing to export or delete. If you believe we hold something about
          you, or you have a question about this policy, write to{" "}
          <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a> and we will respond.
        </p>
      </Section>

      <Section title="Children">
        <p>animAte is a developer tool and is not directed at children under 13. We do not knowingly collect information from children.</p>
      </Section>

      <Section title="Changes">
        <p>If this policy changes, the date at the top of the page will change with it. Continued use of the site means you accept the updated policy.</p>
      </Section>
    </LegalPage>
  );
}

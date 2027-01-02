import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import PageLoader from "@/components/PageLoader";
import { ThemeProvider } from "@/context/ThemeContext";
import { Analytics } from "@vercel/analytics/next";
import {
  AUTHOR_NAME,
  GITHUB_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  X_HANDLE,
} from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import SmoothScroll from "@/components/SmoothScroll";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "animation library",
    "CSS animations",
    "React animations",
    "Framer Motion examples",
    "GSAP examples",
    "copy paste animations",
    "CSS loaders",
    "hover button animations",
    "open source animations",
  ],
  authors: [{ name: AUTHOR_NAME, url: GITHUB_URL }],
  creator: AUTHOR_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME}: ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME}: ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    creator: X_HANDLE,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // Paste the code Google Search Console gives you here, then redeploy (see the steps in my message).
  // verification: { google: "PASTE_CODE_HERE" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body>
        <Script
          data-goatcounter="https://animate.goatcounter.com/count"
          strategy="afterInteractive"
          src="//gc.zgo.at/count.js"
        />
        <script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="7f303534-c2ab-4ecb-92cf-c40db49304ba"
        ></script>

        {/* Tells search engines and AI assistants what animAte is. */}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                name: SITE_NAME,
                url: SITE_URL,
                description: SITE_DESCRIPTION,
                inLanguage: "en",
              },
              {
                "@type": "SoftwareApplication",
                name: SITE_NAME,
                url: SITE_URL,
                description: SITE_DESCRIPTION,
                applicationCategory: "DeveloperApplication",
                operatingSystem: "Web",
                offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
                author: {
                  "@type": "Person",
                  name: AUTHOR_NAME,
                  url: GITHUB_URL,
                },
                sameAs: [GITHUB_URL],
              },
            ],
          }}
        />
        <Analytics />
        <PageLoader />
        <ThemeProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}

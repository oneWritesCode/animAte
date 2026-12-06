import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The picture shown when the site is shared on X, LinkedIn, WhatsApp, Slack...
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg,#fff5f3 0%,#ffe3ee 100%)",
          color: "#18181b",
        }}
      >
        <div style={{ display: "flex", fontSize: 120, fontWeight: 800, letterSpacing: -4 }}>
          anim<span style={{ color: "#ee4ca8" }}>Ate</span>
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 44, color: "#52525b", maxWidth: 900 }}>{SITE_TAGLINE}</div>
        <div style={{ display: "flex", marginTop: 48, fontSize: 30, color: "#ee4ca8", fontWeight: 600 }}>
          Preview live. Copy the code. Free.
        </div>
      </div>
    ),
    size,
  );
}

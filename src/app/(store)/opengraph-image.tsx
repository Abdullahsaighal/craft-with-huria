import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #0a3636 0%, #0f4c4c 55%, #1b6464 100%)",
          padding: "72px 80px",
          color: "#f5efe6",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 9999,
                background: "#d98e2b",
                display: "flex",
              }}
            />
            <span
              style={{
                fontSize: 38,
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              {siteConfig.name}
            </span>
          </div>
          <span
            style={{
              fontSize: 22,
              color: "#d9cfc0",
              marginLeft: "auto",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
            }}
          >
            Handmade gifts &amp; bouquets
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <span
            style={{
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              maxWidth: 960,
            }}
          >
            Handmade gifts for every celebration.
          </span>
          <span
            style={{
              fontSize: 28,
              color: "#d9cfc0",
              lineHeight: 1.4,
              maxWidth: 840,
            }}
          >
            Handcrafted bouquets, thoughtful gift sets and personalised surprises
            — delivered across Pakistan with Cash on Delivery.
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#e7f1f0",
          }}
        >
          <span style={{ display: "flex" }}>
            Cash on Delivery · Easy returns
          </span>
          <span style={{ display: "flex", color: "#d98e2b", fontWeight: 700 }}>
            {siteConfig.tagline}
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The preview card WhatsApp, LinkedIn and others show when a link to any
// page is shared. Drawn once at build time, in the site's navy and orange.
export const alt =
  "Fluidteccontrols: hydraulic cylinders, power packs, presses and special purpose machines, Chennai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAVY = "#0a0f1a";
const ACCENT = "#e56a10";
const MUTED = "#90a0b7";

const logoData = await readFile(
  join(process.cwd(), "public/images/fluidteccontrols_logo.png"),
  "base64",
);
const logoSrc = `data:image/png;base64,${logoData}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 80px",
          background: NAVY,
          color: "#f4f6f9",
          borderTop: `12px solid ${ACCENT}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 104,
              height: 104,
              borderRadius: 18,
              background: "#ffffff",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only renders plain <img> */}
            <img src={logoSrc} width={88} height={81} alt="" />
          </div>
          <div style={{ display: "flex", fontSize: 60, fontWeight: 700 }}>
            Fluidtec<span style={{ color: ACCENT }}>Controls</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 66, fontWeight: 700, lineHeight: 1.1 }}>
            Precision hydraulics, engineered to perform.
          </div>
          <div style={{ display: "flex", fontSize: 30, lineHeight: 1.4, color: MUTED }}>
            Hydraulic cylinders · Power packs · Presses · Special purpose machines ·
            Quick die change systems · Manifold blocks
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            paddingTop: 28,
            borderTop: "2px solid rgba(255, 255, 255, 0.12)",
            fontSize: 28,
            color: MUTED,
          }}
        >
          <span>Ambattur Industrial Estate, Chennai</span>
          <span style={{ color: ACCENT }}>fluidteccontrols.com</span>
        </div>
      </div>
    ),
    size,
  );
}

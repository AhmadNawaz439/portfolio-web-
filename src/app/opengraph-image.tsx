import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import content from "../../data/content.json";
import { SITE_URL } from "@/lib/site";

/*
 * The picture shown when the site is shared on LinkedIn, WhatsApp, Facebook, X, etc.
 * Generated once at build time from your name, role and photo.
 */

const { name, role, location, photoUrl } = content.profile;

export const alt = `${name}, ${role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const photo = await readFile(join(process.cwd(), "public", photoUrl.replace(/^\//, "")), "base64");
const photoSrc = `data:image/png;base64,${photo}`;
const [firstName, ...rest] = name.split(" ");
const skills = ["React", "Next.js", "TypeScript", "Figma"];

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#050507",
          color: "#ffffff",
          overflow: "hidden",
        }}
      >
        {/* Blue glow behind the photo */}
        <div
          style={{
            position: "absolute",
            right: 40,
            top: 60,
            width: 560,
            height: 560,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(51,102,255,0.45) 0%, rgba(51,102,255,0) 70%)",
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          alt=""
          width={600}
          height={600}
          style={{ position: "absolute", right: -10, bottom: -40 }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 72px",
            width: 720,
            height: "100%",
          }}
        >
          <div style={{ display: "flex", fontSize: 24, letterSpacing: 8, color: "#6b8cff" }}>PORTFOLIO</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 18, lineHeight: 1 }}>
            <span style={{ fontSize: 112, color: "#3366ff", letterSpacing: -3 }}>{firstName}</span>
            <span style={{ fontSize: 96, color: "#ffffff", letterSpacing: -3, marginTop: 8 }}>{rest.join(" ")}</span>
          </div>
          <div style={{ display: "flex", fontSize: 29, color: "#d4d4d8", marginTop: 30 }}>{role}</div>
          <div style={{ display: "flex", marginTop: 30 }}>
            {skills.map((s) => (
              <div
                key={s}
                style={{
                  display: "flex",
                  fontSize: 22,
                  color: "#c7d2fe",
                  border: "1px solid rgba(107,140,255,0.5)",
                  background: "rgba(51,102,255,0.12)",
                  borderRadius: 9999,
                  padding: "8px 20px",
                  marginRight: 12,
                }}
              >
                {s}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#71717a", marginTop: 40 }}>
            {[location, SITE_URL.replace(/^https?:\/\//, "")].filter(Boolean).join("  ·  ")}
          </div>
        </div>
      </div>
    ),
    size,
  );
}

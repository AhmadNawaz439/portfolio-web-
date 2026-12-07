import { ImageResponse } from "next/og";

// The icon shown when someone adds the site to their iPhone or iPad home screen.
// Same style as the "AHMAD." logo in the navbar.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 35%, #1d2b66, #050507 75%)",
          color: "#ffffff",
          fontSize: 120,
          letterSpacing: -4,
        }}
      >
        A<span style={{ color: "#3366ff" }}>.</span>
      </div>
    ),
    size,
  );
}

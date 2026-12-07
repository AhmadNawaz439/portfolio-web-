import type { MetadataRoute } from "next";

// Basic app information browsers use when the site is saved to a phone's home screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ahmad Nawaz Portfolio",
    short_name: "Ahmad Nawaz",
    description: "Portfolio of Ahmad Nawaz, a web app developer and UI/UX designer from Multan, Pakistan.",
    start_url: "/",
    display: "browser",
    background_color: "#050507",
    theme_color: "#050507",
    icons: [{ src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" }],
  };
}

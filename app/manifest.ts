import type { MetadataRoute } from "next";
import { profile } from "@/content/portfolio";

/** Web app manifest: name, colours, and the generated MR monogram icons. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name} — ${profile.title}`,
    short_name: profile.name,
    description: `${profile.name}, ${profile.title}. Business strategy, AI automation, and corporate growth.`,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#5d0e8b",
    icons: [
      { src: "/icon", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}

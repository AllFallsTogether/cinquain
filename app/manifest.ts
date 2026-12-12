import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cinquain — cinq défis par jour", short_name: "Cinquain", start_url: "/", display: "standalone",
    background_color: "#f5f1e8", theme_color: "#f5f1e8", lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}

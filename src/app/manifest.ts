import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "Dobry Trop — Szczecin", short_name: "Dobry Trop", description: "Lokalna opieka nad psami, spacery i sąsiedzka pomoc w Szczecinie.", start_url: "/", display: "standalone", background_color: "#f7f5eb", theme_color: "#254638", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }] };
}

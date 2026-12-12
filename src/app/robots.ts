import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: "https://dobry-trop.example/sitemap.xml",
    host: "https://dobry-trop.example",
  };
}

import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://dobry-trop.example";
  return [
    { url: `${base}/`, lastModified: new Date("2026-12-12"), changeFrequency: "daily", priority: 1 },
    { url: `${base}/opiekunowie`, lastModified: new Date("2026-12-12"), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/spacery`, lastModified: new Date("2026-12-12"), changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/wymiana`, lastModified: new Date("2026-12-12"), changeFrequency: "daily", priority: 0.7 },
    { url: `${base}/schroniska`, lastModified: new Date("2026-12-12"), changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/seniorzy`, lastModified: new Date("2026-12-12"), changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/panel`, lastModified: new Date("2026-12-12"), changeFrequency: "daily", priority: 0.5 },
    { url: `${base}/moje-psy`, lastModified: new Date("2026-12-12"), changeFrequency: "daily", priority: 0.5 },
    { url: `${base}/rezerwacje`, lastModified: new Date("2026-12-12"), changeFrequency: "daily", priority: 0.5 },
    { url: `${base}/logowanie`, lastModified: new Date("2026-12-12"), changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/rejestracja`, lastModified: new Date("2026-12-12"), changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/kontakt`, lastModified: new Date("2026-12-12"), changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/admin`, lastModified: new Date("2026-12-12"), changeFrequency: "monthly", priority: 0.3 },
  ];
}

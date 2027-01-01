import type { MetadataRoute } from "next";

function getBaseUrl(): string {
  const fallback = "https://stackbot-zeta.vercel.app";
  const raw = process.env.APP_URL?.trim();
  if (!raw) return fallback;
  try {
    return new URL(raw).origin;
  } catch {
    return fallback;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();
  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
  ];
}

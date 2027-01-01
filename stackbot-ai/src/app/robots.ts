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

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/account", "/dashboard", "/stacks/saved"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

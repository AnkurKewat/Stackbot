import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const siteUrl = getSiteUrl();
const siteTitle = "StackBot AI | AI Tool Hub & Stack Recommender";
const siteDescription =
  "Discover, compare, and combine AI tools with verified free-tier limits. Describe your goal to get an AI-curated tool stack and step-by-step workflow guide.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s | StackBot AI",
  },
  description: siteDescription,
  applicationName: "StackBot AI",
  keywords: [
    "AI tools",
    "AI tool directory",
    "AI stack recommender",
    "AI workflow guide",
    "free AI tools",
    "compare AI tools",
    "StackBot AI",
  ],
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: "website",
    siteName: "StackBot AI",
    locale: "en_US",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { PublicSiteChrome } from "@/components/layout/PublicSiteChrome";
import {
  getAnnouncementSettings,
  getLiveAnnouncements,
  getWebsiteSettings,
} from "@/lib/cms";
import type { AnnouncementMenuItem } from "@/types/cms";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.sarifinnovation.com"
  ),
  title: {
    default: "SARIF | Scholarly Advancement & Research Innovation Forum",
    template: "%s | SARIF",
  },
  description:
    "Scholarly Advancement & Research Innovation Forum — Academic Research, Scientific Writing, Intellectual Property (IPR), Data Analytics & Institutional Platform.",
  keywords: [
    "SARIF",
    "Scholarly Advancement & Research Innovation Forum",
    "Academic Research",
    "Research Publication Support",
    "Scientific Writing",
    "Intellectual Property Rights",
    "IPR",
    "Data Analytics",
    "Research Community",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "SARIF",
    title: "SARIF | Scholarly Advancement & Research Innovation Forum",
    description:
      "Connect. Create. Protect. Publish. Progress. Multidisciplinary academic research, scientific writing, IPR, and institutional collaboration.",
    images: [
      {
        url: "/images/logo/sarif_logo.png",
        width: 512,
        height: 512,
        alt: "SARIF Emblem",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "SARIF | Scholarly Advancement & Research Innovation Forum",
    description:
      "Multidisciplinary academic research, scientific writing, IPR, and institutional collaboration.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, announcementSettings] = await Promise.all([
    getWebsiteSettings(),
    getAnnouncementSettings(),
  ]);
  // Header menu lists the same announcements as the homepage section: same
  // count (admin "Show latest") and order (pinned first, then newest).
  const latest = await getLiveAnnouncements(1, announcementSettings.home_count);
  // Only what the header menu needs, to keep the client payload small.
  const announcements: AnnouncementMenuItem[] = latest.items.map((a) => ({
    slug: a.slug,
    title: a.title,
    published_at: a.published_at,
    is_new: a.is_new,
    is_pinned: a.is_pinned,
    badge_label: a.badge_label,
    badge_color: a.badge_color,
  }));

  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} ${inter.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-ivory font-body text-charcoal antialiased">
        <PublicSiteChrome settings={settings} announcements={announcements}>
          {children}
        </PublicSiteChrome>
      </body>
    </html>
  );
}

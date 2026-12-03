import type { Metadata } from "next";
import "./globals.css";
import { SITE } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import { Analytics } from "@/components/Analytics";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import { HOME_TITLE, HOME_DESCRIPTION } from "@/lib/seo";

export const metadata: Metadata = {
  // Without metadataBase every canonical and OpenGraph URL below would be
  // emitted as a relative path, which crawlers and social previews ignore.
  metadataBase: new URL(SITE.url),
  title: {
    default: HOME_TITLE,
    // Page titles set their own wording; the brand is appended here so no
    // page has to repeat it.
    template: "%s | VP agency",
  },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    url: SITE.url,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: SITE.ogImage }],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [SITE.ogImage],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body className="bg-bg text-ink font-sans antialiased">
        {children}
        {/* Site-wide identity, emitted once instead of on every page. */}
        <JsonLd data={organizationSchema()} />
        <JsonLd data={websiteSchema()} />
        <Analytics />
      </body>
    </html>
  );
}

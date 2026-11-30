import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariableClasses } from "@/config/fonts";
import { site, theme } from "@/config";
import { clientEnv } from "@/lib/env.client";

export const metadata: Metadata = {
  metadataBase: new URL(clientEnv.siteUrl),
  title: { default: site.seo.defaultTitle, template: site.seo.titleTemplate },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    title: site.seo.defaultTitle,
    description: site.description,
    images: [site.seo.ogImage],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: theme.colors.primary.DEFAULT,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.language} className={fontVariableClasses}>
      <body>{children}</body>
    </html>
  );
}

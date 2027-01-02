import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Noto_Sans_Arabic,
  Noto_Naskh_Arabic,
} from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import { LocaleProvider } from "@/i18n/locale-context";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  display: "swap",
});

const notoNaskh = Noto_Naskh_Arabic({
  variable: "--font-noto-naskh",
  subsets: ["arabic"],
  display: "swap",
});

import { getSiteUrl, SITE_SEO } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_SEO.name} (${SITE_SEO.shortName})`,
    template: `%s | ${SITE_SEO.shortName}`,
  },
  description: SITE_SEO.description,
  openGraph: {
    type: "website",
    locale: SITE_SEO.locale,
    siteName: SITE_SEO.name,
    title: `${SITE_SEO.name} (${SITE_SEO.shortName})`,
    description: SITE_SEO.description,

    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "The Knowledge Path Islamic Academy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_SEO.name} (${SITE_SEO.shortName})`,
    description: SITE_SEO.description,

    images: ["/og-image.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html data-scroll-behavior="smooth" lang="en" dir="ltr">
      <body
        className={`${plusJakarta.variable} ${notoArabic.variable} ${notoNaskh.variable} min-h-screen bg-background font-sans text-foreground antialiased`}
      >
        <LocaleProvider>
          {children}
          <Toaster />
        </LocaleProvider>
      </body>
    </html>
  );
}

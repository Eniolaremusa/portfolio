import type { Metadata } from "next";
import { Crimson_Pro, Geist, Geist_Mono, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { heroContent } from "@/data/home";
import { getPageIntroBlockingScript } from "@/lib/pageIntro";
import "./globals.css";
import "./vaul-drawer.css";

const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-crimson-pro",
});

// Geist is only used by the older case study pages, so it isn't preloaded on every page.
const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
  preload: false,
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Eniola Aigbokhaode — Product Designer",
    template: "%s — Eniola Aigbokhaode, Product Designer",
  },
  description: heroContent.bio,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "Eniola Aigbokhaode — Product Designer",
    description: heroContent.bio,
  },
  twitter: {
    card: "summary_large_image",
    title: "Eniola Aigbokhaode — Product Designer",
    description: heroContent.bio,
  },
  icons: {
    icon: [
      {
        url: "/favicon-light.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/favicon-dark.svg",
        type: "image/svg+xml",
        media: "(prefers-color-scheme: dark)",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${crimsonPro.variable} ${inter.variable} ${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Decides before first paint whether the name intro runs, so the page never flashes first.
            Once per session in production; every load in development, for testing. */}
        <script dangerouslySetInnerHTML={{ __html: getPageIntroBlockingScript({ everyLoad: process.env.NODE_ENV === "development" }) }} />
      </head>
      <body className="font-geist antialiased">
        <div id="page-intro-splash" aria-hidden />
        <div className="page-main mx-auto w-full max-w-viewport">{children}</div>
        <Analytics />
      </body>
    </html>
  );
}

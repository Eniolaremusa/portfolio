import type { Metadata } from "next";
import { Crimson_Pro } from "next/font/google";
import { GeistMono, GeistSans } from "geist/font";
import { Analytics } from "@vercel/analytics/next";
import { PageLoadIntro } from "@/components/PageLoadIntro";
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
      className={`${crimsonPro.variable} ${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: getPageIntroBlockingScript() }}
        />
      </head>
      <body className="font-geist antialiased">
        <div id="page-intro-splash" aria-hidden="true" />
        <div className="page-main mx-auto w-full max-w-viewport">{children}</div>
        <PageLoadIntro />
        <Analytics />
      </body>
    </html>
  );
}

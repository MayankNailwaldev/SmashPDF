import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/footer/Footer";
import ProcessingBadge from "@/components/tools/ProcessingBadge";
import LazyAnalytics from "@/components/analytics/LazyAnalytics";
import DeferredThirdPartyScripts from "@/components/analytics/DeferredThirdPartyScripts";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://smashpdf.online"),

  title: {
    default: "Free Online PDF Tools: Convert, Merge & Edit | SmashPDF",
    template: "%s | SmashPDF",
  },

  description:
    "Free PDF tools to merge, convert, compress, sign, and edit documents. Check whether each tool runs in your browser or uploads files; no account needed.",

  authors: [{ name: "SmashPDF" }],

  creator: "SmashPDF",

  verification: {
    google: "FxLgV6FkBcJ1LM7YOSS6gJ7rFmBzvDWWxgn_y-qw4qg",
  },

  openGraph: {
    title: "Free Online PDF Tools | SmashPDF",
    description: "Convert, merge, compress, sign, and edit PDFs with free online PDF tools. See clear privacy labels and start without an account.",
    siteName: "SmashPDF",
    type: "website",
    url: "https://smashpdf.online",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SmashPDF free online PDF tools",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Free Online PDF Tools | SmashPDF",
    description: "Convert, merge, compress, sign, and edit PDFs with free online PDF tools. See clear privacy labels and start without an account.",
    images: ["/og-image.png"],
  },

  alternates: {
    canonical: "/",
  },

  icons: {
    icon: "/logo.svg",
    apple: "/logo.svg",
  },
};

const siteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://smashpdf.online/#organization",
      name: "SmashPDF",
      url: "https://smashpdf.online/",
      logo: "https://smashpdf.online/logo.svg",
    },
    {
      "@type": "WebSite",
      "@id": "https://smashpdf.online/#website",
      name: "SmashPDF",
      url: "https://smashpdf.online/",
      publisher: { "@id": "https://smashpdf.online/#organization" },
      inLanguage: "en",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-full flex min-h-screen flex-col">
        <noscript>
          <div className="bg-amber-100 px-4 py-3 text-center text-sm text-amber-950">
            SmashPDF tools require JavaScript. Enable it to process files in your browser and use interactive features.
          </div>
        </noscript>
        <Navbar />
        <ProcessingBadge />
        <div className="flex-1">
          {children}
        </div>
        <Footer />
        <LazyAnalytics />
        <DeferredThirdPartyScripts />
      </body>
    </html>
  );
}
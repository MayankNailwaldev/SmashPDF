import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/footer/Footer";
import ProcessingBadge from "@/components/tools/ProcessingBadge";
import ToolSeoContent from "@/components/seo/ToolSeoContent";
import { Analytics } from "@vercel/analytics/next";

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
    default: "SmashPDF - Free Online PDF Tools",
    template: "%s | SmashPDF",
  },

  description:
    "Free PDF tools with clear file-handling labels. Most process documents in your browser; server tools explain their upload and cleanup practices.",

  authors: [{ name: "SmashPDF" }],

  creator: "SmashPDF",

  verification: {
    google: "FxLgV6FkBcJ1LM7YOSS6gJ7rFmBzvDWWxgn_y-qw4qg",
  },

  openGraph: {
    title: "SmashPDF",
    description: "PDF tools with clear labels showing whether files stay in your browser or are uploaded for processing.",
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
    title: "SmashPDF",
    description: "Free PDF tools with clear file-handling information.",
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
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2001698435954114"
          crossOrigin="anonymous"
        ></script>
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-N04QTBQ25S"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-N04QTBQ25S');
            `,
          }}
        ></script>
      </head>
      <body className="min-h-full flex min-h-screen flex-col">
        <noscript>
          <div className="bg-amber-100 px-4 py-3 text-center text-sm text-amber-950">
            SmashPDF tools require JavaScript. Enable it to process files in your browser and use interactive features.
          </div>
        </noscript>
        <Navbar />
        <ProcessingBadge />
        <main className="flex-1">
          {children}
          <ToolSeoContent />
        </main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
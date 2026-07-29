import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { Analytics } from "@vercel/analytics/next";

import Footer from "@/components/footer/Footer";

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
    "Convert, merge, split, compress and sign PDFs online with fast browser tools that keep your files private.",

  keywords: [
    "PDF",
    "PDF Tools",
    "Merge PDF",
    "Split PDF",
    "Compress PDF",
    "Image to PDF",
    "PDF Sign",
    "OCR",
  ],

  authors: [{ name: "SmashPDF" }],

  creator: "SmashPDF",

  verification: {
    google: "FxLgV6FkBcJ1LM7YOSS6gJ7rFmBzvDWWxgn_y-qw4qg",
  },

  openGraph: {
    title: "SmashPDF",
    description: "Browser-based PDF tools for secure, instant PDF editing and conversion.",
    siteName: "SmashPDF",
    type: "website",
    url: "https://smashpdf.online",
    images: [
      {
        url: "/favicon.ico",
        width: 512,
        height: 512,
        alt: "SmashPDF logo",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "SmashPDF",
    description: "Fast, private PDF tools in your browser.",
  },

  alternates: {
    canonical: "/",
  },

  icons: {
    icon: "/favicon.ico",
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
      <body className="min-h-full flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
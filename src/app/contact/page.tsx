import ContactForm from "./ContactForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send a message to the SmashPDF team or use the contact email for support.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact SmashPDF",
    description: "Send a message to the SmashPDF team or use the contact email for support.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SmashPDF free online PDF tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact SmashPDF",
    description: "Send a message to the SmashPDF team or use the contact email for support.",
    images: ["/og-image.png"],
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Contact</p>
        <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">Talk to us</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          Have questions about SmashPDF or want to share feedback? Send a message below and we&apos;ll reply as soon as we can.
        </p>

        <ContactForm />
      </div>
    </main>
  );
}

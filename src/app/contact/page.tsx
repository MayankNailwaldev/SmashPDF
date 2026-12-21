import ContactForm from "./ContactForm";
import Link from "next/link";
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

        <section className="mt-10 border-t border-slate-200 pt-8 dark:border-slate-700" aria-labelledby="support-details">
          <h2 id="support-details" className="text-2xl font-semibold text-slate-900 dark:text-white">What to include in a support request</h2>
          <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
            Tell us which tool you used, the page URL, your browser and device, and the steps that led to the problem. Include the exact error message, file type, and approximate file size if they are relevant. Mention whether the issue happens every time or only with one document. These details help us investigate without needing a copy of your file.
          </p>
          <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-white">Protect your documents</h3>
          <p className="mt-2 leading-7 text-slate-600 dark:text-slate-300">
            Do not include passwords, confidential text, or an unredacted document in a support message. Check the processing badge on the tool page before choosing a workflow, because some tools run in your browser while others use server processing. Read our <Link href="/privacy-policy" className="text-blue-700 underline dark:text-blue-300">Privacy Policy</Link> for more information.
          </p>
          <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
            For common questions, visit the <Link href="/faq" className="text-blue-700 underline dark:text-blue-300">PDF tools FAQ</Link> or review the steps and file limits on the page for the tool you are using. If you are reporting a conversion issue, a non-sensitive sample file can help reproduce it, but only share one if you are authorized to do so.
          </p>
        </section>
      </div>
    </main>
  );
}

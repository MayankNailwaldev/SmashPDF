import type { Metadata } from "next";
import { PUBLIC_CONTACT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about SmashPDF's free PDF tools, browser and server processing, and the file-handling information shown on each tool page.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About SmashPDF",
    description: "Learn why SmashPDF exists and how its free PDF tools are designed to handle documents clearly.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SmashPDF free online PDF tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About SmashPDF",
    description: "Learn why SmashPDF exists and how its free PDF tools are designed to handle documents clearly.",
    images: ["/og-image.png"],
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">About</p>
        <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">About SmashPDF</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          SmashPDF is a practical PDF utility site for people who need common document tasks without creating an account.
        </p>

        <section className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-800 dark:bg-blue-950/40">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Free to use, supported by advertising</h2>
          <p className="mt-2 text-slate-700 dark:text-slate-200">
            Core tools are free to use with no subscription or account required. Advertising helps pay for hosting and ongoing development.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">What we are</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            We offer practical PDF tools like merge, split, compress, convert, OCR, and sign in a browser interface. Each tool page states whether files stay on your device or are uploaded for server processing.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            SmashPDF&apos;s core tools are free to use and do not require an account. Each tool page explains its processing method and limitations.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Why we built this</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            We built SmashPDF because common PDF tasks should be easy to understand. The site explains its processing model, states when translation text is sent to external providers, and provides browser-based options for many tasks.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Our promise</h2>
          <ul className="mt-4 list-disc space-y-3 pl-6 text-slate-600 dark:text-slate-300">
            <li>Fast PDF tools with a modern, blue-accented design.</li>
            <li>No signup required to use the core features.</li>
            <li>Clear notices about browser processing, server uploads, and external services.</li>
            <li>A real service built for real people, not just search engines.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Contact</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            If you want to know more about SmashPDF or have feedback, email us at{' '}
            <a href={`mailto:${PUBLIC_CONTACT_EMAIL}`} className="text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200">
              {PUBLIC_CONTACT_EMAIL}
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PUBLIC_CONTACT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about SmashPDF, file handling, and usage.",
  alternates: { canonical: "/faq" },
};

export default function FAQPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">FAQ</p>
          <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h1>
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">Answers to common questions about using SmashPDF and our privacy practices.</p>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Where are my files processed?</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">Each tool page has a processing badge. Browser-based tools keep files on your device. Protect PDF, Unlock PDF, Sign PDF, and text-extraction tools upload files to SmashPDF for processing.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Do you keep uploaded files?</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">Temporary server files are removed after processing, with a stale-file cleanup job targeting a 15-minute maximum. See the <Link href="/privacy-policy" className="text-blue-600">Privacy Policy</Link> for details.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">How do I contact support?</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">Use the <Link href="/contact" className="text-blue-600">contact form</Link> or email <a href={`mailto:${PUBLIC_CONTACT_EMAIL}`} className="text-blue-600">{PUBLIC_CONTACT_EMAIL}</a>. The contact form uses the deployment&apos;s configured email provider.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Are there file limits?</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">Client-side tools are limited by the memory and CPU of your device. Very large files or very large batches may fail on low-end hardware; in these cases consider splitting the file or using a server-side workflow.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Can I use SmashPDF for commercial purposes?</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">Yes. The tools are provided for general-purpose use, but you are responsible for ensuring you have the rights to any files you upload or process.</p>
          </section>
        </div>
      </div>
    </main>
  );
}

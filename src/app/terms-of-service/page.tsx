import type { Metadata } from "next";
import { PUBLIC_CONTACT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Review the SmashPDF terms of service and usage guidelines for using our PDF tools.",
  alternates: {
    canonical: "/terms-of-service",
  },
  openGraph: {
    title: "Terms of Service | SmashPDF",
    description: "Review the SmashPDF terms of service and guidelines for using the free PDF tools.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SmashPDF free online PDF tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service | SmashPDF",
    description: "Review the SmashPDF terms of service and guidelines for using the free PDF tools.",
    images: ["/og-image.png"],
  },
};

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Terms of Service</p>
        <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">Terms of service for SmashPDF</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          Last updated: December 19, 2026. By using SmashPDF, you agree to these terms and the file-handling practices in our Privacy Policy.
        </p>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Use of the website</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            SmashPDF provides free tools to convert and edit documents. Some tools process files in your browser; others upload files to SmashPDF for server-side processing. The processing badge and Privacy Policy explain which applies to each tool.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            You agree not to use SmashPDF for unlawful or harmful activities, including distributing malware, sending spam, or infringing intellectual property rights.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">File handling and privacy</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Server-side tools upload files temporarily and remove them when processing finishes; a cleanup job checks for stale workspaces every five minutes and removes those older than 15 minutes. Server uploads are limited to 50 MB. Translate PDF requires consent before the PDF is uploaded to SmashPDF and may send extracted text to Google Translate or its MyMemory fallback. Third-party providers have their own terms and retention policies. You are responsible for keeping your own copies and for having the right to process your files.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Free access and advertising</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Core tools are free to use and the service is supported by advertising. Ad providers may use cookies or similar technologies as described in the Privacy Policy.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Disclaimers and liability</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            The content on SmashPDF is provided &quot;as is&quot; without warranties of any kind. We strive to keep the site available and accurate, but we do not guarantee uninterrupted access or error-free operation.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            SmashPDF is not responsible for any damage, loss, or costs that may result from using the site, including any consequences from files uploaded or downloaded through the service.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Intellectual property</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            All rights, titles, and interests in the SmashPDF website and its content belong to SmashPDF or our licensors. You may not reproduce or distribute our content without permission.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Modifications and termination</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            We may change or discontinue features, services, or the website at any time without notice. We may also update these terms periodically. Continued use of the site after any changes means you accept the updated terms.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Governing law</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            These terms are governed by the laws of the jurisdiction in which SmashPDF operates. Any disputes will be resolved in accordance with local law.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Contact</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            For questions about these terms, contact us at{' '}
            <a href={`mailto:${PUBLIC_CONTACT_EMAIL}`} className="text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200">
              {PUBLIC_CONTACT_EMAIL}
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}

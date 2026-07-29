import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Review the SmashPDF terms of service and usage guidelines for using our PDF tools.",
  alternates: {
    canonical: "/terms-of-service",
  },
};

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Terms of Service</p>
        <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">Terms of service for SmashPDF</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          These terms govern your use of SmashPDF. By accessing or using the website, you agree to these terms.
        </p>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Use of the website</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            SmashPDF provides free online tools to convert, merge, split, compress, and sign PDF files. Your use of the website must comply with all applicable laws and these terms.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            You agree not to use SmashPDF for unlawful or harmful activities, including distributing malware or infringing intellectual property rights.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Content and liability</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            The content on SmashPDF is provided "as is" without warranties of any kind. We strive to keep the site available and accurate, but we do not guarantee uninterrupted access or error-free operation.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            SmashPDF is not responsible for any damage or loss that may result from using the site or any files uploaded to the service.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Intellectual property</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            All rights, titles, and interests in the SmashPDF website and its content belong to SmashPDF or our licensors. You may not reproduce or distribute our content without permission.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Modifications</h2>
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
            <a href="mailto:mayanknailwal6@gmail.com" className="text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200">
              mayanknailwal6@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}

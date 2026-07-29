import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Read the SmashPDF privacy policy covering data handling, cookies, and third-party services.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Privacy Policy</p>
        <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">Privacy policy for SmashPDF</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          At SmashPDF, your privacy matters. This policy explains what information we collect, how we use it, and how we keep your data safe.
        </p>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Information we collect</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            SmashPDF does not require account registration to use our tools. We do not collect personal information to access PDF conversion, compression, merging, or signing features.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            If you contact us by email, we may retain your name and email address to respond to your inquiry and provide support.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Cookies and analytics</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            We may use cookies and similar technologies to improve site performance, remember theme preferences, and monitor usage patterns. Any analytics data collected is aggregated and does not identify individual users.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Third-party services</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            SmashPDF may use third-party services such as Google AdSense, hosting providers, or analytics tools. These third parties have their own privacy policies and may collect information in accordance with their terms.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            We do not sell your personal information to third parties.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Data security</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            We take reasonable measures to protect information submitted through our site. However, no online service is completely secure, so we cannot guarantee the security of information transmitted over the internet.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Changes to this policy</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            We may update this privacy policy from time to time. The date of the latest update will always be reflected on this page.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Contact</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            If you have questions about our privacy practices, please contact us at{' '}
            <a href="mailto:mayanknailwal6@gmail.com" className="text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200">
              mayanknailwal6@gmail.com
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}

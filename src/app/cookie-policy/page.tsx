import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Learn how SmashPDF uses cookies and browser storage for analytics, advertising, preferences, and security.",
  alternates: { canonical: "/cookie-policy" },
  openGraph: {
    title: "Cookie Policy | SmashPDF",
    description: "Learn how SmashPDF uses cookies and browser storage.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SmashPDF free online PDF tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cookie Policy | SmashPDF",
    description: "Learn how SmashPDF uses cookies and browser storage.",
    images: ["/og-image.png"],
  },
};

export default function CookiePolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Cookie Policy</p>
        <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">Cookie policy for SmashPDF</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          This policy explains the cookies and browser storage currently used to operate and measure SmashPDF.
        </p>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Essential browser storage</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            SmashPDF stores the selected theme preference in browser local storage so that the interface can remain light or dark across visits. This preference does not contain PDF file contents.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Analytics</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Google Analytics and Vercel Analytics may use cookies or similar measurement technologies to collect page views and aggregate usage information. These services do not receive the contents of files processed inside browser-only tools.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Advertising</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Google AdSense may set cookies or use similar technologies for ad delivery, fraud prevention, personalization, and measurement. You can control or block these technologies through your browser or Google&apos;s ad settings.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Third-party image and script requests</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Some third-party scripts or assets may receive standard request information such as IP address, browser type, and requested resource. Third-party providers handle that data according to their own privacy policies.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Managing cookies</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Browser settings can block or remove cookies and clear local storage. Blocking analytics or advertising cookies may affect ad measurement or personalization but does not disable browser-only PDF tools. For details about file processing, see the <Link href="/privacy-policy" className="text-blue-700 underline dark:text-blue-300">Privacy Policy</Link>.
          </p>
        </section>

        <p className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Last updated: December 24, 2026
        </p>
      </div>
    </main>
  );
}

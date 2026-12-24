import type { Metadata } from "next";
import { PUBLIC_CONTACT_EMAIL } from "@/lib/constants";
import { SERVER_UPLOAD_RETENTION_COPY } from "@/lib/tool-privacy";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Read the SmashPDF privacy policy covering data handling, cookies, and third-party services.",
  alternates: {
    canonical: "/privacy-policy",
  },
  openGraph: {
    title: "Privacy Policy | SmashPDF",
    description: "Read how SmashPDF handles files, retention, cookies, analytics, and third-party services.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SmashPDF free online PDF tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | SmashPDF",
    description: "Read how SmashPDF handles files, retention, cookies, analytics, and third-party services.",
    images: ["/og-image.png"],
  },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Privacy Policy</p>
        <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">Privacy policy for SmashPDF</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          This policy describes how SmashPDF processes files and site data. Last updated: December 21, 2026.
        </p>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">How files are processed</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Browser-based tools process files on your device. This includes Image to PDF, Merge PDF, Split PDF, Compress PDF, PDF to Image, Rotate PDF, Extract Pages, Watermark PDF, Protect PDF, Unlock PDF, OCR PDF, Delete Pages, Reorder Pages, Crop PDF, Redact PDF, PDF to PowerPoint, HTML to PDF, Word to PDF, and Excel to PDF. Protect PDF uses AES-256 encryption in a browser worker; Unlock PDF decrypts a file with its known password in a browser worker. Neither tool uploads the PDF or passwords to SmashPDF.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Sign PDF uploads the selected PDF and signature image to SmashPDF. PDF to Word, PDF to Excel, Summarize PDF, and Translate PDF upload a source PDF for processing or text extraction. Server PDFs are limited to 50 MB; the Sign PDF signature image has its own displayed limit. {SERVER_UPLOAD_RETENTION_COPY} Hosting systems may separately retain request metadata under their own operational logging policies.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">External services and translation</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Translate PDF asks for your consent before uploading the PDF for extraction or sending extracted text to Google Translate. If Google&apos;s translation endpoint fails, the same text may be sent to MyMemory as a fallback. These providers receive text, not the original PDF, and handle it under their own terms and retention policies. Do not translate confidential text unless you are comfortable sharing it with these providers. OCR PDF may download Tesseract engine and language assets; the PDF pages are still processed in the browser.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Contact form submissions are delivered through the SMTP/email provider configured by the site operator. SmashPDF does not sell uploaded files or contact details.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Hosting, analytics, advertising, and cookies</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            The site uses Google Analytics and Vercel Analytics for traffic and usage measurement. These services receive page-view and usage information, not document contents. Google AdSense scripts may display advertising and use cookies or similar technologies for ad delivery and measurement. The hosting provider processes site requests and may keep operational logs. These providers have their own privacy policies and retention practices.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Some blog illustrations are served by Unsplash. Visiting a page that uses one of those images sends a standard image request, including your IP address and browser information, to Unsplash.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Analytics and advertising may use cookies or similar browser technologies according to their respective settings. Theme preferences may be stored in browser local storage. Browser-based file operations use memory while processing; closing the page releases the page&apos;s in-memory working data. Advertising cookies may be controlled through your browser or the ad provider&apos;s settings.
          </p>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            See the <a href="/cookie-policy" className="text-blue-600 hover:text-blue-700 dark:text-blue-300">Cookie Policy</a> for a summary of analytics, advertising, and browser-storage technologies.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Contact messages and retention</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            If you contact us, we use your name, email, and message to respond. The site does not set a fixed deletion period for messages; they may remain in the configured email provider&apos;s mailbox until deleted by the operator.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Your choices and security</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Choose browser-only tools when you do not want a file uploaded. Translation requires a separate consent because text is shared with external providers. No online service can guarantee complete security; keep a separate copy of important documents.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Contact</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            If you have questions about our privacy practices, please contact us at{' '}
            <a href={`mailto:${PUBLIC_CONTACT_EMAIL}`} className="text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200">
              {PUBLIC_CONTACT_EMAIL}
            </a>.
          </p>
        </section>

        <p className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Last updated: December 21, 2026
        </p>
      </div>
    </main>
  );
}

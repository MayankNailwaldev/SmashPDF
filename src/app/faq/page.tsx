import type { Metadata } from "next";
import Link from "next/link";
import { PUBLIC_CONTACT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "PDF Tools FAQ",
  description: "Answers about SmashPDF processing, file limits, privacy, OCR, translation, and free tools.",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "PDF Tools FAQ | SmashPDF",
    description: "Answers about SmashPDF processing, file limits, privacy, OCR, translation, and free tools.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SmashPDF free online PDF tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PDF Tools FAQ | SmashPDF",
    description: "Answers about SmashPDF processing, file limits, privacy, OCR, translation, and free tools.",
    images: ["/og-image.png"],
  },
};

const questions = [
  {
    question: "Where are my files processed?",
    answer: "Each tool page has a processing badge. Browser-based tools, including Protect PDF and Unlock PDF, keep the selected document on your device. Sign PDF, PDF text extraction, Summarize PDF, and Translate PDF upload a PDF to SmashPDF for processing.",
  },
  {
    question: "How long are uploaded files retained?",
    answer: "Successful server requests remove temporary files when processing finishes. A cleanup job checks every five minutes and removes stale workspaces older than 15 minutes. Hosting systems may keep operational request logs under their own retention policies.",
  },
  {
    question: "How do Protect PDF and Unlock PDF handle passwords?",
    answer: "Protect PDF uses AES-256 encryption in a browser worker. You can set a user password and optionally an owner password. Unlock PDF requires a known password and reports when a PDF is not encrypted or the password is wrong. Files and passwords stay in your browser. The unlocked copy is rebuilt from its pages, so interactive forms, bookmarks, attachments, and some metadata may not be retained.",
  },
  {
    question: "What is the maximum PDF file size?",
    answer: "Server-uploaded PDFs are limited to 50 MB. Browser-only tools also show a size limit in their upload control; the amount your device can process may be lower depending on available memory and page count.",
  },
  {
    question: "Does SmashPDF send my document to translation providers?",
    answer: "Translate PDF requires explicit consent before the PDF is uploaded for extraction and extracted text is sent to Google Translate. If Google is unavailable, the text may be sent to MyMemory. Do not use this workflow for confidential text unless you accept that sharing.",
  },
  {
    question: "Can OCR read a scanned document?",
    answer: "OCR PDF uses Tesseract.js in your browser to recognize text in scanned pages and create a searchable PDF. Recognition depends on scan quality, language, handwriting, and page orientation; always review important names and numbers.",
  },
  {
    question: "Will compression keep searchable text?",
    answer: "Compress PDF rasterizes each page into an image, so its output is not searchable or selectable. Use OCR PDF afterward if you need a text layer, and keep the original document in case you need editable content.",
  },
  {
    question: "Does cropping permanently remove hidden PDF content?",
    answer: "No. Crop PDF changes the visible page boundary but does not erase content outside it. Use Redact PDF for permanent visual removal; redaction rasterizes pages and removes their searchable text layer.",
  },
  {
    question: "Is SmashPDF free, and how is it funded?",
    answer: "Core tools are free to use without an account or subscription. Advertising helps pay for hosting and development. Google AdSense, Google Analytics, and Vercel Analytics are disclosed in the Privacy Policy.",
  },
  {
    question: "What if a PDF is password-protected or corrupt?",
    answer: "A protected PDF may need to be unlocked with its known password before editing. Corrupt files may not be readable; try exporting a fresh copy from the original application. SmashPDF does not bypass unknown passwords.",
  },
  {
    question: "How can I contact support?",
    answer: `Use the contact form or email ${PUBLIC_CONTACT_EMAIL}. The contact form uses the deployment's configured mail provider.`,
  },
];

const safeJsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: questions.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

export default function FAQPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">FAQ</p>
          <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">Frequently asked questions</h1>
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">Answers about using SmashPDF, document processing, and privacy.</p>
        </div>

        <div className="space-y-6">
          {questions.map((item) => (
            <section key={item.question} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{item.question}</h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">{item.answer}</p>
            </section>
          ))}
        </div>

        <p className="mt-8 text-slate-600 dark:text-slate-300">
          Read the full <Link href="/privacy-policy" className="text-blue-700 underline dark:text-blue-300">Privacy Policy</Link> or <Link href="/terms-of-service" className="text-blue-700 underline dark:text-blue-300">Terms of Service</Link>.
        </p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />
    </main>
  );
}

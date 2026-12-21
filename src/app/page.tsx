import Hero from "@/components/home/Hero";
import TopTools from "@/components/home/TopTools";
import PopularTools from "@/components/home/PopularTools";
import Link from "next/link";
import posts from "./blog/posts-data";
import { SERVER_UPLOAD_RETENTION_COPY } from "@/lib/tool-privacy";

const homeFaqs = [
  {
    question: "Can I use SmashPDF without creating an account?",
    answer: "Yes. The PDF tools are free to use without an account or subscription.",
  },
  {
    question: "Which tools upload my PDF?",
    answer: "Sign PDF uploads the PDF and signature image. PDF to Word, PDF to Excel, Summarize PDF, and Translate PDF upload a source PDF for server processing. Translate PDF requires consent before extracted text is sent to Google Translate or its MyMemory fallback.",
  },
  {
    question: "Does Compress PDF preserve searchable text?",
    answer: "No. Compress PDF rasterizes each page into an image, so its output is not searchable or selectable. Compare the output size and quality before keeping it.",
  },
];

const homeFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: homeFaqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function Home() {
  return (
    <main>
      <Hero />
      <TopTools />
      <PopularTools />
      <section className="bg-white px-6 py-14 dark:bg-slate-950" aria-labelledby="popular-guides-heading">
        <div className="mx-auto max-w-5xl">
          <h2 id="popular-guides-heading" className="text-3xl font-bold text-slate-900 dark:text-white">Popular PDF guides</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">Practical help for common PDF tasks, including honest notes about file handling and output quality.</p>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <li key={post.slug} className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  <Link href={`/blog/${post.slug}`} className="underline decoration-blue-500 underline-offset-4">{post.title}</Link>
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{post.excerpt}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="bg-white px-6 py-16 dark:bg-slate-950">
        <div className="mx-auto max-w-5xl text-slate-700 dark:text-slate-300">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Free online PDF tools for everyday documents</h2>
          <p className="mt-5 leading-7">
            SmashPDF helps you handle common PDF tasks without installing desktop software. Combine reports with <Link href="/merge-pdf" className="text-blue-700 underline dark:text-blue-300">Merge PDF</Link>, separate pages with <Link href="/split-pdf" className="text-blue-700 underline dark:text-blue-300">Split PDF</Link>, turn scans into searchable files with <Link href="/ocr-pdf" className="text-blue-700 underline dark:text-blue-300">OCR PDF</Link>, or convert images and Office documents to PDF. You can also rotate, crop, reorder, redact, sign, protect, translate, and summarize documents using the dedicated tool pages. Most operations run in your browser and keep the selected file on your device. Sign PDF, PDF to Word, PDF to Excel, Summarize PDF, and Translate PDF upload source PDFs to SmashPDF for processing; Translate PDF asks permission before extracted text is shared with Google Translate or MyMemory. Each page explains its limits and what its output preserves. Compression currently converts pages into JPEG images, which can reduce some files but removes selectable text. Keep your original and inspect important outputs. Core tools are free, require no account, and show whether files are processed locally or uploaded.
          </p>

          <h2 className="mt-10 text-2xl font-bold text-slate-900 dark:text-white">How to use a PDF tool</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-6 leading-7">
            <li>Choose the task that matches the change you need to make.</li>
            <li>Review that tool&apos;s file-size, format, and privacy information before selecting a document.</li>
            <li>Upload or select your file and follow the on-screen options to process it.</li>
            <li>Download the separate result and check the pages before sharing; your source file is not overwritten.</li>
          </ol>

          <h2 className="mt-10 text-2xl font-bold text-slate-900 dark:text-white">Document privacy and processing</h2>
          <p className="mt-3 leading-7">
            Browser-based tools process files on your device. Sign PDF, PDF to Word, PDF to Excel, Summarize PDF, and Translate PDF upload a PDF to SmashPDF. {SERVER_UPLOAD_RETENTION_COPY} See the <Link href="/privacy-policy" className="text-blue-700 underline dark:text-blue-300">Privacy Policy</Link> for external services, logs, and details.
          </p>

          <h2 className="mt-10 text-2xl font-bold text-slate-900 dark:text-white">PDF tools: common questions</h2>
          <div className="mt-4 space-y-5">
            {homeFaqs.map(({ question, answer }) => (
              <section key={question}>
                <h3 className="font-semibold text-slate-900 dark:text-white">{question}</h3>
                <p className="mt-1 leading-7">{answer}</p>
              </section>
            ))}
          </div>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqSchema).replace(/</g, "\\u003c") }}
          />
        </div>
      </section>
    </main>
  );
}
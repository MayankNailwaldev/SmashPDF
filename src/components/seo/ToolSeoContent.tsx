"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { tools } from "@/data/tools";
import { getToolSeoDescription, getToolSeoDetails } from "@/lib/seo";

const siteUrl = "https://smashpdf.online";

const breadcrumbLabels: Record<string, string> = {
  about: "About",
  blog: "Blog",
  contact: "Contact",
  faq: "FAQ",
  "privacy-policy": "Privacy Policy",
  terms: "Terms",
  "terms-of-service": "Terms of Service",
};

const safeJsonLd = (value: unknown) =>
  JSON.stringify(value).replace(/</g, "\\u003c");

export default function ToolSeoContent() {
  const pathname = usePathname() ?? "/";
  const tool = tools.find((entry) => entry.slug === pathname);
  const details = getToolSeoDetails(pathname);
  const description = getToolSeoDescription(pathname);
  const relatedTools = details?.related
    .map((slug) => tools.find((entry) => entry.slug === slug))
    .filter((entry) => entry !== undefined);

  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbItems = [
    { name: "Home", item: siteUrl },
    ...segments.map((segment, index) => {
      const currentPath = `/${segments.slice(0, index + 1).join("/")}`;
      const routeTool = tools.find((entry) => entry.slug === currentPath);
      const name = routeTool?.title ?? breadcrumbLabels[segment] ??
        segment.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
      return { name, item: `${siteUrl}${currentPath}` };
    }),
  ];
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.item,
    })),
  };

  if (!tool || !details || !description) {
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }} />;
  }

  const faqs = [
    { question: `Where is my file processed for ${tool.title}?`, answer: details.privacy },
    { question: `What does ${tool.title} create?`, answer: details.output },
    { question: `What should I check before using ${tool.title}?`, answer: details.tips },
    { question: `What are the limits of ${tool.title}?`, answer: details.limits },
    {
      question: "What if the PDF is password-protected or cannot be read?",
      answer: "A password-protected or corrupt file may not open in this tool. If you know the password, use Unlock PDF first, then return to this page. Never try to access a document you are not authorized to use.",
    },
  ];
  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.title,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web browser",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    url: `${siteUrl}${pathname}`,
    description,
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <>
      <section className="mx-auto mt-16 max-w-5xl px-6 pb-16 text-slate-700 dark:text-slate-300" aria-labelledby="tool-guide-title">
        <h2 id="tool-guide-title" className="text-3xl font-bold text-slate-900 dark:text-white">{tool.title}: practical guide</h2>
        <p className="mt-4 leading-7">{details.intro}</p>

        <h3 className="mt-8 text-2xl font-semibold text-slate-900 dark:text-white">How to use {tool.title}</h3>
        <p className="mt-3 leading-7">{details.workflow}</p>
        <ol className="mt-4 list-decimal space-y-3 pl-6 leading-7">
          {details.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>

        <h3 className="mt-8 text-2xl font-semibold text-slate-900 dark:text-white">Tips for reliable results</h3>
        <p className="mt-3 leading-7">{details.tips}</p>
        <p className="mt-3 leading-7">
          Before you start, check that the chosen document is the correct final version and that the pages you need are present. Keep an untouched source copy until you have opened and reviewed the output. For a long or important document, inspect pages near the beginning, middle, and end rather than assuming every page converted in the same way.
        </p>

        <h3 className="mt-8 text-2xl font-semibold text-slate-900 dark:text-white">File limits and compatibility</h3>
        <p className="mt-3 leading-7">{details.limits}</p>
        <p className="mt-3 leading-7">
          This tool works with the file types described above and may not support unusual encryption, damaged cross-reference data, handwriting, or highly complex layouts. If processing fails, try a fresh export from the original application, reduce the file size, or divide a long document into smaller parts. A successful download is not a substitute for checking the output.
        </p>

        <h3 className="mt-8 text-2xl font-semibold text-slate-900 dark:text-white">Privacy and processing</h3>
        <p className="mt-3 leading-7">{details.privacy}</p>
        <p className="mt-3 leading-7">
          The processing badge near the top of this page identifies whether this particular tool runs in your browser or sends a file to SmashPDF. Translation also requires a separate consent before text is sent to Google Translate or its MyMemory fallback. Review the <Link href="/privacy-policy" className="text-blue-700 underline dark:text-blue-300">Privacy Policy</Link> before using any server-based workflow with sensitive information.
        </p>

        <h3 className="mt-8 text-2xl font-semibold text-slate-900 dark:text-white">Frequently asked questions</h3>
        <div className="mt-4 space-y-5">
          {faqs.map((faq) => (
            <section key={faq.question}>
              <h4 className="font-semibold text-slate-900 dark:text-white">{faq.question}</h4>
              <p className="mt-1 leading-7">{faq.answer}</p>
            </section>
          ))}
        </div>

        {relatedTools && relatedTools.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Related tools</h3>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {relatedTools.map((related) => (
                <li key={related.slug}><Link className="text-blue-700 underline dark:text-blue-300" href={related.slug}>{related.title}</Link></li>
              ))}
            </ul>
          </div>
        )}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(softwareSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />
    </>
  );
}

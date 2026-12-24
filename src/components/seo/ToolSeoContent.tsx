import Link from "next/link";
import { tools } from "@/data/tools";
import { getToolSeoDescription, getToolSeoDetails } from "@/lib/seo";
import { isServerProcessedTool, SERVER_UPLOAD_RETENTION_COPY } from "@/lib/tool-privacy";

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

export default function ToolSeoContent({ slug: pathname }: { slug: string }) {
  const tool = tools.find((entry) => entry.slug === pathname);
  const details = getToolSeoDetails(pathname);
  const description = getToolSeoDescription(pathname);
  const isServerProcessed = isServerProcessedTool(pathname);
  const privacyCopy = details
    ? isServerProcessed
      ? `${details.privacy} ${SERVER_UPLOAD_RETENTION_COPY}`
      : details.privacy
    : "";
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
    { question: `Where is my file processed for ${tool.title}?`, answer: privacyCopy },
    { question: `What does ${tool.title} create?`, answer: details.output },
    { question: `What should I check before using ${tool.title}?`, answer: details.tips },
    { question: `What are the limits of ${tool.title}?`, answer: details.limits },
    {
      question: `Does ${tool.title} change my original file?`,
      answer: "No. The tool creates a separate result for download and does not overwrite the source file on your device.",
    },
    {
      question: `Can I use ${tool.title} for free?`,
      answer: "Yes. This SmashPDF tool is free to use and does not require an account.",
    },
  ];
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
  const softwareApplicationSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.title,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: `${siteUrl}${pathname}`,
    description,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to use ${tool.title}`,
    description,
    step: details.steps.map((text, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: `Step ${index + 1}`,
      text,
    })),
  };

  return (
    <>
      <nav className="mx-auto max-w-5xl px-6 pt-8 text-sm text-slate-600 dark:text-slate-400" aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2">
          {breadcrumbItems.map((item, index) => (
            <li key={item.item} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index === breadcrumbItems.length - 1
                ? <span aria-current="page">{item.name}</span>
                : <Link className="underline underline-offset-4" href={index === 0 ? "/" : item.item.replace(siteUrl, "")}>{item.name}</Link>}
            </li>
          ))}
        </ol>
      </nav>
      <section className="mx-auto mt-16 max-w-5xl px-6 pb-16 text-slate-700 dark:text-slate-300" aria-labelledby="tool-guide-title">
        <h2 id="tool-guide-title" className="text-3xl font-bold text-slate-900 dark:text-white">{tool.title}: practical guide</h2>
        <p className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium dark:border-slate-700 dark:bg-slate-900" role="note">
          {isServerProcessed
            ? "Processing: your selected files are uploaded to SmashPDF for server processing."
            : "Processing: runs in your browser; your selected files stay on your device."}
        </p>
        <p className="mt-4 leading-7">{details.intro}</p>
        <p className="mt-3 leading-7">{details.workflow}</p>
        <p className="mt-3 leading-7">{details.output}</p>
        <p className="mt-3 leading-7">{details.tips}</p>
        <p className="mt-3 leading-7">{details.limits}</p>
        <p className="mt-3 leading-7">
          Before you start, check that you have selected the correct final version and that the pages you need are present. Keep an untouched source copy until you have opened and reviewed the output in a separate PDF viewer. For a long or important document, inspect pages near the beginning, middle, and end rather than assuming every page converted in the same way. This is especially important before signing, sharing, or archiving the result.
        </p>

        <h3 className="mt-8 text-2xl font-semibold text-slate-900 dark:text-white">How to use {tool.title}</h3>
        <ol className="mt-4 list-decimal space-y-3 pl-6 leading-7">
          {details.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>

        <h3 className="mt-8 text-2xl font-semibold text-slate-900 dark:text-white">Privacy and processing</h3>
        <p className="mt-3 leading-7">{privacyCopy}</p>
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(softwareApplicationSchema) }} />
    </>
  );
}

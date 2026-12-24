import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import posts from "../posts-data";
import { tools } from "@/data/tools";

export const dynamic = "force-static";

type Params = { params: Promise<{ slug: string }> };

const relatedToolSlugs: Record<string, string[]> = {
  "how-to-merge-pdfs": ["/merge-pdf", "/reorder-pages", "/split-pdf"],
  "how-to-compress-pdf-without-losing-quality": ["/compress-pdf", "/pdf-to-image", "/ocr-pdf"],
  "best-pdf-editor-2026": ["/merge-pdf", "/delete-pages", "/rotate-pdf"],
  "jpg-vs-png": ["/image-to-pdf", "/pdf-to-image", "/compress-pdf"],
  "convert-pdf-to-word-free": ["/pdf-to-word", "/ocr-pdf", "/word-to-pdf"],
  "reduce-pdf-size-for-email": ["/compress-pdf", "/split-pdf", "/pdf-to-image"],
  "introducing-smashpdf": ["/merge-pdf", "/compress-pdf", "/redact-pdf"],
  "optimizing-pdfs-for-web": ["/compress-pdf", "/pdf-to-image", "/ocr-pdf"],
  "extracting-tables-to-excel": ["/pdf-to-excel", "/ocr-pdf", "/pdf-to-word"],
  "privacy-in-browser-processing": ["/merge-pdf", "/redact-pdf", "/ocr-pdf"],
  "building-a-pdf-workflow": ["/merge-pdf", "/split-pdf", "/reorder-pages"],
  "clean-pdf-metadata": ["/protect-pdf", "/redact-pdf", "/compress-pdf"],
  "how-to-protect-pdf-with-a-password": ["/protect-pdf", "/unlock-pdf", "/redact-pdf"],
  "how-to-split-large-pdf-files": ["/split-pdf", "/extract-pages", "/merge-pdf"],
  "how-to-sign-pdf-documents-online": ["/sign-pdf", "/protect-pdf", "/merge-pdf"],
  "best-free-pdf-tools-for-students": ["/merge-pdf", "/ocr-pdf", "/compress-pdf"],
  "how-to-create-one-pdf-from-multiple-images": ["/image-to-pdf", "/pdf-to-image", "/ocr-pdf"],
};

const getPostTitle = (title: string) => {
  const shortened = title.length > 44 ? `${title.slice(0, 43).trimEnd()}…` : title;
  return `${shortened} | SmashPDF`;
};

const safeJsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

export async function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) return { title: "Post not found" };

  const title = getPostTitle(post.title);
  const canonicalPath = slug === "how-to-merge-two-files-into-one-pdf"
    ? "/blog/how-to-merge-pdfs"
    : `/blog/${slug}`;
  return {
    title: { absolute: title },
    description: post.excerpt.slice(0, 159),
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "article",
      title,
      description: post.excerpt.slice(0, 159),
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      images: [{ url: post.image, width: 1200, height: 630, alt: post.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: post.excerpt.slice(0, 159),
      images: [post.image],
    },
  };
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) notFound();

  const relatedTools = (relatedToolSlugs[post.slug] ?? [])
    .map((toolSlug) => tools.find((tool) => tool.slug === toolSlug))
    .filter((tool) => tool !== undefined);
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.image,
    datePublished: `${post.date}T00:00:00+05:30`,
    dateModified: `${post.updated ?? post.date}T00:00:00+05:30`,
    author: { "@type": "Organization", name: "SmashPDF", url: "https://smashpdf.online/about" },
    publisher: {
      "@type": "Organization",
      name: "SmashPDF",
      logo: { "@type": "ImageObject", url: "https://smashpdf.online/logo.svg" },
    },
    mainEntityOfPage: `https://smashpdf.online/blog/${post.slug}`,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://smashpdf.online/" },
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://smashpdf.online/blog" },
      { "@type": "ListItem", position: 3, name: post.title, item: `https://smashpdf.online/blog/${post.slug}` },
    ],
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-3xl">
        <article className="card overflow-hidden">
          <div className="relative h-72 w-full">
            <Image
              src={post.image}
              alt={post.imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                {post.category}
              </span>
              <span>{post.readTime}</span>
              <time dateTime={post.date}>{post.date}</time>
            </div>
            <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">{post.title}</h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300">{post.excerpt}</p>
            <div className="mt-6 prose max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: post.content }} />

            {relatedTools.length > 0 && (
              <section className="mt-10 border-t border-slate-200 pt-6 dark:border-slate-700" aria-labelledby="related-tools-heading">
                <h2 id="related-tools-heading" className="text-xl font-semibold text-slate-900 dark:text-white">Related tools</h2>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {relatedTools.map((tool) => (
                    <li key={tool.slug}><Link className="text-blue-700 underline dark:text-blue-300" href={tool.slug}>{tool.title}</Link></li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </article>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }} />
    </main>
  );
}

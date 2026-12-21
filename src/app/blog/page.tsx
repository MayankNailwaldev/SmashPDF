import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import posts from "./posts-data";

export const metadata: Metadata = {
  title: "Blog",
  description: "Articles and updates about SmashPDF, PDF tips, and conversion guides.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "SmashPDF Blog",
    description: "Practical guides and updates for everyday PDF workflows.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SmashPDF free online PDF tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SmashPDF Blog",
    description: "Practical guides and updates for everyday PDF workflows.",
    images: ["/og-image.png"],
  },
};

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Blog</p>
          <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">SmashPDF Blog</h1>
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">Guides, release notes, and practical workflows for getting more done with PDFs in your browser.</p>
        </div>

        <div className="grid gap-6">
          {posts.map((post) => (
            <article key={post.slug} className="card overflow-hidden p-0">
              <div className="grid gap-6 grid-cols-1 md:grid-cols-[280px_minmax(0,1fr)]">
                <div className="relative min-h-[220px] w-full">
                  <Image
                    src={post.image}
                    alt={post.imageAlt}
                    fill
                    sizes="(max-width: 767px) 100vw, 280px"
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      {post.category}
                    </span>
                    <span>{post.readTime}</span>
                    <time dateTime={post.date}>{post.date}</time>
                  </div>
                  <h2 className="mt-4 text-2xl font-semibold text-slate-900 dark:text-white">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="mt-3 text-slate-600 dark:text-slate-300">{post.excerpt}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <Link href={`/blog/${post.slug}`} className="btn-primary">Read article</Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

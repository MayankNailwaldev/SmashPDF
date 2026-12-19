import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamic = "force-static";

import posts from "../posts-data";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await params;
  const post = posts.find((entry) => entry.slug === p.slug);
  if (!post) return { title: "Post not found" };
  return {
title: post.title,
description: post.content.replace(/<[^>]+>/g, "").slice(0, 160),
alternates: { canonical: `/blog/${p.slug}` },
  };
}

export default async function PostPage({ params }: Params) {
  const p = await params;
  const post = posts.find((entry) => entry.slug === p.slug);
  if (!post) return notFound();

  return (
<main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
  <div className="mx-auto max-w-3xl">
    <article className="card overflow-hidden">
      <img src={post.image} alt={post.imageAlt} className="h-72 w-full object-cover" />
      <div className="p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            {post.category}
          </span>
          <span>{post.readTime}</span>
          <time>{post.date}</time>
        </div>
        <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">{post.title}</h1>
        <div className="mt-6 prose max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: post.content }} />
      </div>
    </article>
  </div>
</main>
  );
}

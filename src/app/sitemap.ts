import type { MetadataRoute } from "next";
import { tools } from "@/data/tools";
import posts from "./blog/posts-data";

const baseUrl = "https://smashpdf.online";
const staticPages = [
  { path: "", frequency: "weekly" as const, priority: 1 },
  { path: "/about", frequency: "monthly" as const, priority: 0.6 },
  { path: "/faq", frequency: "monthly" as const, priority: 0.6 },
  { path: "/blog", frequency: "weekly" as const, priority: 0.7 },
  { path: "/contact", frequency: "monthly" as const, priority: 0.5 },
  { path: "/privacy-policy", frequency: "yearly" as const, priority: 0.4 },
  { path: "/terms-of-service", frequency: "yearly" as const, priority: 0.4 },
  { path: "/cookie-policy", frequency: "yearly" as const, priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entries: MetadataRoute.Sitemap = [
    ...staticPages.map(({ path, frequency, priority }) => ({
      url: `${baseUrl}${path}`,
      lastModified,
      changeFrequency: frequency,
      priority,
    })),
    ...tools.map((tool) => ({
      url: `${baseUrl}${tool.slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...posts
      .filter((post) => post.slug !== "how-to-merge-two-files-into-one-pdf")
      .map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updated ?? post.date),
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];

  return entries;
}

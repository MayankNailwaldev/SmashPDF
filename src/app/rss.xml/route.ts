import { NextResponse } from "next/server";

import posts from "../blog/posts-data";

function generateRssXml(postsArray: { slug: string; title: string; excerpt: string; date: string }[]) {
  const items = postsArray
    .map(
      (p) => `
  <item>
    <title><![CDATA[${p.title}]]></title>
    <link>https://smashpdf.online/blog/${p.slug}</link>
    <guid>https://smashpdf.online/blog/${p.slug}</guid>
    <pubDate>${new Date(p.date).toUTCString()}</pubDate>
    <description><![CDATA[${p.excerpt}]]></description>
  </item>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>SmashPDF Blog</title>
    <link>https://smashpdf.online/blog</link>
    <description>Latest posts from SmashPDF</description>
    ${items}
  </channel>
</rss>`;
}

export async function GET() {
  const xml = generateRssXml(posts);
  return new NextResponse(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}

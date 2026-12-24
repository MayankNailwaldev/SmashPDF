import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/_next/", "/terms", "/privacy"],
      },
    ],
    sitemap: "https://smashpdf.online/sitemap.xml",
  };
}

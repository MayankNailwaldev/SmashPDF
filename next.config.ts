import type { NextConfig } from "next";

const publicStaticAssets = [
  "/file.svg",
  "/globe.svg",
  "/logo.svg",
  "/next.svg",
  "/og-image.png",
  "/pdf.worker.min.mjs",
  "/vercel.svg",
  "/window.svg",
];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },

  turbopack: {
    root: __dirname,
  },

  async redirects() {
    return [
      {
        source: "/terms",
        destination: "/terms-of-service",
        permanent: true,
      },
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/rss.xml",
        destination: "/rss",
        permanent: true,
      },
    ];
  },

  async headers() {
    const publicAssetCache = {
      key: "Cache-Control",
      value: "public, max-age=2592000, stale-while-revalidate=604800",
    };

    return [
      ...publicStaticAssets.map((source) => ({
        source,
        headers: [publicAssetCache],
      })),
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Service-Worker-Allowed",
            value: "/",
          },
        ],
      },
    ];
  },
};


export default nextConfig;

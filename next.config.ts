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
  turbopack: {
    root: __dirname,
  },

  async redirects() {
    return [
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

    return publicStaticAssets.map((source) => ({
      source,
      headers: [publicAssetCache],
    }));
  },
};


export default nextConfig;

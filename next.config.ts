import type { NextConfig } from "next";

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
};


export default nextConfig;

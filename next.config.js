/** @type {import('next').NextConfig} */
module.exports = {
  turbopack: {
    root: __dirname,
  },

  async redirects() {
    return [
      {
        source: '/rss.xml',
        destination: '/rss',
        permanent: true,
      },
    ];
  },
};

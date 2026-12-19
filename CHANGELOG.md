# Changelog

## 2026-12-19

### Added

- Added browser-side OCR, image-based PDF compression presets, extractive summary controls, and new page editing and conversion tools.
- Added file-processing badges, upload validation, rate limiting, temporary workspace cleanup, and clearer privacy disclosures for server-backed workflows.
- Added tool-specific SEO metadata, canonical URLs, structured data, a generated sitemap, and a 1200×630 PNG social preview.
- Added FAQ and About pages, blog article metadata, related-tool links, and PNG versions of the blog illustrations.

### Changed

- Updated privacy and terms copy to describe file processing, retention, analytics, advertising, cookies, translation providers, and external blog images.
- Updated setup documentation for server dependencies and environment configuration.
- Kept Google Analytics, Google AdSense, and Vercel Analytics; no Umami integration was added.

### Operational notes

- Protect PDF and Unlock PDF require qpdf to be available on the server.
- Server cleanup targets abandoned temporary workspaces older than 15 minutes; deployment behavior should be confirmed for the selected hosting platform.
- Blog publication dates are retained from the existing content data and still need confirmation against the original publishing records.

# SmashPDF upgrade progress

## Phase 1 — Trust and privacy

**Implemented:** Processing-location badges; a centralized public contact address; PDF signature validation and 50 MB server upload limits; in-memory per-IP rate limiting; temporary workspaces and stale-file cleanup; removal of server output storage branches; translation consent before upload/provider sharing; updated privacy policy and terms.

**Operational notes:** Successful server requests remove temporary files at completion. A five-minute janitor targets stale workspaces older than 15 minutes. The in-memory rate limiter is per application instance, so production deployments with multiple instances need a shared or host-level limiter. Protect PDF and Unlock PDF now process locally in browser workers using AES-256.

## Phase 2 — User-facing copy and setup

**Implemented:** Removed developer-facing dependency setup messages from tool UI; documented setup, environment variables, Ghostscript, upload limits, and cleanup; centralized `mayank@smashpdf.online`; corrected title patterns, tool icons, dark-mode toggle semantics, and placeholder image alt text.

## Phase 3 — Tool improvements

**Implemented:** Browser-side image re-encoding with Low/Medium/High compression presets, size comparison, and a no-reduction warning; PDF-to-Word paragraph and heading heuristics plus scanned-file detection; browser-based Tesseract OCR with language selection and progress; OCR link from PDF-to-Word; extractive summary length controls and copy/download; translation-provider disclosure and consent; Delete Pages, Reorder Pages, Crop PDF, Redact PDF, PDF-to-PowerPoint, and HTML-to-PDF; shared upload validation/download helpers; worker-backed merge, split, rotate, extract, delete, reorder, and crop operations; improved upload/progress/reset/error/download flows across several existing tools.

**Known limitations:** Compression and redaction rasterize output pages. Crop changes the visible crop box and does not erase hidden content. PDF-to-PowerPoint slides are page images. PDF-to-Word and PDF-to-Excel do not preserve complex layout or tables. Some remaining legacy tools still need a uniform progress/validation review. Automated sample-PDF tests and CI are not implemented yet.

## Phase 4 — SEO

**Finished so far:** Added unique metadata, canonical URLs, Open Graph images, and Twitter cards for all 24 tool routes; verified each tool guide renders 400–600 words (521–594) with real H2/H3 headings and five FAQs; added WebApplication, FAQPage, and BreadcrumbList JSON-LD for tools; added FAQPage schema to the FAQ page and Article schema plus related-tool links to blog posts; removed the repeated blog tagline; created a 1200×630 PNG site image and converted six SVG blog illustrations into 1200×630 PNGs; added article metadata and unique excerpts; generated a sitemap covering tools, blog posts, and legal pages; corrected robots.txt; added About and FAQ pages and the free/advertising funding note. Search Console verification metadata was already present and remains configured. Disclosed the Unsplash-served blog images in the Privacy Policy.

**Remaining:** The user confirmed the current blog post dates; they remain unchanged. Submit/confirm the sitemap and Search Console property in production. Review the SEO metadata and social cards against the live deployment. Include the remaining manual steps in the final checklist.

## Phase 5 — Performance, accessibility, and quality

**Completed in this pass:** Added dynamic imports for PDF-lib work in Compress, Redact, OCR, and Watermark; PDF.js and Tesseract remain dynamically loaded where used. Added visible focus indicators, corrected Navbar focus-index handling, improved main landmarks and logo image handling, custom 404 and error boundaries, a TypeScript check, browser tests for merge/split/compress/rotate/protect/unlock, and CI for lint, type-check, build, and those tests. The JavaScript-disabled notice was already present.

**Accessibility and mobile checks:** At 360px, checked the homepage, Merge, Compress, and Image to PDF for horizontal overflow; none was observed. Keyboard Tab navigation visibly focuses the logo link and dark-mode toggle. Adjusted the primary blue to improve white-text contrast without changing the layout.

**Still remaining:** Run Lighthouse on mobile for the homepage, Merge, Compress, and Image to PDF; complete a comprehensive keyboard, alt-text, and light/dark contrast audit; and get a successful run of the browser test suite on CI. Local Puppeteer execution is blocked because Windows Application Control prevents Chrome from launching. No Lighthouse scores are available yet.

## Validation notes

- Production build and TypeScript checks pass; the previous Tailwind `@screen` warning is cleared by Task 2.
- Targeted ESLint on the Phase 4 files reports no errors; it retains warnings for the blog index `<img>` and the existing Google Tag Manager script.
- Rendered SEO audit passes for all 24 tools: titles under 60 characters, descriptions under 160, canonical URLs, PNG Open Graph images, Twitter summary cards, and all required structured data.

## Decisions recorded

- Keep Google Analytics, Google AdSense, and Vercel Analytics; do not add Umami.
- Translation keeps Google Translate with MyMemory fallback and requires explicit consent before upload/provider sharing.
- Redaction uses browser-side rasterization; output pages become image-only and are no longer searchable/selectable.

## Follow-up tasks

### Task 1 — Browser-side Protect PDF and Unlock PDF

**Completed:** Replaced server-side Protect/Unlock with AES-256 encryption/decryption in a browser worker using `@cantoo/pdf-lib`; removed the server APIs and dependency check; updated tool copy, FAQs, privacy wording, processing badges, and setup docs. Unlock requires a known password, reports unencrypted input and wrong passwords, and rebuilds an unlocked copy from its pages. Some interactive/document-level features may not carry over.

**Verification:** Sample-PDF checks passed for AES-256 protection, user and owner passwords, wrong-password rejection, correct-password unlock, plain-PDF detection, and page preservation. `npm run build` passes.

### Task 2 — Small fixes

**Completed:** Replaced the remaining `@screen sm` rule with a standard 640px media query; assigned distinct icons to Redact PDF, Translate PDF, and HTML to PDF; expanded the Product footer column to ten tool links and removed its duplicate bottom-row links; ignored the local `.tmp-test/` artifacts. No mobile layout redesign was made.

**Verification:** `npm run build` passes without the `@screen` warning, and `git diff --check` passes.

### Task 3 — Blog dates

**Completed:** The user confirmed all dates currently listed in `src/app/blog/posts-data.ts`. No publication dates were changed.

### Task 4 — Phase 5 quality work

**Implemented:** Lazy-loaded heavy PDF libraries in tool actions; added global keyboard focus styling and Navbar focus handling; corrected homepage/root main landmarks and logo images; added a custom 404 and error boundaries; added a Puppeteer sample-PDF suite for merge, split, compress, rotate, protect, and unlock; and added CI steps for lint, type-check, build, and browser tests.

**Verification:** `npm run lint` passes with two existing warnings (blog index `<img>` and Google Tag Manager script); `npm run typecheck`, `npm run build`, `node --check scripts/test-pdf-tools.mjs`, and `git diff --check` pass. At 360px, the homepage, Merge, Compress, and Image to PDF had no horizontal overflow; keyboard focus was visible on the logo link and dark-mode toggle. Local browser tests could not start because Windows Application Control blocked Chrome, so successful CI execution remains outstanding. Lighthouse was not run and scores are unavailable because a compatible local Chrome runner was not available.

# SmashPDF

SmashPDF is a Next.js PDF toolkit. Most document operations run in the browser; Protect PDF, Unlock PDF, Sign PDF, and text-extraction workflows upload files to the SmashPDF server. Each tool page shows its processing location and relevant limitations.

## Local development

Requirements: Node.js 20 or later, npm, and qpdf on `PATH` for Protect PDF and Unlock PDF.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The `predev` and `prestart` scripts check qpdf and log an error if it is missing; the rest of the site remains available.

## Server dependencies

### qpdf (required for Protect PDF and Unlock PDF)

Install qpdf and make sure `qpdf --version` works in the same environment that runs Next.js:

- Windows: install with Chocolatey (`choco install qpdf`) or Scoop (`scoop install qpdf`).
- macOS: `brew install qpdf`.
- Debian or Ubuntu: `sudo apt install qpdf`.

Restart the development server after installing qpdf so the startup check can detect it.

### Ghostscript (optional)

The current Compress PDF tool uses browser-side processing and does not require Ghostscript. Ghostscript is only needed if a future deployment enables a server-side Ghostscript compression workflow.

- Windows: install the current Ghostscript package from [ghostscript.com](https://ghostscript.com/releases/gsdnld.html).
- macOS: `brew install ghostscript`.
- Debian or Ubuntu: `sudo apt install ghostscript`.

## File handling and limits

- Server-uploaded PDFs are limited to 50 MB and checked for a PDF file signature.
- File-processing API routes allow 10 requests per IP address per 15-minute window on each running server instance. Use a host-level/shared limiter when running multiple instances.
- Protect PDF and Unlock PDF work in a unique temporary directory. The request removes that directory when it finishes; a janitor checks every five minutes and removes stale job directories older than 15 minutes.
- Server operations return output in the response rather than storing it in S3. In-memory request data is released when processing ends.
- Translation is opt-in. After consent, the PDF is uploaded to SmashPDF for text extraction and extracted text may be sent to Google Translate or MyMemory.
- Browser-only tools process data on the user's device. Browser memory and device capacity can limit very large documents.
- OCR PDF runs Tesseract.js in a browser worker. Its engine and language assets may be downloaded by the browser; document pages are not sent to the OCR provider.
- Compress PDF rasterizes pages, so its output is image-only and may be larger than the original. Redact PDF also rasterizes pages; its black boxes cover the page pixels, while Crop PDF changes only the visible page boundary.
- PDF to Word and PDF to Excel extract text on the server; scanned pages may use browser OCR fallback. Complex layouts, tables, and images may not be retained.
- Google Analytics and Vercel Analytics measure site traffic and usage; they receive page-view and usage events, not document files.
- Google AdSense may load advertising and use cookies or similar technologies. See the Privacy Policy for third-party and cookie details.

## Environment variables

Copy `.env.example` to `.env.local` and set values as needed:

| Variable | Purpose |
| --- | --- |
| `SMTP_HOST` | SMTP server used by the contact form |
| `SMTP_PORT` | SMTP port (commonly `587` or `465`) |
| `SMTP_USER` | SMTP account name |
| `SMTP_PASS` | SMTP password or provider key |
| `CONTACT_RECIPIENT` | Optional contact inbox; defaults to `mayank@smashpdf.online` |
| `JWT_SECRET` | Secret used by the authentication endpoints; set a unique, high-entropy value in production |

Do not commit `.env.local` or production credentials. The public contact address is defined once in `src/lib/constants.ts`.

## Useful commands

```powershell
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

`npm run generate-samples` creates local sample documents. `npm run check-ocr` checks optional local OCR dependencies; the browser OCR workflow uses Tesseract.js.

## Deployment

Deploy as a Node.js Next.js application. Install qpdf in the runtime image or host environment if Protect PDF and Unlock PDF should be enabled. Configure SMTP variables in the hosting dashboard to enable server delivery from the contact form. Configure domain email DNS (SPF, DKIM, and DMARC) with your email provider. Add or confirm the Google Search Console property for `https://smashpdf.online` and verify the configured Search Console token.

The privacy policy describes processing paths, cleanup behavior, analytics, advertising, and external translation providers.

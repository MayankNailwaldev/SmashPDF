import { NextResponse } from "next/server";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import {
  checkFileRateLimit,
  rateLimitResponse,
  validatePdfUpload,
} from "@/lib/file-processing";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = checkFileRateLimit(request, "extract");
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  try {
    const form = await request.formData();
    const validation = await validatePdfUpload(form.get("file"));
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: validation.status });
    }

    const pdfModule = await import("pdf-parse");
    const appRequire = createRequire(join(process.cwd(), "package.json"));
    const parserRequire = createRequire(appRequire.resolve("pdf-parse"));
    pdfModule.PDFParse.setWorker(
      pathToFileURL(parserRequire.resolve("pdfjs-dist/legacy/build/pdf.worker.mjs")).href,
    );
    const parser = new pdfModule.PDFParse({
      data: Buffer.from(await validation.file.arrayBuffer()),
      isEvalSupported: false,
    });
    let result: Awaited<ReturnType<typeof parser.getText>>;
    try {
      result = await parser.getText();
    } finally {
      await parser.destroy();
    }
    return NextResponse.json({
      text: String(result.text ?? "").trim(),
      pageTexts: result.pages.map((page) => page.text),
      provider: "pdf-parse",
      serverCouldNotExtract: !String(result.text ?? "").trim(),
    }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("PDF text extraction failed.", error);
    return NextResponse.json(
      { error: "Unable to read this PDF. It may be corrupt or password-protected." },
      { status: 422 },
    );
  }
}

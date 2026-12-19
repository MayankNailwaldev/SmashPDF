import { PDFDocument } from "pdf-lib";
import { MAX_UPLOAD_SIZE } from "@/lib/constants";
import {
  checkFileRateLimit,
  copyToArrayBuffer,
  rateLimitResponse,
  validatePdfUpload,
} from "@/lib/file-processing";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = checkFileRateLimit(request, "merge");
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const { requireAuth } = await import("@/lib/middleware");
  if (!requireAuth(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const files = formData.getAll("files");
    if (files.length < 2) {
      return Response.json({ error: "Upload at least two PDF files to merge." }, { status: 400 });
    }

    const merged = await PDFDocument.create();
    let totalSize = 0;
    for (const value of files) {
      const validation = await validatePdfUpload(value);
      if (!validation.ok) {
        return Response.json({ error: validation.error }, { status: validation.status });
      }
      totalSize += validation.file.size;
      if (totalSize > MAX_UPLOAD_SIZE) {
        return Response.json(
          { error: "The combined PDF files are too large. The total upload limit is 50 MB." },
          { status: 413 },
        );
      }
      const document = await PDFDocument.load(await validation.file.arrayBuffer());
      const pages = await merged.copyPages(document, document.getPageIndices());
      pages.forEach((page) => merged.addPage(page));
    }

    const output = await merged.save();
    return new Response(copyToArrayBuffer(output), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="merged.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF merge failed.", error);
    return Response.json(
      { error: "Unable to merge these files. A PDF may be corrupt or password-protected." },
      { status: 422 },
    );
  }
}

import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import {
  checkFileRateLimit,
  copyToArrayBuffer,
  rateLimitResponse,
  validatePdfUpload,
} from "@/lib/file-processing";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = checkFileRateLimit(request, "split");
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  const { requireAuth } = await import("@/lib/middleware");
  if (!requireAuth(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const validation = await validatePdfUpload(formData.get("file"));
    if (!validation.ok) {
      return Response.json({ error: validation.error }, { status: validation.status });
    }

    const document = await PDFDocument.load(await validation.file.arrayBuffer());
    const archive = new JSZip();

    for (const [index, pageIndex] of document.getPageIndices().entries()) {
      const pageDocument = await PDFDocument.create();
      const [page] = await pageDocument.copyPages(document, [pageIndex]);
      pageDocument.addPage(page);
      archive.file(`${index + 1}.pdf`, await pageDocument.save());
    }

    const output = await archive.generateAsync({ type: "uint8array" });
    return new Response(copyToArrayBuffer(output), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="split-pages.zip"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF split failed.", error);
    return Response.json(
      { error: "Unable to split this PDF. It may be corrupt or password-protected." },
      { status: 422 },
    );
  }
}

import { PDFDocument } from "pdf-lib";
import {
  checkFileRateLimit,
  copyToArrayBuffer,
  rateLimitResponse,
  validatePdfUpload,
} from "@/lib/file-processing";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = checkFileRateLimit(request, "sign");
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  try {
    const formData = await request.formData();
    const validation = await validatePdfUpload(formData.get("file"));
    if (!validation.ok) {
      return Response.json({ error: validation.error }, { status: validation.status });
    }

    const signature = formData.get("signature");
    if (!signature || typeof signature === "string" || typeof signature.arrayBuffer !== "function") {
      return Response.json({ error: "Please upload a PNG or JPEG signature image." }, { status: 400 });
    }
    if (signature.size === 0 || signature.size > 10 * 1024 * 1024) {
      return Response.json({ error: "The signature image must be smaller than 10 MB." }, { status: 413 });
    }

    const signatureBytes = new Uint8Array(await signature.slice(0, 8).arrayBuffer());
    const isPng = signatureBytes.length === 8 &&
      signatureBytes.join(",") === "137,80,78,71,13,10,26,10";
    const isJpeg = signatureBytes.length >= 2 && signatureBytes[0] === 0xff && signatureBytes[1] === 0xd8;
    if (!isPng && !isJpeg) {
      return Response.json({ error: "The signature file is not a valid PNG or JPEG image." }, { status: 415 });
    }

    const pdf = await PDFDocument.load(await validation.file.arrayBuffer());
    const pages = pdf.getPages();
    const pageRaw = formData.get("page");
    const pageIndex = typeof pageRaw === "string" ? Number(pageRaw) : 0;
    if (!Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= pages.length) {
      return Response.json({ error: `Choose a page number from 0 to ${pages.length - 1}.` }, { status: 400 });
    }

    const imageBytes = await signature.arrayBuffer();
    const embedded = isPng ? await pdf.embedPng(imageBytes) : await pdf.embedJpg(imageBytes);
    const page = pages[pageIndex];
    const { width: pageWidth } = page.getSize();
    const imageWidth = Math.min(200, pageWidth * 0.25);
    const scale = imageWidth / embedded.width;
    const width = embedded.width * scale;
    const height = embedded.height * scale;
    const xRaw = formData.get("x");
    const yRaw = formData.get("y");
    const x = typeof xRaw === "string" && xRaw.trim() ? Number(xRaw) : pageWidth - width - 36;
    const y = typeof yRaw === "string" && yRaw.trim() ? Number(yRaw) : 36;
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return Response.json({ error: "The signature position is invalid." }, { status: 400 });
    }
    if (x < 0 || y < 0 || x + width > pageWidth || y + height > page.getSize().height) {
      return Response.json({ error: "The signature position falls outside the PDF page." }, { status: 400 });
    }

    page.drawImage(embedded, { x, y, width, height });
    const output = await pdf.save();
    return new Response(copyToArrayBuffer(output), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="signed.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("PDF signing failed.", error);
    return Response.json(
      { error: "Unable to sign this PDF. It may be corrupt or password-protected." },
      { status: 422 },
    );
  }
}

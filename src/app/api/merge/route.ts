import { PDFDocument } from "pdf-lib";

export async function POST(request: Request) {
  try {
    // require auth
    const { requireAuth } = await import("@/lib/middleware");
    const user = requireAuth(request);
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    const formData = await request.formData();    const files = formData.getAll("files") as any[];
    if (!files || files.length === 0) {      return new Response(JSON.stringify({ error: "No files provided" }), { status: 400 });    }    const merged = await PDFDocument.create();    for (const file of files) {      const arrayBuffer = await file.arrayBuffer();      const doc = await PDFDocument.load(arrayBuffer);      const copied = await merged.copyPages(doc, doc.getPageIndices());      copied.forEach((p) => merged.addPage(p));    }    const mergedBytes = await merged.save();    // If S3 configured, upload and return path, otherwise return file directly    const { uploadBuffer } = await import("@/lib/s3");    if (process.env.S3_BUCKET) {      const key = `merged/${Date.now()}-merged.pdf`;      await uploadBuffer(key, mergedBytes as unknown as ArrayBuffer, "application/pdf");      return new Response(JSON.stringify({ s3Path: `s3://${process.env.S3_BUCKET}/${key}` }), { status: 200 });    }    return new Response(mergedBytes as unknown as ArrayBuffer, {      status: 200,      headers: {        "Content-Type": "application/pdf",        "Content-Disposition": "attachment; filename=merged.pdf",      },    });  } catch (err) {    // eslint-disable-next-line no-console    console.error("API merge error", err);    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });  }}

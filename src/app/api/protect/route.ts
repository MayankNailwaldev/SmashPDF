import { NextResponse } from "next/server";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import {
  checkFileRateLimit,
  rateLimitResponse,
  validatePdfUpload,
  withTemporaryDirectory,
} from "@/lib/file-processing";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const limit = checkFileRateLimit(request, "protect");
  if (!limit.allowed) return rateLimitResponse(limit.retryAfterSeconds);

  try {
    const form = await request.formData();
    const validation = await validatePdfUpload(form.get("file"));
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: validation.status });
    }

    const password = form.get("password");
    if (typeof password !== "string" || password.length === 0 || password.length > 256) {
      return NextResponse.json(
        { error: "Enter a password of 1 to 256 characters." },
        { status: 400 },
      );
    }

    return await withTemporaryDirectory(async (directory) => {
      const inputPath = join(directory, "input.pdf");
      const outputPath = join(directory, "protected.pdf");
      await writeFile(inputPath, Buffer.from(await validation.file.arrayBuffer()));

      const result = spawnSync(
        "qpdf",
        ["--encrypt", password, password, "256", "--", inputPath, outputPath],
        { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 },
      );

      if (result.error) {
        return NextResponse.json(
          { error: "PDF protection is temporarily unavailable on this server." },
          { status: 503 },
        );
      }

      if (result.status !== 0) {
        return NextResponse.json(
          { error: "Unable to protect this PDF. Check that it is a valid, unprotected PDF." },
          { status: 422 },
        );
      }

      const output = await readFile(outputPath);
      if (output.length < 5 || output.subarray(0, 5).toString("ascii") !== "%PDF-") {
        return NextResponse.json(
          { error: "The PDF protection process did not produce a valid PDF." },
          { status: 500 },
        );
      }

      return new NextResponse(output, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="protected.pdf"',
          "Cache-Control": "no-store",
        },
      });
    });
  } catch (error) {
    console.error("PDF protection failed.", error);
    return NextResponse.json(
      { error: "Unable to protect this PDF. Please verify it is a valid PDF and try again." },
      { status: 500 },
    );
  }
}

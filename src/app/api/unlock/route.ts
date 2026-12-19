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
  const limit = checkFileRateLimit(request, "unlock");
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
        { error: "Enter the known PDF password (up to 256 characters)." },
        { status: 400 },
      );
    }

    return await withTemporaryDirectory(async (directory) => {
      const inputPath = join(directory, "input.pdf");
      const passwordPath = join(directory, "password.txt");
      const outputPath = join(directory, "unlocked.pdf");
      await writeFile(inputPath, Buffer.from(await validation.file.arrayBuffer()));
      await writeFile(passwordPath, password, { mode: 0o600 });

      const result = spawnSync(
        "qpdf",
        [`--password-file=${passwordPath}`, "--decrypt", inputPath, outputPath],
        { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 },
      );

      if (result.error) {
        return NextResponse.json(
          { error: "PDF unlocking is temporarily unavailable on this server." },
          { status: 503 },
        );
      }

      if (result.status !== 0) {
        const qpdfMessage = `${result.stderr ?? ""}\n${result.stdout ?? ""}`.toLowerCase();
        const error = qpdfMessage.includes("password")
          ? "The password is incorrect, or this PDF uses an unsupported encryption method."
          : "Unable to unlock this PDF. It may be corrupt or use an unsupported encryption method.";
        return NextResponse.json({ error }, { status: 422 });
      }

      const output = await readFile(outputPath);
      if (output.length < 5 || output.subarray(0, 5).toString("ascii") !== "%PDF-") {
        return NextResponse.json(
          { error: "The PDF unlocking process did not produce a valid PDF." },
          { status: 500 },
        );
      }

      return new NextResponse(output, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="unlocked.pdf"',
          "Cache-Control": "no-store",
        },
      });
    });
  } catch (error) {
    console.error("PDF unlocking failed.", error);
    return NextResponse.json(
      { error: "Unable to unlock this PDF. Verify the file and password, then try again." },
      { status: 500 },
    );
  }
}

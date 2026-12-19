import { mkdir, mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MAX_UPLOAD_SIZE } from "@/lib/constants";

const TEMP_ROOT = join(tmpdir(), "smashpdf-processing");
const TEMP_PREFIX = "job-";
const TEMP_RETENTION_MS = 15 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;

type RateLimitRecord = { count: number; resetAt: number };
const rateLimitRecords = new Map<string, RateLimitRecord>();
const activeDirectories = new Set<string>();

export type PdfValidation =
  | { ok: true; file: File }
  | { ok: false; status: number; error: string };

export function copyToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export async function validatePdfUpload(value: FormDataEntryValue | null): Promise<PdfValidation> {
  if (!value || typeof value === "string" || typeof value.arrayBuffer !== "function") {
    return { ok: false, status: 400, error: "Please upload a PDF file." };
  }

  if (value.size === 0) {
    return { ok: false, status: 400, error: "The uploaded file is empty." };
  }

  if (value.size > MAX_UPLOAD_SIZE) {
    return { ok: false, status: 413, error: "This PDF is too large. The maximum file size is 50 MB." };
  }

  const signature = new Uint8Array(await value.slice(0, 5).arrayBuffer());
  if (signature.length !== 5 || String.fromCharCode(...signature) !== "%PDF-") {
    return { ok: false, status: 415, error: "This file is not a valid PDF. Please choose a PDF and try again." };
  }

  return { ok: true, file: value };
}

export function checkFileRateLimit(
  request: Request,
  route: string,
): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
  const forwardedIp = request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const key = `${route}:${forwardedIp}`;
  const now = Date.now();
  const current = rateLimitRecords.get(key);

  if (!current || current.resetAt <= now) {
    rateLimitRecords.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }

  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true };
}

export function rateLimitResponse(retryAfterSeconds: number): Response {
  return new Response(
    JSON.stringify({ error: "Too many file requests. Please wait a few minutes and try again." }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfterSeconds),
      },
    },
  );
}

async function removeStaleDirectories(): Promise<void> {
  let entries: string[];
  try {
    entries = await readdir(TEMP_ROOT);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return;
    }
    console.error("Unable to inspect SmashPDF temporary files.", error);
    return;
  }

  const now = Date.now();
  for (const entry of entries) {
    if (!entry.startsWith(TEMP_PREFIX)) continue;
    const directory = join(TEMP_ROOT, entry);
    if (activeDirectories.has(directory)) continue;

    try {
      const details = await stat(directory);
      if (now - details.mtimeMs > TEMP_RETENTION_MS) {
        await rm(directory, { recursive: true, force: true });
      }
    } catch (error) {
      console.error("Unable to clean a stale SmashPDF temporary directory.", error);
    }
  }
}

const cleanupTimer = setInterval(() => {
  void removeStaleDirectories();
}, 5 * 60 * 1000);
cleanupTimer.unref();

export async function withTemporaryDirectory<T>(operation: (directory: string) => Promise<T>): Promise<T> {
  await removeStaleDirectories();
  await mkdir(TEMP_ROOT, { recursive: true });
  const directory = await mkdtemp(join(TEMP_ROOT, TEMP_PREFIX));
  activeDirectories.add(directory);

  try {
    return await operation(directory);
  } finally {
    activeDirectories.delete(directory);
    try {
      await rm(directory, { recursive: true, force: true });
    } catch (error) {
      console.error("Unable to remove a SmashPDF temporary directory after processing.", error);
    }
  }
}

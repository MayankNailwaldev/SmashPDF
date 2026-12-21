"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { SERVER_UPLOAD_RETENTION_COPY } from "@/lib/tool-privacy";

export default function SignPdfPage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [output, setOutput] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const onPdfFiles = async (files: File[]) => {
    if (isProcessing) return;
    const file = files[0];
    if (!file) return;
    const validationError = await validatePdfFile(file);
    if (validationError) {
      setPdfFile(null);
      setError(validationError);
      return;
    }
    setPdfFile(file);
    setOutput(null);
    setError(null);
  };

  const onSignatureFiles = (files: File[]) => {
    if (isProcessing) return;
    setSignatureFile(files[0] ?? null);
    setOutput(null);
    setError(null);
  };

  const sign = async () => {
    if (!pdfFile || !signatureFile) return;
    setIsProcessing(true);
    setError(null);
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("file", pdfFile);
      formData.append("signature", signatureFile);
      formData.append("page", String(pageIndex));

      const response = await fetch("/api/sign", { method: "POST", body: formData });
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { error?: unknown } | null;
        throw new Error(typeof body?.error === "string" ? body.error : "Unable to sign this PDF.");
      }
      setOutput(await response.blob());
      setMessage("Signed PDF is ready to download.");
    } catch (signError) {
      setError(signError instanceof Error ? signError.message : "Unable to sign this PDF.");
      console.error("PDF signing failed.", signError);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setPdfFile(null);
    setSignatureFile(null);
    setPageIndex(0);
    setOutput(null);
    setError(null);
    setMessage("");
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">Sign PDF</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Add a PNG or JPEG signature image to a PDF page. The PDF is uploaded to SmashPDF. {SERVER_UPLOAD_RETENTION_COPY}
        </p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose a PDF to sign"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onPdfFiles}
          />
          {pdfFile && <p className="text-sm text-slate-600 dark:text-slate-300">PDF: {pdfFile.name}</p>}

          <FileUpload
            label="Choose a signature image"
            description="Drag and drop a PNG or JPEG image here, or click to browse."
            accept={{ "image/png": [], "image/jpeg": [] }}
            maxSizeMB={10}
            onFiles={onSignatureFiles}
          />
          {signatureFile && <p className="text-sm text-slate-600 dark:text-slate-300">Signature: {signatureFile.name}</p>}

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Page number (starting at 1)
            <input
              type="number"
              min={1}
              value={pageIndex + 1}
              onChange={(event) => setPageIndex(Math.max(0, Number(event.target.value) - 1))}
              className="mt-2 w-32 rounded-xl border border-slate-300 bg-white px-4 py-2 dark:border-slate-700 dark:bg-slate-900"
            />
          </label>

          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}
          {message && <p className="rounded-xl border border-slate-200 bg-white p-4 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" role="status">{message}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={sign} disabled={isProcessing || !pdfFile || !signatureFile} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Signing..." : "Sign PDF"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
            {output && pdfFile && (
              <button type="button" onClick={() => downloadBlob(output, `${getPdfBaseName(pdfFile)}_signed.pdf`)} className="rounded-xl bg-slate-700 px-4 py-2 text-white">
                Download signed PDF
              </button>
            )}
          </div>
          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" aria-label="Uploading and signing PDF" />
              <p className="text-sm text-slate-600 dark:text-slate-300">Uploading and signing securely...</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

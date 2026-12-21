"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { createExcelFromText, extractPdfText } from "@/lib/pdf/convert";
import { parsePdfError } from "@/lib/pdf-utils";
import { SERVER_UPLOAD_RETENTION_COPY } from "@/lib/tool-privacy";

export default function PdfToExcelPage() {
  const [file, setFile] = useState<File | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFiles = async (files: File[]) => {
    if (isProcessing) return;
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setOutput(null);
      setError(validationError);
      return;
    }
    setFile(selected);
    setOutput(null);
    setError(null);
    setMessage(null);
    setProgress(0);
  };

  const convert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setMessage(null);
    setProgress(5);
    try {
      const result = await extractPdfText(file);
      if (!result.text.trim()) throw new Error("No readable text was found. The PDF may be corrupt, password-protected, or scanned.");
      setProgress(70);
      const bytes = await createExcelFromText(result.text);
      setOutput(new Blob([new Uint8Array(bytes).buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }));
      setProgress(100);
      setMessage("Spreadsheet is ready to download.");
    } catch (processingError) {
      setError(parsePdfError(processingError));
      console.error("PDF to Excel failed.", processingError);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setOutput(null);
    setProgress(0);
    setMessage(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">PDF to Excel</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Extract selectable text into a simple spreadsheet. Selectable text is extracted on SmashPDF servers; OCR fallback runs in your browser. {SERVER_UPLOAD_RETENTION_COPY}
        </p>
        <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
          This creates a basic text list; it does not reconstruct complex tables or spreadsheet formulas.
        </p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose a PDF to convert"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />
          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}
          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}
          {message && <p className="rounded-xl border border-slate-200 bg-white p-4 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" role="status">{message}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={convert} disabled={!file || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Converting..." : "Convert to Excel"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
            {output && file && (
              <button type="button" onClick={() => downloadBlob(output, `${getPdfBaseName(file)}.xlsx`)} className="rounded-xl bg-slate-700 px-4 py-2 text-white">
                Download spreadsheet
              </button>
            )}
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">Extracting and converting text: {progress}%</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

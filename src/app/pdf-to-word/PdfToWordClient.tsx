"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { createWordDocx, extractPdfText } from "@/lib/pdf/convert";
import { parsePdfError } from "@/lib/pdf-utils";
import { SERVER_UPLOAD_RETENTION_COPY } from "@/lib/tool-privacy";

export default function PdfToWordPage() {
  const [file, setFile] = useState<File | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanned, setIsScanned] = useState(false);

  const onFiles = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setError(validationError);
      setOutput(null);
      return;
    }
    setFile(selected);
    setOutput(null);
    setError(null);
    setMessage(null);
    setIsScanned(false);
    setProgress(0);
  };

  const convert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setMessage(null);
    setProgress(5);

    try {
      const result = await extractPdfText(file, { allowOcr: false });
      setProgress(70);
      if (result.scanned || !result.text.trim()) {
        setIsScanned(true);
        setProgress(100);
        setMessage("No selectable text was found. This file may be scanned; run OCR first, then upload the OCR PDF here.");
        return;
      }

      const bytes = await createWordDocx(result.pageTexts?.length ? result.pageTexts : result.text);
      setOutput(new Blob([new Uint8Array(bytes).buffer], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }));
      setProgress(100);
      setMessage("Word document is ready to download.");
    } catch (processingError) {
      setError(parsePdfError(processingError));
      console.error("PDF to Word failed.", processingError);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setOutput(null);
    setIsScanned(false);
    setProgress(0);
    setMessage(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">PDF to Word Free Online</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Convert PDF to Word free online with SmashPDF. Extract selectable text into a basic Word document; scanned pages need OCR first, and complex layouts may need cleanup.
        </p>
        <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
          Complex layouts, tables, columns, and images may not carry over. Text is extracted on SmashPDF servers. {SERVER_UPLOAD_RETENTION_COPY}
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

          {isScanned && (
            <a href="/ocr-pdf" className="inline-flex rounded-xl border border-blue-600 px-4 py-2 font-medium text-blue-700 dark:text-blue-300">
              Open OCR PDF
            </a>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={convert} disabled={!file || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Converting..." : "Convert to Word"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">
              Reset
            </button>
            {output && file && (
              <button
                type="button"
                onClick={() => downloadBlob(output, `${getPdfBaseName(file)}.docx`)}
                className="rounded-xl bg-slate-700 px-4 py-2 text-white"
              >
                Download Word document
              </button>
            )}
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" value={progress} max={100}>{progress}%</progress>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Extracting and structuring text: {progress}%</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

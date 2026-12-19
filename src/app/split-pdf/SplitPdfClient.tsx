"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { parsePdfError } from "@/lib/pdf-utils";
import { runPdfWorkerFiles } from "@/lib/pdf-worker-client";

type PageDownload = { name: string; blob: Blob };

export default function SplitPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pageDownloads, setPageDownloads] = useState<PageDownload[]>([]);

  const onFiles = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setPageDownloads([]);
      setError(validationError);
      return;
    }
    setFile(selected);
    setPageDownloads([]);
    setError(null);
    setProgress(0);
    setStatus("");
  };

  const split = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setProgress(1);
    try {
      const fileBytes = await file.arrayBuffer();
      const outputs = await runPdfWorkerFiles({ operation: "split-pdf", fileBytes }, (value, message) => {
        setProgress(value);
        setStatus(message);
      });
      const baseName = getPdfBaseName(file);
      setPageDownloads(outputs.map((bytes, index) => ({
        name: `${baseName}_page_${index + 1}.pdf`,
        blob: new Blob([bytes], { type: "application/pdf" }),
      })));
      setProgress(100);
      setStatus(`${outputs.length} page files are ready.`);
    } catch (processingError) {
      setError(parsePdfError(processingError));
      console.error("PDF split failed.", processingError);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPageDownloads([]);
    setProgress(0);
    setStatus("");
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">Split PDF</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">Split a PDF into individual page files in your browser.</p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose a PDF to split"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />
          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}
          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={split} disabled={!file || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Splitting..." : "Split PDF"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">{status} — {progress}%</p>
            </div>
          )}
          {pageDownloads.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-lg font-semibold">Download split pages</h2>
              <ul className="mt-2 space-y-2">
                {pageDownloads.map((page) => (
                  <li key={page.name}>
                    <button type="button" onClick={() => downloadBlob(page.blob, page.name)} className="text-blue-700 underline dark:text-blue-300">
                      {page.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {status && !isProcessing && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{status}</p>}
        </div>
      </div>
    </main>
  );
}

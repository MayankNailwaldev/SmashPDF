"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { validatePdfFile } from "@/lib/client-file-validation";
import { parsePdfError } from "@/lib/pdf-utils";
import { runPdfWorker } from "@/lib/pdf-worker-client";

const maxCombinedSize = 100 * 1024 * 1024;

export default function MergePdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [output, setOutput] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onFiles = async (selectedFiles: File[]) => {
    const validationErrors = await Promise.all(selectedFiles.map((file) => validatePdfFile(file)));
    const invalidIndex = validationErrors.findIndex(Boolean);
    if (invalidIndex >= 0) {
      setFiles([]);
      setOutput(null);
      setError(`${selectedFiles[invalidIndex].name}: ${validationErrors[invalidIndex]}`);
      return;
    }
    if (selectedFiles.reduce((total, file) => total + file.size, 0) > maxCombinedSize) {
      setFiles([]);
      setOutput(null);
      setError("The combined file size must be 100 MB or less.");
      return;
    }
    setFiles(selectedFiles);
    setOutput(null);
    setError(null);
    setProgress(0);
    setStatus("");
  };

  const merge = async () => {
    if (files.length < 2) {
      setError("Choose at least two PDF files to merge.");
      return;
    }
    setIsProcessing(true);
    setError(null);
    setProgress(1);
    try {
      const buffers = await Promise.all(files.map((file) => file.arrayBuffer()));
      const [first, ...rest] = buffers;
      const bytes = await runPdfWorker({
        operation: "merge-pdfs",
        fileBytes: first,
        fileBytesList: rest,
      }, (value, message) => {
        setProgress(value);
        setStatus(message);
      });
      setOutput(new Blob([bytes], { type: "application/pdf" }));
      setProgress(100);
      setStatus("Merged PDF is ready to download.");
    } catch (processingError) {
      setError(parsePdfError(processingError));
      console.error("PDF merge failed.", processingError);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFiles([]);
    setOutput(null);
    setProgress(0);
    setStatus("");
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">Merge PDFs</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">Combine multiple PDF files into one document in your browser.</p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose PDFs to merge"
            description="Drag and drop PDF files here, or click to browse."
            accept={{ "application/pdf": [] }}
            multiple
            maxSizeMB={50}
            onFiles={onFiles}
          />

          {files.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold">Files to merge</h2>
              <ul className="mt-2 list-inside list-disc text-slate-700 dark:text-slate-300">
                {files.map((file, index) => <li key={`${file.name}-${index}`}>{file.name}</li>)}
              </ul>
            </section>
          )}

          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={merge} disabled={isProcessing || files.length < 2} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Merging..." : "Merge PDFs"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
            {output && <button type="button" onClick={() => downloadBlob(output, "merged.pdf")} className="rounded-xl bg-slate-700 px-4 py-2 text-white">Download merged PDF</button>}
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">{status} — {progress}%</p>
            </div>
          )}
          {status && !isProcessing && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{status}</p>}
        </div>
      </div>
    </main>
  );
}

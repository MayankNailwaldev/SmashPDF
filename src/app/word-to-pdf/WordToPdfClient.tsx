"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { validateDocxFile } from "@/lib/client-file-validation";
import { createPdfFromText, parseDocxText } from "@/lib/pdf/convert";

const outputBaseName = (file: File) =>
  file.name.replace(/\.docx$/i, "").replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_") || "document";

export default function WordToPdfPage() {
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
    const validationError = await validateDocxFile(selected);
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
      const text = await parseDocxText(file);
      if (!text.trim()) throw new Error("No readable text was found in the Word document.");
      setProgress(30);
      const bytes = await createPdfFromText(text, (value) => setProgress(30 + Math.round(value * 0.7)));
      setOutput(new Blob([bytes], { type: "application/pdf" }));
      setProgress(100);
      setMessage("PDF is ready to download.");
    } catch (conversionError) {
      setError(conversionError instanceof Error && conversionError.message.includes("readable text")
        ? conversionError.message
        : "This DOCX file is corrupt or uses unsupported content. Please try a valid Word document.");
      console.error("Word to PDF conversion failed.", conversionError);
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
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">Word to PDF</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Convert text from a DOCX document into a PDF in your browser. Complex formatting, tables, and images may not carry over.
        </p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose a DOCX document"
            description="Drag and drop a DOCX file here, or click to browse."
            accept={{ "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />
          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}
          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}
          {message && <p className="rounded-xl border border-slate-200 bg-white p-4 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" role="status">{message}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={convert} disabled={!file || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Converting..." : "Convert to PDF"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
            {output && file && (
              <button type="button" onClick={() => downloadBlob(output, `${outputBaseName(file)}.pdf`)} className="rounded-xl bg-slate-700 px-4 py-2 text-white">
                Download PDF
              </button>
            )}
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">Reading Word text and creating PDF: {progress}%</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { validateExcelFile } from "@/lib/client-file-validation";
import { convertExcelToPdf } from "@/lib/pdf/convert";

const outputBaseName = (file: File) =>
  file.name.replace(/\.(xlsx|xls)$/i, "").replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_") || "workbook";

export default function ExcelToPdfPage() {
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
    const validationError = await validateExcelFile(selected);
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
      const bytes = await convertExcelToPdf(file, setProgress);
      setOutput(new Blob([bytes], { type: "application/pdf" }));
      setProgress(100);
      setMessage("PDF is ready to download.");
    } catch (conversionError) {
      setError("This workbook is corrupt or unsupported. Please try a valid XLS or XLSX file.");
      console.error("Excel to PDF conversion failed.", conversionError);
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
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">Excel to PDF</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Convert the first worksheet of an Excel workbook into a PDF in your browser.
        </p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose an Excel workbook"
            description="Drag and drop an XLS or XLSX file here, or click to browse."
            accept={{
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [],
              "application/vnd.ms-excel": [],
            }}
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
              <p className="text-sm text-slate-600 dark:text-slate-300">Converting worksheet: {progress}%</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

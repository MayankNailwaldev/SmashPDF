"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { extractPdfText, summarizeText, SummaryLength } from "@/lib/pdf/convert";
import { parsePdfError } from "@/lib/pdf-utils";
import { SERVER_UPLOAD_RETENTION_COPY } from "@/lib/tool-privacy";

export default function SummarizePdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState("");
  const [length, setLength] = useState<SummaryLength>("medium");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFiles = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setError(validationError);
      setSummary("");
      return;
    }
    setFile(selected);
    setSummary("");
    setMessage(null);
    setError(null);
    setProgress(0);
  };

  const summarize = async () => {
    if (!file) return;
    setIsProcessing(true);
    setMessage(null);
    setError(null);
    setProgress(5);

    try {
      const extracted = await extractPdfText(file);
      setProgress(70);
      if (!extracted.text.trim()) {
        throw new Error("No readable text was found. The PDF may be corrupt, password-protected, or scanned.");
      }

      setSummary(summarizeText(extracted.text, length));
      setProgress(100);
      setMessage("Extractive summary ready. The summary is generated in your browser.");
    } catch (processingError) {
      setError(parsePdfError(processingError));
      console.error("Summarize PDF failed.", processingError);
    } finally {
      setIsProcessing(false);
    }
  };

  const copySummary = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setMessage("Summary copied to clipboard.");
    } catch (clipboardError) {
      setError("Could not access the clipboard. Select and copy the summary text instead.");
      console.error("Copy summary failed.", clipboardError);
    }
  };

  const downloadSummary = () => {
    if (!summary) return;
    const filename = file ? `${getPdfBaseName(file)}.summary.txt` : "summary.txt";
    downloadBlob(new Blob([summary], { type: "text/plain;charset=utf-8" }), filename);
  };

  const reset = () => {
    setFile(null);
    setSummary("");
    setProgress(0);
    setMessage(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">PDF Summarizer</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          This is an extractive summary: it selects important sentences from the source rather than writing new text.
        </p>
        <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
          Selectable text is extracted on SmashPDF servers. If OCR is needed, it runs in your browser. The summary is created locally; no AI provider receives your text. {SERVER_UPLOAD_RETENTION_COPY}
        </p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose a PDF to summarize"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />
          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Summary length
            <select
              value={length}
              onChange={(event) => setLength(event.target.value as SummaryLength)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="short">Short</option>
              <option value="medium">Medium</option>
              <option value="long">Long</option>
            </select>
          </label>

          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}
          {message && <p className="rounded-xl border border-slate-200 bg-white p-4 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" role="status">{message}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={summarize} disabled={!file || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Extracting text..." : "Generate summary"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">
              Reset
            </button>
            {summary && (
              <>
                <button type="button" onClick={copySummary} className="rounded-xl border px-4 py-2">Copy summary</button>
                <button type="button" onClick={downloadSummary} className="rounded-xl bg-slate-700 px-4 py-2 text-white">Download summary</button>
              </>
            )}
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" value={progress} max={100}>{progress}%</progress>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Extracting and summarizing: {progress}%</p>
            </div>
          )}

          {summary && (
            <section className="w-full rounded-3xl bg-white p-6 shadow-sm dark:bg-slate-900">
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Summary preview</h2>
              <p className="mt-4 whitespace-pre-wrap text-slate-700 dark:text-slate-200">{summary}</p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

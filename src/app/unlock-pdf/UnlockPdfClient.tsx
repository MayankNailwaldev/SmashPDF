"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { validatePdfFile, getPdfBaseName } from "@/lib/client-file-validation";
import { downloadBlob } from "@/lib/download-file";
import { runPdfSecurityWorker } from "@/lib/pdf-security-worker-client";

export default function UnlockPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);

  const onFiles = async (files: File[]) => {
    if (isProcessing) return;
    setFile(null);
    setOutput(null);
    setError(null);
    const validationError = await validatePdfFile(files[0], 50);
    if (validationError) {
      setError(validationError);
      return;
    }
    setFile(files[0]);
  };

  const unlockPdf = async () => {
    if (!file) return setError("Choose a password-protected PDF first.");
    if (!password) return setError("Enter the known password for this PDF.");

    setIsProcessing(true);
    setError(null);
    setProgress(0);
    setProgressMessage("Starting local decryption...");

    try {
      const bytes = await runPdfSecurityWorker(
        { operation: "unlock", fileBytes: await file.arrayBuffer(), password },
        (value, message) => {
          setProgress(value);
          setProgressMessage(message);
        },
      );
      setOutput(new Blob([bytes], { type: "application/pdf" }));
      setProgress(100);
      setProgressMessage("PDF unlocked. Your file stayed on this device.");
    } catch (processingError) {
      setError(processingError instanceof Error ? processingError.message : "Unable to unlock this PDF.");
      console.error("Browser PDF unlocking failed.", processingError);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPassword("");
    setOutput(null);
    setError(null);
    setProgress(0);
    setProgressMessage("");
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Unlock PDF</p>
          <h1 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Remove password protection</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">Remove encryption from a PDF using its known password. Decryption happens in your browser; the file and password are never uploaded. The rebuilt copy may not retain forms, bookmarks, attachments, or some document metadata.</p>
        </div>

        <div className="mt-12 space-y-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <FileUpload label="Choose protected PDF" description="Drag and drop a protected PDF here, or tap to browse." accept={{ "application/pdf": [] }} multiple={false} maxSizeMB={50} onFiles={onFiles} />

          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}
          {error && <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700 dark:border-red-600 dark:bg-red-950 dark:text-red-300" role="alert">{error}</div>}

          <label className="block space-y-2 text-sm text-slate-700 dark:text-slate-300">
            Known password
            <input type="password" autoComplete="current-password" maxLength={256} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 dark:bg-slate-950" />
          </label>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress} aria-label="Unlocking PDF" />
              <p className="text-sm text-slate-600 dark:text-slate-300">{progressMessage}</p>
            </div>
          )}

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
            <p className="text-sm text-slate-600 dark:text-slate-400">Decryption runs locally in a background worker. Only unlock PDFs you own or are authorized to access.</p>
            <div className="mt-4 flex flex-col gap-3">
              <button type="button" onClick={unlockPdf} disabled={isProcessing || !file || !password} className="btn-primary w-full disabled:opacity-60">
                {isProcessing ? "Decrypting locally..." : "Unlock PDF"}
              </button>
              <button type="button" onClick={reset} disabled={isProcessing} className="w-full rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
              {output && file && (
                <button type="button" onClick={() => downloadBlob(output, `${getPdfBaseName(file)}_unlocked.pdf`)} className="w-full rounded-xl bg-slate-700 px-4 py-3 text-white">
                  Download unlocked PDF
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

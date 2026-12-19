"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { getPdfBaseName } from "@/lib/client-file-validation";
import { downloadBlob } from "@/lib/download-file";

export default function UnlockPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);

  const onFiles = (files: File[]) => {
    if (isProcessing) return;
    setFile(files[0]);
    setOutput(null);
    setError(null);
  };

  const unlockPdf = async () => {
    if (!file) return setError("Upload the protected PDF before removing the password.");
    if (!password) return setError("Enter the known password for this PDF.");

    setIsProcessing(true);
    setError(null);

    try {
      const form = new FormData();
      form.append("file", file);
      form.append("password", password);

      const res = await fetch("/api/unlock", { method: "POST", body: form });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || `Server returned ${res.status}`);
      }

      setOutput(await res.blob());
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An unexpected error occurred.");
      console.error("PDF unlocking request failed.", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPassword("");
    setOutput(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Unlock PDF</p>
          <h1 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Remove password protection</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">Upload a password-protected PDF and provide the known password. The server will remove protection and return the file.</p>
        </div>

        <div className="mt-12 space-y-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <FileUpload label="Upload protected PDF" description="Drag and drop a password-protected PDF file here, or click to browse." accept={{ "application/pdf": [] }} multiple={false} maxSizeMB={50} onFiles={onFiles} />

          {error && <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700 dark:border-red-600 dark:bg-red-950 dark:text-red-300" role="alert">{error}</div>}

          <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            Known password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3" />
          </label>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
            <p className="text-sm text-slate-600 dark:text-slate-400">The PDF is unlocked on our server and returned directly for download. Temporary processing files are removed after the request finishes.</p>
            <div className="flex flex-col gap-3">
              <button onClick={unlockPdf} disabled={isProcessing || !file || !password} className="btn-primary w-full disabled:opacity-60">
                {isProcessing ? "Removing password..." : "Unlock PDF"}
              </button>
              <button type="button" onClick={reset} disabled={isProcessing} className="w-full rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
              {output && file && (
                <button type="button" onClick={() => downloadBlob(output, `${getPdfBaseName(file)}_unlocked.pdf`)} className="w-full rounded-xl bg-slate-700 px-4 py-2 text-white">
                  Download unlocked PDF
                </button>
              )}
            </div>
          </div>
          {isProcessing && <div aria-live="polite"><progress className="w-full" aria-label="Unlocking PDF" /><p className="text-sm">Uploading and unlocking PDF...</p></div>}
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { getPdfBaseName } from "@/lib/client-file-validation";
import { downloadBlob } from "@/lib/download-file";

export default function ProtectPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);

  const onFiles = (files: File[]) => {
    if (isProcessing) return;
    setFile(files[0]);
    setOutput(null);
    setError(null);
  };

  const protectPdf = async () => {
    if (!file) return setError("Upload a PDF before setting a password.");
    if (!password) return setError("Enter a password to protect the PDF.");
    if (password !== confirmPassword) return setError("Passwords do not match.");

    setIsProcessing(true);
    setError(null);

    try {
      const form = new FormData();
      form.append("file", file);
      form.append("password", password);

      const res = await fetch("/api/protect", { method: "POST", body: form });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || `Server returned ${res.status}`);
      }

      setOutput(await res.blob());
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An unexpected error occurred.");
      console.error("PDF protection request failed.", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPassword("");
    setConfirmPassword("");
    setOutput(null);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Protect PDF</p>
          <h1 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Encrypt a PDF</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">Upload a PDF and set a password — the file will be encrypted on the server and returned for download.</p>
        </div>

        <div className="mt-12 space-y-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <FileUpload label="Upload PDF to protect" description="Drag and drop a PDF file here, or click to browse." accept={{ "application/pdf": [] }} multiple={false} maxSizeMB={50} onFiles={onFiles} />

          {error && <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700 dark:border-red-600 dark:bg-red-950 dark:text-red-300" role="alert">{error}</div>}

          <div className="grid gap-6 md:grid-cols-2">
            <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3" />
            </label>
            <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              Confirm password
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3" />
            </label>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
            <p className="text-sm text-slate-600 dark:text-slate-400">The PDF is encrypted on our server and returned directly for download. Temporary processing files are removed after the request finishes.</p>
            <div className="flex flex-col gap-3">
              <button onClick={protectPdf} disabled={isProcessing || !file || !password || !confirmPassword} className="btn-primary w-full disabled:opacity-60">
                {isProcessing ? "Encrypting PDF..." : "Protect PDF"}
              </button>
              <button type="button" onClick={reset} disabled={isProcessing} className="w-full rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
              {output && file && (
                <button type="button" onClick={() => downloadBlob(output, `${getPdfBaseName(file)}_protected.pdf`)} className="w-full rounded-xl bg-slate-700 px-4 py-2 text-white">
                  Download protected PDF
                </button>
              )}
            </div>
          </div>
          {isProcessing && <div aria-live="polite"><progress className="w-full" aria-label="Encrypting PDF" /><p className="text-sm">Uploading and encrypting PDF...</p></div>}
        </div>
      </div>
    </main>
  );
}

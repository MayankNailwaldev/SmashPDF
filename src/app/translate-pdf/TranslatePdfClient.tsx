"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { extractPdfText, translateText } from "@/lib/pdf/convert";
import { parsePdfError } from "@/lib/pdf-utils";
import { SERVER_UPLOAD_RETENTION_COPY } from "@/lib/tool-privacy";

const languages = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "zh-CN", label: "Chinese (Simplified)" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
];

export default function TranslatePdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [output, setOutput] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("es");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [externalConsent, setExternalConsent] = useState(false);

  const onFiles = async (files: File[]) => {
    if (isProcessing) return;
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setOutput("");
      setError(validationError);
      return;
    }
    setFile(selected);
    setOutput("");
    setMessage(null);
    setError(null);
    setExternalConsent(false);
    setProgress(0);
  };

  const translate = async () => {
    if (!file) return;
    if (!externalConsent) {
      setError("Review and accept the data-sharing notice before continuing.");
      return;
    }
    setIsProcessing(true);
    setMessage(null);
    setError(null);
    setProgress(1);

    try {
      const extracted = await extractPdfText(file);
      if (!extracted.text.trim()) {
        throw new Error("No readable text was found. The PDF may be corrupt, password-protected, or scanned.");
      }
      setProgress(30);
      const translated = await translateText(extracted.text, targetLanguage, (value) => {
        setProgress(30 + Math.round(value * 0.7));
      });
      setOutput(translated);
      setProgress(100);
      setMessage("Translation is ready. Text was sent to Google Translate, with MyMemory as a fallback.");
    } catch (processingError) {
      setError(processingError instanceof Error && processingError.message.includes("Translation")
        ? "Translation providers are currently unavailable. Please try again later."
        : parsePdfError(processingError));
      console.error("PDF translation failed.", processingError);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setOutput("");
    setExternalConsent(false);
    setProgress(0);
    setMessage(null);
    setError(null);
  };

  const downloadTranslation = () => {
    if (!output || !file) return;
    downloadBlob(
      new Blob([output], { type: "text/plain;charset=utf-8" }),
      `${getPdfBaseName(file)}.${targetLanguage}.txt`,
    );
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">Translate PDF</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Extract text from a PDF and translate it into another language. The translated output is plain text.
        </p>

        <div className="mt-8 space-y-6">
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
            <p>
              Before continuing: your PDF is uploaded to SmashPDF for text extraction. {SERVER_UPLOAD_RETENTION_COPY} Extracted text is sent to Google Translate; if it fails, text may be sent to MyMemory. Both providers receive text outside your device and have their own data practices. Do not continue with confidential text unless you accept this sharing.
            </p>
            <label className="mt-3 flex items-start gap-3">
              <input
                type="checkbox"
                checked={externalConsent}
                onChange={(event) => setExternalConsent(event.target.checked)}
                className="mt-1"
              />
              <span>I understand and consent to sending this PDF to SmashPDF and extracted text to Google Translate or MyMemory.</span>
            </label>
          </div>

          <FileUpload
            label="Choose a PDF to translate"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />
          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Translate to
            <select
              value={targetLanguage}
              onChange={(event) => setTargetLanguage(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
            >
              {languages.map((language) => <option key={language.code} value={language.code}>{language.label}</option>)}
            </select>
          </label>

          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}
          {message && <p className="rounded-xl border border-slate-200 bg-white p-4 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" role="status">{message}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={translate} disabled={isProcessing || !file || !externalConsent} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Translating..." : "Translate PDF"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
            {output && <button type="button" onClick={downloadTranslation} className="rounded-xl bg-slate-700 px-4 py-2 text-white">Download translation</button>}
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">Extracting and translating text: {progress}%</p>
            </div>
          )}

          {output && (
            <section className="rounded-3xl bg-white p-6 shadow-sm dark:bg-slate-900">
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Translation preview</h2>
              <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap break-words text-sm text-slate-700 dark:text-slate-200">{output}</pre>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

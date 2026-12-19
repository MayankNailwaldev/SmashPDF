"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { validatePdfFile, getPdfBaseName } from "@/lib/client-file-validation";
import { parsePdfError } from "@/lib/pdf-utils";

const presets = {
  low: { label: "Low", scale: 1, quality: 0.42 },
  medium: { label: "Medium", scale: 1.5, quality: 0.62 },
  high: { label: "High", scale: 2, quality: 0.82 },
} as const;

type Preset = keyof typeof presets;

const formatBytes = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function CompressPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<Preset>("medium");
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; size: number; savedPercent: number } | null>(null);

  const onFiles = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setError(validationError);
      setResult(null);
      return;
    }
    setFile(selected);
    setError(null);
    setProgress(0);
    setResult(null);
  };

  const compress = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setProgress(1);

    let destroyLoadingTask: (() => Promise<void>) | null = null;
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
      destroyLoadingTask = () => loadingTask.destroy();
      const source = await loadingTask.promise;
      const output = await PDFDocument.create();
      const options = presets[preset];

      for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
        setProgress(Math.round(((pageNumber - 1) / source.numPages) * 90));
        const page = await source.getPage(pageNumber);
        const baseViewport = page.getViewport({ scale: 1 });
        const maxPixels = 8_000_000;
        const requestedScale = options.scale;
        const pixelScale = Math.min(requestedScale, Math.sqrt(maxPixels / (baseViewport.width * baseViewport.height)));
        const viewport = page.getViewport({ scale: pixelScale });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to create a canvas to compress this PDF.");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: context, viewport }).promise;

        const imageBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (blob) => blob ? resolve(blob) : reject(new Error("Unable to encode a compressed page.")),
            "image/jpeg",
            options.quality,
          );
        });
        const embeddedImage = await output.embedJpg(await imageBlob.arrayBuffer());
        const outputPage = output.addPage([baseViewport.width, baseViewport.height]);
        outputPage.drawImage(embeddedImage, {
          x: 0,
          y: 0,
          width: baseViewport.width,
          height: baseViewport.height,
        });

        canvas.width = 0;
        canvas.height = 0;
        setProgress(Math.round((pageNumber / source.numPages) * 90));
      }

      const compressedBytes = await output.save();
      const blob = new Blob([new Uint8Array(compressedBytes).buffer], { type: "application/pdf" });
      const savedPercent = Math.max(0, ((file.size - blob.size) / file.size) * 100);
      setResult({ blob, size: blob.size, savedPercent });
      setProgress(100);
    } catch (processingError) {
      setError(parsePdfError(processingError));
      console.error("PDF compression failed.", processingError);
    } finally {
      if (destroyLoadingTask) {
        try {
          await destroyLoadingTask();
        } catch (destroyError) {
          console.error("Unable to release the PDF compression worker.", destroyError);
        }
      }
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setProgress(0);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">Compress PDF</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Re-encode pages as optimized images in your browser. This can reduce image-heavy PDFs, but makes text and vector content non-searchable.
        </p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose a PDF to compress"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />

          {file && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Selected: {file.name} ({formatBytes(file.size)})
            </p>
          )}

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Compression preset
            <select
              value={preset}
              onChange={(event) => setPreset(event.target.value as Preset)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
            >
              {Object.entries(presets).map(([value, option]) => (
                <option key={value} value={value}>{option.label}</option>
              ))}
            </select>
          </label>

          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={compress} disabled={!file || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Compressing..." : "Compress PDF"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing && !error} className="rounded-xl border px-4 py-2 disabled:opacity-60">
              Reset
            </button>
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" value={progress} max={100}>{progress}%</progress>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Processing page images: {progress}%</p>
            </div>
          )}

          {result && file && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-lg font-semibold">Compression results</h2>
              <p>Original size: {formatBytes(file.size)}</p>
              <p>New size: {formatBytes(result.size)}</p>
              {result.size < file.size
                ? <p className="text-green-700 dark:text-green-300">Saved {result.savedPercent.toFixed(1)}%.</p>
                : <p className="text-amber-800 dark:text-amber-200">This PDF did not get smaller with the selected preset. Try Low, or keep the original.</p>}
              <button
                type="button"
                onClick={() => downloadBlob(result.blob, `${getPdfBaseName(file)}_compressed.pdf`)}
                className="btn-primary"
              >
                Download compressed PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

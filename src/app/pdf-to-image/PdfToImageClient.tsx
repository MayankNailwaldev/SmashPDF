"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { parsePdfError } from "@/lib/pdf-utils";

type RenderedImage = { pageNumber: number; blob: Blob; url: string; width: number; height: number };

export default function PdfToImagePage() {
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<RenderedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => {
    images.forEach((image) => URL.revokeObjectURL(image.url));
  }, [images]);

  const onFiles = async (files: File[]) => {
    if (isProcessing) return;
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setImages([]);
      setError(validationError);
      return;
    }
    setFile(selected);
    setImages([]);
    setProgress(0);
    setStatus("");
    setError(null);
  };

  const renderPages = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setProgress(1);
    let destroyLoadingTask: (() => Promise<void>) | null = null;
    const rendered: RenderedImage[] = [];
    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
      destroyLoadingTask = () => loadingTask.destroy();
      const document = await loadingTask.promise;

      for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
        setStatus(`Rendering page ${pageNumber} of ${document.numPages}...`);
        setProgress(Math.round(((pageNumber - 1) / document.numPages) * 90));
        const page = await document.getPage(pageNumber);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(2, Math.sqrt(8_000_000 / (baseViewport.width * baseViewport.height)));
        const viewport = page.getViewport({ scale });
        const canvas = window.document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to create a canvas to render this PDF.");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: context, viewport }).promise;
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Unable to encode a PDF page image.")), "image/jpeg", 0.9);
        });
        rendered.push({
          pageNumber,
          blob,
          url: URL.createObjectURL(blob),
          width: canvas.width,
          height: canvas.height,
        });
        canvas.width = 0;
        canvas.height = 0;
        setProgress(Math.round((pageNumber / document.numPages) * 90));
      }

      setImages(rendered);
      setProgress(100);
      setStatus("All pages are ready to download.");
    } catch (renderError) {
      rendered.forEach((image) => URL.revokeObjectURL(image.url));
      setImages([]);
      setError(parsePdfError(renderError));
      console.error("PDF to image conversion failed.", renderError);
    } finally {
      if (destroyLoadingTask) await destroyLoadingTask();
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setImages([]);
    setProgress(0);
    setStatus("");
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">PDF to Image</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">Render PDF pages as high-quality JPEG images in your browser.</p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose a PDF to convert"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />
          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}
          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={renderPages} disabled={!file || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Rendering..." : "Render pages"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">{status} — {progress}%</p>
            </div>
          )}

          {images.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {images.map((image) => (
                <section key={image.pageNumber} className="rounded-xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                  <Image src={image.url} alt={`PDF page ${image.pageNumber}`} width={image.width} height={image.height} unoptimized className="h-auto w-full" />
                  <button
                    type="button"
                    onClick={() => file && downloadBlob(image.blob, `${getPdfBaseName(file)}_page_${image.pageNumber}.jpg`)}
                    className="mt-3 inline-block text-blue-700 underline dark:text-blue-300"
                  >
                    Download page {image.pageNumber}
                  </button>
                </section>
              ))}
            </div>
          )}
          {status && !isProcessing && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{status}</p>}
        </div>
      </div>
    </main>
  );
}

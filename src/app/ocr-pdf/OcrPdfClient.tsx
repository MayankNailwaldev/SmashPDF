"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { parsePdfError } from "@/lib/pdf-utils";

const languages = [
  { code: "eng", label: "English" },
  { code: "spa", label: "Spanish" },
  { code: "fra", label: "French" },
  { code: "deu", label: "German" },
  { code: "ita", label: "Italian" },
  { code: "por", label: "Portuguese" },
];

export default function OcrPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState("eng");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recognizedText, setRecognizedText] = useState("");
  const [output, setOutput] = useState<Blob | null>(null);

  const onFiles = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setError(validationError);
      setOutput(null);
      return;
    }
    setFile(selected);
    setError(null);
    setProgress(0);
    setRecognizedText("");
    setOutput(null);
  };

  const runOcr = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setProgress(1);
    setStatus("Starting OCR...");

    let destroyLoadingTask: (() => Promise<void>) | null = null;
    let worker: Awaited<ReturnType<(typeof import("tesseract.js"))["createWorker"]>> | null = null;
    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
      destroyLoadingTask = () => loadingTask.destroy();
      const source = await loadingTask.promise;
      const tesseract = await import("tesseract.js");
      const { PDFDocument } = await import("pdf-lib");
      let activePageNumber = 0;
      worker = await tesseract.createWorker({
        logger: (event: { status: string; progress: number }) => {
          setStatus(event.status);
          const withinPage = Math.max(0, Math.min(1, event.progress || 0));
          const pageWidth = 90 / source.numPages;
          const pageStart = (activePageNumber / source.numPages) * 90;
          setProgress(Math.min(99, Math.round(pageStart + withinPage * pageWidth)));
        },
      });
      await worker.load();
      await worker.loadLanguage(language);
      await worker.initialize(language);

      const outputPdf = await PDFDocument.create();
      const textPages: string[] = [];

      for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
        const pageBase = Math.round(((pageNumber - 1) / source.numPages) * 90);
        setProgress(pageBase);
        setStatus(`Rendering page ${pageNumber} of ${source.numPages}...`);
        const page = await source.getPage(pageNumber);
        const scale = 1.5;
        const viewport = page.getViewport({ scale });
        const baseViewport = page.getViewport({ scale: 1 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to create a canvas to read this PDF.");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: context, viewport }).promise;

        activePageNumber = pageNumber - 1;
        const recognition = await worker.recognize(canvas, {}, { pdf: true });
        textPages.push(recognition.data.text.trim());
        const pagePdfBytes = recognition.data.pdf;
        if (!pagePdfBytes?.length) {
          throw new Error("OCR could not produce a searchable PDF page. Please try another file.");
        }
        const recognizedPage = await PDFDocument.load(new Uint8Array(pagePdfBytes));
        const generatedPage = recognizedPage.getPage(0);
        const generatedSize = generatedPage.getSize();
        generatedPage.scaleContent(
          baseViewport.width / generatedSize.width,
          baseViewport.height / generatedSize.height,
        );
        generatedPage.setSize(baseViewport.width, baseViewport.height);
        const [copiedPage] = await outputPdf.copyPages(recognizedPage, [0]);
        outputPdf.addPage(copiedPage);

        canvas.width = 0;
        canvas.height = 0;
        setProgress(Math.round((pageNumber / source.numPages) * 90));
      }

      const pdfBytes = await outputPdf.save();
      setOutput(new Blob([new Uint8Array(pdfBytes).buffer], { type: "application/pdf" }));
      setRecognizedText(textPages.join("\n\n"));
      setProgress(100);
      setStatus("OCR complete.");
    } catch (processingError) {
      setError(parsePdfError(processingError));
      console.error("Browser OCR failed.", processingError);
    } finally {
      try {
        if (worker) await worker.terminate();
      } catch (terminateError) {
        console.error("Unable to stop the OCR worker.", terminateError);
      }
      try {
        if (destroyLoadingTask) await destroyLoadingTask();
      } catch (destroyError) {
        console.error("Unable to release the OCR PDF worker.", destroyError);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const reset = () => {
    setFile(null);
    setError(null);
    setProgress(0);
    setStatus("");
    setRecognizedText("");
    setOutput(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">OCR PDF</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Create a searchable PDF from scanned pages using Tesseract.js in your browser. The PDF stays on your device.
        </p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose a scanned PDF"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />

          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            OCR language
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
            >
              {languages.map((option) => <option key={option.code} value={option.code}>{option.label}</option>)}
            </select>
          </label>

          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={runOcr} disabled={!file || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Recognizing text..." : "Create searchable PDF"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">
              Reset
            </button>
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" value={progress} max={100}>{progress}%</progress>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{status} — {progress}%</p>
            </div>
          )}

          {output && file && (
            <button
              type="button"
              onClick={() => downloadBlob(output, `${getPdfBaseName(file)}_ocr.pdf`)}
              className="btn-primary"
            >
              Download searchable PDF
            </button>
          )}

          {recognizedText && (
            <details className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
              <summary className="cursor-pointer font-semibold">Review recognized text</summary>
              <pre className="mt-4 max-h-80 overflow-auto whitespace-pre-wrap text-sm">{recognizedText}</pre>
            </details>
          )}
        </div>
      </div>
    </main>
  );
}

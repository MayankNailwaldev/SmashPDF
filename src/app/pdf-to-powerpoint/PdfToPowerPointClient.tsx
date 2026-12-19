"use client";

import { useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { parsePdfError } from "@/lib/pdf-utils";

const slideWidth = 13.333;
const slideHeight = 7.5;

export default function PdfToPowerPointPage() {
  const [file, setFile] = useState<File | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFiles = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setOutput(null);
      setError(validationError);
      return;
    }
    setFile(selected);
    setOutput(null);
    setError(null);
    setProgress(0);
    setStatus("");
  };

  const convert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setProgress(1);
    let destroyLoadingTask: (() => Promise<void>) | null = null;
    try {
      const [pdfjs, pptxModule] = await Promise.all([
        import("pdfjs-dist/legacy/build/pdf"),
        import("pptxgenjs"),
      ]);
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
      destroyLoadingTask = () => loadingTask.destroy();
      const source = await loadingTask.promise;
      const PowerPoint = pptxModule.default;
      const presentation = new PowerPoint();
      presentation.layout = "LAYOUT_WIDE";
      presentation.author = "SmashPDF";
      presentation.subject = "Slides converted from PDF pages";
      presentation.title = file.name.replace(/\.pdf$/i, "");

      for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
        setStatus(`Converting page ${pageNumber} of ${source.numPages}...`);
        setProgress(Math.round(((pageNumber - 1) / source.numPages) * 90));
        const page = await source.getPage(pageNumber);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(1.5, Math.sqrt(8_000_000 / (baseViewport.width * baseViewport.height)));
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to create a canvas to convert this PDF.");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: context, viewport }).promise;
        const imageData = canvas.toDataURL("image/jpeg", 0.88);
        const slide = presentation.addSlide();
        const imageAspect = canvas.width / canvas.height;
        const slideAspect = slideWidth / slideHeight;
        const imageWidth = imageAspect > slideAspect ? slideWidth : slideHeight * imageAspect;
        const imageHeight = imageAspect > slideAspect ? slideWidth / imageAspect : slideHeight;
        slide.addImage({
          data: imageData,
          x: (slideWidth - imageWidth) / 2,
          y: (slideHeight - imageHeight) / 2,
          w: imageWidth,
          h: imageHeight,
        });
        canvas.width = 0;
        canvas.height = 0;
        setProgress(Math.round((pageNumber / source.numPages) * 90));
      }

      setStatus("Building PowerPoint file...");
      const result = await presentation.write({ outputType: "blob" });
      if (!(result instanceof Blob)) throw new Error("The browser could not create the PowerPoint file.");
      setOutput(result);
      setProgress(100);
      setStatus("PowerPoint file is ready to download.");
    } catch (processingError) {
      setError(parsePdfError(processingError));
      console.error("PDF to PowerPoint failed.", processingError);
    } finally {
      if (destroyLoadingTask) await destroyLoadingTask();
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setOutput(null);
    setProgress(0);
    setStatus("");
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">PDF to PowerPoint</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Turn each PDF page into a slide image. The slide layout is preserved visually, but text and graphics are not individually editable.
        </p>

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
            <button type="button" onClick={convert} disabled={!file || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Converting..." : "Convert to PowerPoint"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
            {output && file && (
              <button type="button" onClick={() => downloadBlob(output, `${getPdfBaseName(file)}.pptx`)} className="rounded-xl bg-slate-700 px-4 py-2 text-white">
                Download PowerPoint
              </button>
            )}
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">{status} — {progress}%</p>
            </div>
          )}
          {status && !isProcessing && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{status}</p>}
        </div>
      </div>
    </main>
  );
}

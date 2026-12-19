"use client";

import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import Image from "next/image";
import FileUpload from "@/components/upload/FileUpload";
import { downloadBlob } from "@/lib/download-file";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { parsePdfError } from "@/lib/pdf-utils";

type Redaction = { x: number; y: number; width: number; height: number };
type RedactionPage = { pageNumber: number; src: string; width: number; height: number; boxes: Redaction[] };
type DragBox = { pageNumber: number; box: Redaction };

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export default function RedactPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<RedactionPage[]>([]);
  const [dragBox, setDragBox] = useState<DragBox | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [isLoadingPages, setIsLoadingPages] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const dragStart = useRef<{ pageNumber: number; x: number; y: number } | null>(null);

  const onFiles = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setPages([]);
      setError(validationError);
      return;
    }

    setFile(selected);
    setPages([]);
    setOutput(null);
    setError(null);
    setProgress(0);
    setIsLoadingPages(true);
    let destroyLoadingTask: (() => Promise<void>) | null = null;
    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await selected.arrayBuffer()) });
      destroyLoadingTask = () => loadingTask.destroy();
      const source = await loadingTask.promise;
      const rendered: RedactionPage[] = [];

      for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
        setStatus(`Preparing page ${pageNumber} of ${source.numPages}...`);
        const page = await source.getPage(pageNumber);
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(1.5, Math.sqrt(6_000_000 / (baseViewport.width * baseViewport.height)));
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to create a canvas to preview this PDF.");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: context, viewport }).promise;
        rendered.push({
          pageNumber,
          src: canvas.toDataURL("image/jpeg", 0.82),
          width: baseViewport.width,
          height: baseViewport.height,
          boxes: [],
        });
        canvas.width = 0;
        canvas.height = 0;
        setPages([...rendered]);
        setProgress(Math.round((pageNumber / source.numPages) * 100));
      }
      setStatus("Draw over every area you want permanently covered.");
    } catch (previewError) {
      setFile(null);
      setError(parsePdfError(previewError));
      setStatus("");
    } finally {
      if (destroyLoadingTask) await destroyLoadingTask();
      setIsLoadingPages(false);
    }
  };

  const getPosition = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: clamp((event.clientX - bounds.left) / bounds.width),
      y: clamp((event.clientY - bounds.top) / bounds.height),
    };
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>, pageNumber: number) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const position = getPosition(event);
    dragStart.current = { pageNumber, ...position };
    setDragBox({ pageNumber, box: { x: position.x, y: position.y, width: 0, height: 0 } });
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>, pageNumber: number) => {
    const start = dragStart.current;
    if (!start || start.pageNumber !== pageNumber) return;
    const position = getPosition(event);
    setDragBox({
      pageNumber,
      box: {
        x: Math.min(start.x, position.x),
        y: Math.min(start.y, position.y),
        width: Math.abs(position.x - start.x),
        height: Math.abs(position.y - start.y),
      },
    });
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>, pageNumber: number) => {
    onPointerMove(event, pageNumber);
    const start = dragStart.current;
    const position = getPosition(event);
    if (start && start.pageNumber === pageNumber) {
      const box = {
        x: Math.min(start.x, position.x),
        y: Math.min(start.y, position.y),
        width: Math.abs(position.x - start.x),
        height: Math.abs(position.y - start.y),
      };
      if (box.width > 0.003 && box.height > 0.003) {
        setPages((current) => current.map((page) => page.pageNumber === pageNumber
          ? { ...page, boxes: [...page.boxes, box] }
          : page));
      }
    }
    dragStart.current = null;
    setDragBox(null);
  };

  const removeBox = (pageNumber: number, boxIndex: number) => {
    setPages((current) => current.map((page) => page.pageNumber === pageNumber
      ? { ...page, boxes: page.boxes.filter((_, index) => index !== boxIndex) }
      : page));
  };

  const redact = async () => {
    if (!file) return;
    if (!pages.some((page) => page.boxes.length > 0)) {
      setError("Draw at least one redaction box before creating the redacted PDF.");
      return;
    }
    setIsProcessing(true);
    setError(null);
    setOutput(null);
    let destroyLoadingTask: (() => Promise<void>) | null = null;
    try {
      const { PDFDocument } = await import("pdf-lib");
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
      destroyLoadingTask = () => loadingTask.destroy();
      const source = await loadingTask.promise;
      const outputPdf = await PDFDocument.create();

      for (const redactionPage of pages) {
        setStatus(`Applying permanent redactions to page ${redactionPage.pageNumber} of ${pages.length}...`);
        setProgress(Math.round(((redactionPage.pageNumber - 1) / pages.length) * 90));
        const page = await source.getPage(redactionPage.pageNumber);
        const viewport = page.getViewport({ scale: 1 });
        const scale = Math.min(1.5, Math.sqrt(6_000_000 / (viewport.width * viewport.height)));
        const renderViewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to create a canvas to redact this PDF.");
        canvas.width = Math.ceil(renderViewport.width);
        canvas.height = Math.ceil(renderViewport.height);
        await page.render({ canvasContext: context, viewport: renderViewport }).promise;

        context.fillStyle = "#000000";
        redactionPage.boxes.forEach((box) => {
          context.fillRect(
            box.x * canvas.width,
            box.y * canvas.height,
            box.width * canvas.width,
            box.height * canvas.height,
          );
        });

        const imageBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (blob) => blob ? resolve(blob) : reject(new Error("Unable to encode a redacted page.")),
            "image/png",
          );
        });
        const image = await outputPdf.embedPng(await imageBlob.arrayBuffer());
        const outputPage = outputPdf.addPage([viewport.width, viewport.height]);
        outputPage.drawImage(image, { x: 0, y: 0, width: viewport.width, height: viewport.height });
        canvas.width = 0;
        canvas.height = 0;
      }

      const bytes = await outputPdf.save();
      setOutput(new Blob([new Uint8Array(bytes).buffer], { type: "application/pdf" }));
      setProgress(100);
      setStatus("Redacted PDF is ready to download.");
    } catch (processingError) {
      setError(parsePdfError(processingError));
      console.error("PDF redaction failed.", processingError);
    } finally {
      if (destroyLoadingTask) await destroyLoadingTask();
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPages([]);
    setOutput(null);
    setProgress(0);
    setStatus("");
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">Redact PDF</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Drag across text or images to mark them for permanent removal. Files are processed in your browser and never uploaded.
        </p>
        <p className="mt-2 text-center text-sm font-medium text-amber-800 dark:text-amber-200">
          Redaction flattens every page into an image. Output text is no longer searchable or selectable, and the file may grow.
        </p>

        <div className="mt-8 space-y-6">
          <FileUpload
            label="Choose a PDF to redact"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />
          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}

          {isLoadingPages && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">{status}</p>
            </div>
          )}

          {pages.length > 0 && (
            <div className="space-y-6">
              <p className="text-sm text-slate-700 dark:text-slate-200">Draw over redaction areas with your pointer or finger. Review every page before saving.</p>
              {pages.map((page) => (
                <section key={page.pageNumber} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                  <h2 className="mb-3 font-semibold">Page {page.pageNumber}</h2>
                  <div
                    className="relative mx-auto w-full max-w-3xl touch-none select-none"
                    onPointerDown={(event) => onPointerDown(event, page.pageNumber)}
                    onPointerMove={(event) => onPointerMove(event, page.pageNumber)}
                    onPointerUp={(event) => onPointerUp(event, page.pageNumber)}
                    onPointerCancel={() => { dragStart.current = null; setDragBox(null); }}
                    aria-label={`Draw redaction boxes on page ${page.pageNumber}`}
                  >
                    <Image
                      src={page.src}
                      alt={`Page ${page.pageNumber} preview`}
                      width={page.width}
                      height={page.height}
                      unoptimized
                      className="block h-auto w-full"
                      draggable={false}
                    />
                    {page.boxes.map((box, index) => (
                      <span
                        key={`${page.pageNumber}-${index}`}
                        className="pointer-events-none absolute bg-black"
                        style={{ left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.width * 100}%`, height: `${box.height * 100}%` }}
                        aria-hidden="true"
                      />
                    ))}
                    {dragBox?.pageNumber === page.pageNumber && (
                      <span
                        className="pointer-events-none absolute border-2 border-red-600 bg-black/70"
                        style={{ left: `${dragBox.box.x * 100}%`, top: `${dragBox.box.y * 100}%`, width: `${dragBox.box.width * 100}%`, height: `${dragBox.box.height * 100}%` }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  {page.boxes.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {page.boxes.map((_, index) => (
                        <li key={index}>
                          <button type="button" onClick={() => removeBox(page.pageNumber, index)} className="rounded border px-2 py-1 text-sm">
                            Remove redaction {index + 1}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          )}

          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={redact} disabled={!file || isLoadingPages || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Applying redactions..." : "Create redacted PDF"}
            </button>
            <button type="button" onClick={reset} disabled={isLoadingPages || isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
            {output && file && (
              <button type="button" onClick={() => downloadBlob(output, `${getPdfBaseName(file)}_redacted.pdf`)} className="rounded-xl bg-slate-700 px-4 py-2 text-white">
                Download redacted PDF
              </button>
            )}
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">{status}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

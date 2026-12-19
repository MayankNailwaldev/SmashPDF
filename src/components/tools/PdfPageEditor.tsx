"use client";

import { DragEvent, useState } from "react";
import Image from "next/image";
import FileUpload from "@/components/upload/FileUpload";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { downloadBlob } from "@/lib/download-file";
import { parsePdfError, generatePdfThumbnails, PdfThumbnail } from "@/lib/pdf-utils";
import { runPdfWorker, PdfWorkerOperation } from "@/lib/pdf-worker-client";

type EditorOperation = Extract<PdfWorkerOperation, "delete-pages" | "reorder-pages" | "crop-pages">;

const config: Record<EditorOperation, { title: string; description: string; action: string; suffix: string }> = {
  "delete-pages": {
    title: "Delete PDF Pages",
    description: "Choose pages to remove, then save the remaining pages as a new PDF.",
    action: "Delete selected pages",
    suffix: "pages_deleted",
  },
  "reorder-pages": {
    title: "Reorder PDF Pages",
    description: "Drag page thumbnails into a new order. Use the Move up and Move down buttons for keyboard access.",
    action: "Save new page order",
    suffix: "pages_reordered",
  },
  "crop-pages": {
    title: "Crop PDF",
    description: "Set a percentage to trim from each edge of every page. Cropping changes the visible page area.",
    action: "Crop PDF",
    suffix: "cropped",
  },
};

export default function PdfPageEditor({ operation }: { operation: EditorOperation }) {
  const tool = config[operation];
  const [file, setFile] = useState<File | null>(null);
  const [thumbnails, setThumbnails] = useState<PdfThumbnail[]>([]);
  const [order, setOrder] = useState<number[]>([]);
  const [removedPages, setRemovedPages] = useState<Set<number>>(new Set());
  const [cropPercent, setCropPercent] = useState({ top: 5, right: 5, bottom: 5, left: 5 });
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [isLoadingPages, setIsLoadingPages] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<Blob | null>(null);
  const [draggedPage, setDraggedPage] = useState<number | null>(null);

  const onFiles = async (files: File[]) => {
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setThumbnails([]);
      setError(validationError);
      return;
    }

    setFile(selected);
    setThumbnails([]);
    setOrder([]);
    setRemovedPages(new Set());
    setOutput(null);
    setError(null);
    setProgress(0);
    setIsLoadingPages(true);
    setStatus("Reading PDF pages...");
    try {
      const pages = await generatePdfThumbnails(selected, (message, value) => {
        setStatus(message);
        setProgress(value);
      });
      setThumbnails(pages);
      setOrder(pages.map((_, index) => index));
      setProgress(100);
      setStatus(`${pages.length} page${pages.length === 1 ? "" : "s"} ready.`);
    } catch (thumbnailError) {
      setFile(null);
      setError(parsePdfError(thumbnailError));
      setStatus("");
    } finally {
      setIsLoadingPages(false);
    }
  };

  const movePage = (from: number, to: number) => {
    setOrder((current) => {
      if (to < 0 || to >= current.length) return current;
      const reordered = [...current];
      const [moved] = reordered.splice(from, 1);
      reordered.splice(to, 0, moved);
      return reordered;
    });
  };

  const dropPage = (event: DragEvent<HTMLLIElement>, target: number) => {
    event.preventDefault();
    if (draggedPage !== null) movePage(order.indexOf(draggedPage), target);
    setDraggedPage(null);
  };

  const run = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setOutput(null);
    setProgress(1);
    try {
      const fileBytes = await file.arrayBuffer();
      const margins = {
        top: cropPercent.top / 100,
        right: cropPercent.right / 100,
        bottom: cropPercent.bottom / 100,
        left: cropPercent.left / 100,
      };
      const result = await runPdfWorker({
        operation,
        fileBytes,
        pageIndices: Array.from(removedPages),
        pageOrder: order,
        margins,
      }, (value, message) => {
        setProgress(value);
        setStatus(message);
      });
      setOutput(new Blob([result], { type: "application/pdf" }));
      setProgress(100);
      setStatus("PDF is ready to download.");
    } catch (processingError) {
      setError(processingError instanceof Error ? processingError.message : parsePdfError(processingError));
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setThumbnails([]);
    setOrder([]);
    setRemovedPages(new Set());
    setOutput(null);
    setError(null);
    setProgress(0);
    setStatus("");
  };

  const visibleOrder = operation === "reorder-pages" ? order : thumbnails.map((_, index) => index);

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">{tool.title}</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">{tool.description}</p>
        {operation === "crop-pages" && (
          <p className="mt-2 text-center text-sm text-amber-800 dark:text-amber-200">
            Cropping changes the visible page boundary; it does not permanently erase content outside the crop.
          </p>
        )}

        <div className="mt-8 space-y-6">
          <FileUpload
            label={`Choose a PDF for ${tool.title.toLowerCase()}`}
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            maxSizeMB={50}
            onFiles={onFiles}
          />
          {file && <p className="text-sm text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}

          {operation === "delete-pages" && thumbnails.length > 0 && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Selected for deletion: {removedPages.size}. At least one page must remain.
            </p>
          )}

          {operation === "crop-pages" && (
            <fieldset className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-900">
              <legend className="px-2 font-semibold">Crop each edge</legend>
              {(["top", "right", "bottom", "left"] as const).map((edge) => (
                <label key={edge} className="text-sm capitalize text-slate-700 dark:text-slate-200">
                  {edge}: {cropPercent[edge]}%
                  <input
                    className="mt-2 block w-full"
                    type="range"
                    min="0"
                    max="40"
                    value={cropPercent[edge]}
                    onChange={(event) => setCropPercent((current) => ({ ...current, [edge]: Number(event.target.value) }))}
                  />
                </label>
              ))}
            </fieldset>
          )}

          {isLoadingPages && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">{status}</p>
            </div>
          )}

          {thumbnails.length > 0 && (
            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleOrder.map((pageIndex, position) => {
                const thumbnail = thumbnails[pageIndex];
                if (!thumbnail) return null;
                const isRemoved = removedPages.has(pageIndex);
                return (
                  <li
                    key={pageIndex}
                    draggable={operation === "reorder-pages"}
                    onDragStart={() => setDraggedPage(pageIndex)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => dropPage(event, position)}
                    className={`rounded-xl border bg-white p-3 dark:border-slate-700 dark:bg-slate-900 ${isRemoved ? "opacity-50" : ""}`}
                  >
                    <Image
                      src={thumbnail.src}
                      alt={`Preview of page ${thumbnail.pageNumber}`}
                      width={thumbnail.width}
                      height={thumbnail.height}
                      unoptimized
                      className="mx-auto max-h-80 object-contain"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium">Page {thumbnail.pageNumber}</span>
                      {operation === "delete-pages" && (
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={isRemoved}
                            onChange={(event) => setRemovedPages((current) => {
                              const next = new Set(current);
                              if (event.target.checked) next.add(pageIndex);
                              else next.delete(pageIndex);
                              return next;
                            })}
                          />
                          Delete
                        </label>
                      )}
                      {operation === "reorder-pages" && (
                        <div className="flex gap-2">
                          <button type="button" aria-label={`Move page ${thumbnail.pageNumber} up`} disabled={position === 0} onClick={() => movePage(position, position - 1)} className="rounded border px-2 py-1 disabled:opacity-40">↑</button>
                          <button type="button" aria-label={`Move page ${thumbnail.pageNumber} down`} disabled={position === order.length - 1} onClick={() => movePage(position, position + 1)} className="rounded border px-2 py-1 disabled:opacity-40">↓</button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={run} disabled={!file || isLoadingPages || isProcessing} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Processing..." : tool.action}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing || isLoadingPages} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
            {output && file && (
              <button
                type="button"
                onClick={() => downloadBlob(output, `${getPdfBaseName(file)}_${tool.suffix}.pdf`)}
                className="rounded-xl bg-slate-700 px-4 py-2 text-white"
              >
                Download PDF
              </button>
            )}
          </div>

          {isProcessing && (
            <div aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600 dark:text-slate-300">{status} — {progress}%</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

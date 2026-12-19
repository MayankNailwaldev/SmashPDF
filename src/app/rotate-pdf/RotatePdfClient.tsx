"use client";

import { useCallback, useEffect, useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import PdfThumbnails from "@/components/pdf/PdfThumbnails";
import { generatePdfThumbnails, parsePdfError } from "@/lib/pdf-utils";
import { validatePdfFile, getPdfBaseName } from "@/lib/client-file-validation";
import { downloadBlob } from "@/lib/download-file";
import { runPdfWorker } from "@/lib/pdf-worker-client";
import type { PdfThumbnail } from "@/lib/pdf-utils";

export default function RotatePdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [thumbnails, setThumbnails] = useState<PdfThumbnail[]>([]);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [angle, setAngle] = useState(90);
  const [progress, setProgress] = useState(0);
  const [output, setOutput] = useState<Blob | null>(null);

  const onFiles = useCallback(async (files: File[]) => {
    if (isProcessing) return;
    const selected = files[0];
    if (!selected) return;
    const validationError = await validatePdfFile(selected);
    if (validationError) {
      setFile(null);
      setError(validationError);
      return;
    }
    setError(null);
    setOutput(null);
    setThumbnails([]);
    setSelectedPages(new Set());
    setProgress(0);
    setFile(selected);
  }, [isProcessing]);

  useEffect(() => {
    if (!file) {
      return;
    }

    let canceled = false;

    const loadPreview = async () => {
      setIsLoadingPreview(true);
      setError(null);
      setLoadingMessage("Reading PDF...");

      try {
        const nextThumbnails = await generatePdfThumbnails(file, (message, value) => {
          if (!canceled) {
            setLoadingMessage(message);
            setProgress(value);
          }
        });

        if (!canceled) {
          setThumbnails(nextThumbnails);
          setSelectedPages(new Set(nextThumbnails.map((item) => item.pageNumber)));
        }
      } catch (err) {
        setError(parsePdfError(err));
      } finally {
        if (!canceled) {
          setIsLoadingPreview(false);
          setLoadingMessage("");
        }
      }
    };

    loadPreview();

    return () => {
      canceled = true;
    };
  }, [file]);

  const togglePage = useCallback((pageNumber: number) => {
    setSelectedPages((current) => {
      const next = new Set(current);
      if (next.has(pageNumber)) {
        next.delete(pageNumber);
      } else {
        next.add(pageNumber);
      }
      return next;
    });
  }, []);

  const selectAll = () => {
    setSelectedPages(new Set(thumbnails.map((item) => item.pageNumber)));
  };

  const clearSelection = () => {
    setSelectedPages(new Set());
  };

  const rotateSelectedPages = async () => {
    if (!file || selectedPages.size === 0) {
      setError("Please select at least one page to rotate.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const array = await file.arrayBuffer();
      const rotatedBytes = await runPdfWorker({
        operation: "rotate-pages",
        fileBytes: array,
        pageIndices: Array.from(selectedPages).map((page) => page - 1),
        angle,
      }, (value, message) => {
        setProgress(value);
        setLoadingMessage(message);
      });
      setOutput(new Blob([rotatedBytes], { type: "application/pdf" }));
    } catch (err) {
      setError(parsePdfError(err));
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setThumbnails([]);
    setSelectedPages(new Set());
    setOutput(null);
    setError(null);
    setProgress(0);
    setLoadingMessage("");
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Rotate PDF</p>
          <h1 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Rotate PDF pages</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            Upload a PDF, choose pages, then rotate selected pages by 90°, 180°, or 270° without uploading your file.
          </p>
        </div>

        <div className="mt-12 space-y-8">
          <FileUpload
            label="Upload a PDF to rotate"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            multiple={false}
            maxSizeMB={50}
            onFiles={onFiles}
          />

          {error && (
            <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700 dark:border-red-600 dark:bg-red-950 dark:text-red-300" role="alert">
              {error}
            </div>
          )}

          {file && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Preview and rotate pages</h2>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Select pages below, choose a rotation angle, then download the rotated PDF.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:items-center">
                  <button
                    type="button"
                    onClick={selectAll}
                    className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                    aria-label="Select all pages"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                    aria-label="Clear selection"
                  >
                    Clear selection
                  </button>
                </div>
              </div>

              <div className="mt-6 grid gap-4 grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)]">
                <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
                  <div>
                    <label htmlFor="rotation" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Rotation angle
                    </label>
                    <select
                      id="rotation"
                      value={angle}
                      onChange={(event) => setAngle(Number(event.target.value))}
                      className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      aria-label="Choose rotation angle"
                    >
                      <option value={90}>90°</option>
                      <option value={180}>180°</option>
                      <option value={270}>270°</option>
                    </select>
                  </div>

                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Selected pages: {selectedPages.size}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {selectedPages.size > 0
                        ? `Rotating ${selectedPages.size} page${selectedPages.size === 1 ? "" : "s"}.`
                        : "No pages selected yet."}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={rotateSelectedPages}
                    disabled={isProcessing || selectedPages.size === 0 || isLoadingPreview}
                    className="btn-primary w-full disabled:opacity-60"
                    aria-label="Rotate selected pages"
                  >
                    {isProcessing ? "Rotating PDF..." : "Rotate selected pages"}
                  </button>
                  <button type="button" onClick={reset} disabled={isProcessing || isLoadingPreview} className="w-full rounded-2xl border px-4 py-2 disabled:opacity-60">
                    Reset
                  </button>
                  {output && file && (
                    <button
                      type="button"
                      onClick={() => downloadBlob(output, `${getPdfBaseName(file)}_rotated.pdf`)}
                      className="w-full rounded-2xl bg-slate-700 px-4 py-2 text-white"
                    >
                      Download rotated PDF
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">PDF file</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{file.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <p className="mt-4 rounded-2xl bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:bg-slate-900 dark:text-blue-300">
                      Only selected pages will be rotated. Use &quot;Select all&quot; to rotate every page.
                    </p>
                  </div>

                  {isLoadingPreview && (
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                      <progress className="w-full" max={100} value={progress}>{progress}%</progress>
                      <p className="mt-1">{loadingMessage}</p>
                    </div>
                  )}
                  {isProcessing && (
                    <div aria-live="polite">
                      <progress className="w-full" max={100} value={progress}>{progress}%</progress>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{loadingMessage}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8">
                {thumbnails.length > 0 ? (
                  <>
                    <div className="mb-4 flex items-center justify-between gap-4">
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Page thumbnails</h2>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Tap a thumbnail to toggle selection.
                      </p>
                    </div>
                    <PdfThumbnails thumbnails={thumbnails} selectedPages={selectedPages} onTogglePage={togglePage} />
                  </>
                ) : (
                  <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {isLoadingPreview ? "Preparing page thumbnails…" : "Upload a PDF to preview pages."}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

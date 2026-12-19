"use client";

import { useCallback, useEffect, useState } from "react";
import FileUpload from "@/components/upload/FileUpload";
import PdfThumbnails from "@/components/pdf/PdfThumbnails";
import { generatePdfThumbnails, parsePageSelection, parsePdfError } from "@/lib/pdf-utils";
import type { PdfThumbnail } from "@/lib/pdf-utils";
import { getPdfBaseName, validatePdfFile } from "@/lib/client-file-validation";
import { downloadBlob } from "@/lib/download-file";
import { runPdfWorker } from "@/lib/pdf-worker-client";

export default function ExtractPagesClient() {
  const [file, setFile] = useState<File | null>(null);
  const [thumbnails, setThumbnails] = useState<PdfThumbnail[]>([]);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [pageRanges, setPageRanges] = useState("1-3");
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [output, setOutput] = useState<Blob | null>(null);

  const pageCount = thumbnails.length;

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

  const applyRanges = () => {
    if (pageCount === 0) {
      setError("Upload a PDF first to apply page ranges.");
      return;
    }

    try {
      const pages = parsePageSelection(pageRanges, pageCount);
      if (pages.length === 0) {
        setError("Enter at least one page number or range.");
        return;
      }
      setSelectedPages(new Set(pages));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid page range format.");
    }
  };

  const extractPages = async () => {
    if (!file || selectedPages.size === 0) {
      setError("Please select one or more pages to extract.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const pageIndices = Array.from(selectedPages).map((page) => page - 1).sort((a, b) => a - b);
      const extractedBytes = await runPdfWorker({
        operation: "extract-pages",
        fileBytes: await file.arrayBuffer(),
        pageIndices,
      }, (value, message) => {
        setProgress(value);
        setLoadingMessage(message);
      });
      setOutput(new Blob([extractedBytes], { type: "application/pdf" }));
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
    setPageRanges("1-3");
    setOutput(null);
    setError(null);
    setProgress(0);
    setLoadingMessage("");
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Extract Pages</p>
          <h1 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Extract pages from a PDF</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            Choose pages with clicks or enter ranges like 1-3, 5, 7-9 and export a new PDF instantly.
          </p>
        </div>

        <div className="mt-12 space-y-8">
          <FileUpload
            label="Upload a PDF to extract pages"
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
              <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
                <div className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
                  <div>
                    <label htmlFor="page-ranges" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Page ranges
                    </label>
                    <input
                      id="page-ranges"
                      type="text"
                      value={pageRanges}
                      onChange={(event) => setPageRanges(event.target.value)}
                      placeholder="1-3, 5, 7-9"
                      className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      aria-label="Page ranges to extract"
                    />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={applyRanges}
                      className="btn-primary"
                    >
                      Apply ranges
                    </button>
                    <button
                      type="button"
                      onClick={selectAll}
                      className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      onClick={clearSelection}
                      className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                    >
                      Clear selection
                    </button>
                  </div>

                  <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Extracted pages will maintain the original order. Click thumbnails to select or deselect pages manually.
                    </p>
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                      Page count: {pageCount}. Selected: {selectedPages.size}.
                    </p>
                    <button
                      type="button"
                      onClick={extractPages}
                      disabled={isProcessing || isLoadingPreview || selectedPages.size === 0}
                      className="btn-primary w-full disabled:opacity-60"
                      aria-label="Download extracted PDF"
                    >
                      {isProcessing ? "Extracting pages..." : "Extract selected pages"}
                    </button>
                    <button
                      type="button"
                      onClick={reset}
                      disabled={isProcessing || isLoadingPreview}
                      className="mt-3 w-full rounded-2xl border px-4 py-2 disabled:opacity-60"
                    >
                      Reset
                    </button>
                    {output && file && (
                      <button
                        type="button"
                        onClick={() => downloadBlob(output, `${getPdfBaseName(file)}_extracted.pdf`)}
                        className="mt-3 w-full rounded-2xl bg-slate-700 px-4 py-2 text-white"
                      >
                        Download extracted PDF
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Source PDF</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{file.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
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

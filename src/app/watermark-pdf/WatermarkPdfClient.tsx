"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import FileUpload from "@/components/upload/FileUpload";
import { generatePdfThumbnails, parsePdfError } from "@/lib/pdf-utils";

const pageNumberPositions = [
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-right", label: "Bottom right" },
  { value: "top-right", label: "Top right" },
] as const;

const watermarkPositions = [
  { value: "center", label: "Center" },
  { value: "top-left", label: "Top left" },
  { value: "top-right", label: "Top right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "bottom-right", label: "Bottom right" },
] as const;

type PageNumberPosition = (typeof pageNumberPositions)[number]["value"];
type WatermarkPosition = (typeof watermarkPositions)[number]["value"];

type Thumbnail = {
  pageNumber: number;
  src: string;
};

const getTextPosition = (
  position: WatermarkPosition | PageNumberPosition,
  width: number,
  height: number,
  textWidth: number,
  textHeight: number,
  margin = 30,
) => {
  switch (position) {
    case "bottom-center":
      return { x: width / 2 - textWidth / 2, y: margin };
    case "bottom-right":
      return { x: width - textWidth - margin, y: margin };
    case "top-right":
      return { x: width - textWidth - margin, y: height - textHeight - margin };
    case "top-left":
      return { x: margin, y: height - textHeight - margin };
    case "center":
      return { x: width / 2 - textWidth / 2, y: height / 2 - textHeight / 2 };
    case "bottom-left":
      return { x: margin, y: margin };
    default:
      return { x: width / 2 - textWidth / 2, y: margin };
  }
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export default function WatermarkPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [pagePreview, setPagePreview] = useState<Thumbnail | null>(null);
  const [previewPage, setPreviewPage] = useState<any | null>(null);
  const [thumbnails, setThumbnails] = useState<Thumbnail[]>([]);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pageNumberPosition, setPageNumberPosition] = useState<PageNumberPosition>("bottom-center");
  const [pageNumberStart, setPageNumberStart] = useState(1);
  const [pageNumberSize, setPageNumberSize] = useState(12);
  const [watermarkText, setWatermarkText] = useState("Sample Watermark");
  const [watermarkOpacity, setWatermarkOpacity] = useState(35);
  const [watermarkAngle, setWatermarkAngle] = useState(45);
  const [watermarkSize, setWatermarkSize] = useState(48);
  const [watermarkPosition, setWatermarkPosition] = useState<WatermarkPosition>("center");
  const [watermarkEnabled, setWatermarkEnabled] = useState(true);
  const [pageNumbersEnabled, setPageNumbersEnabled] = useState(true);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [firstPageData, setFirstPageData] = useState<{ width: number; height: number; page: any } | null>(null);

  const pageCount = thumbnails.length;

  const onFiles = async (files: File[]) => {
    setError(null);
    setPagePreview(null);
    setThumbnails([]);
    setSelectedPages(new Set());
    setFirstPageData(null);
    setFile(files[0]);
  };

  useEffect(() => {
    if (!file) {
      return;
    }

    let canceled = false;

    const loadPreview = async () => {
      setIsLoadingPreview(true);
      setLoadingMessage("Reading PDF...");
      setError(null);

      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
        // @ts-ignore
        pdfjs.GlobalWorkerOptions.workerSrc = `/pdf.worker.min.mjs`;
        const array = await file.arrayBuffer();
        const doc = await pdfjs.getDocument({ data: array }).promise;
        const nextThumbnails: Thumbnail[] = [];

        for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
          if (canceled) {
            return;
          }
          setLoadingMessage(`Rendering page ${pageNumber} of ${doc.numPages}...`);
          const page = await doc.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1 });
          const scale = Math.min(1.2, 320 / viewport.width);
          const thumbViewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          if (!context) {
            throw new Error("Unable to create canvas context.");
          }
          canvas.width = Math.round(thumbViewport.width);
          canvas.height = Math.round(thumbViewport.height);
          await page.render({ canvasContext: context, viewport: thumbViewport }).promise;
          nextThumbnails.push({ pageNumber, src: canvas.toDataURL("image/jpeg", 0.72) });
          setThumbnails([...nextThumbnails]);
        }

        if (!canceled) {
          setSelectedPages(new Set(nextThumbnails.map((item) => item.pageNumber)));
          setPagePreview(nextThumbnails[0] ?? null);
          const first = await doc.getPage(1);
          const firstViewport = first.getViewport({ scale: 1.5 });
          setFirstPageData({ width: firstViewport.width, height: firstViewport.height, page: first });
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

  useEffect(() => {
    if (!firstPageData || !previewCanvasRef.current) {
      return;
    }

    const renderPreview = async () => {
      setLoadingMessage("Updating preview...");
      const canvas = previewCanvasRef.current;
      if (!canvas) {
        setError("Unable to render preview.");
        return;
      }
      const context = canvas.getContext("2d");
      if (!context) {
        setError("Unable to render preview.");
        return;
      }

      canvas.width = Math.min(firstPageData.width, 640);
      canvas.height = Math.min(firstPageData.height, 900);
      const scale = canvas.width / firstPageData.width;
      const viewport = firstPageData.page.getViewport({ scale });
      const pageCanvas = document.createElement("canvas");
      const pageContext = pageCanvas.getContext("2d");
      if (!pageContext) {
        setError("Unable to render preview.");
        return;
      }
      pageCanvas.width = viewport.width;
      pageCanvas.height = viewport.height;
      await firstPageData.page.render({ canvasContext: pageContext, viewport }).promise;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(pageCanvas, 0, 0);

      const numberText = pageNumbersEnabled ? String(pageNumberStart) : "";
      const watermarkTextValue = watermarkEnabled ? watermarkText.trim() : "";
      const watermarkOpacityValue = clamp(watermarkOpacity / 100, 0.05, 0.9);

      if (watermarkTextValue) {
        const fontSize = clamp(watermarkSize * scale, 14, 120);
        context.save();
        context.globalAlpha = watermarkOpacityValue;
        context.fillStyle = "#1e293b";
        context.font = `bold ${fontSize}px Inter, system-ui, sans-serif`;
        const textWidth = context.measureText(watermarkTextValue).width;
        const textHeight = fontSize;
        const { x, y } = getTextPosition(watermarkPosition, canvas.width, canvas.height, textWidth, textHeight);
        context.translate(x + textWidth / 2, y + textHeight / 2);
        context.rotate((watermarkAngle * Math.PI) / 180);
        context.fillText(watermarkTextValue, -textWidth / 2, textHeight / 2);
        context.restore();
      }

      if (pageNumbersEnabled) {
        const fontSize = clamp(pageNumberSize * scale, 10, 48);
        context.save();
        context.globalAlpha = 0.85;
        context.fillStyle = "#0f172a";
        context.font = `normal ${fontSize}px Inter, system-ui, sans-serif`;
        const textWidth = context.measureText(numberText).width;
        const textHeight = fontSize;
        const { x, y } = getTextPosition(pageNumberPosition, canvas.width, canvas.height, textWidth, textHeight);
        context.fillText(numberText, x, y + textHeight);
        context.restore();
      }

      setLoadingMessage("");
    };

    renderPreview();
  }, [firstPageData, watermarkAngle, watermarkEnabled, watermarkPosition, watermarkSize, watermarkText, watermarkOpacity, pageNumberPosition, pageNumberSize, pageNumberStart, pageNumbersEnabled]);

  const applyWatermark = async () => {
    if (!file) {
      setError("Upload a PDF before applying watermarks and page numbers.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const array = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(array);
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const pageNumbers = pageNumbersEnabled ? Array.from({ length: pdfDoc.getPageCount() }, (_, index) => pageNumberStart + index) : [];

      for (let index = 0; index < pdfDoc.getPageCount(); index += 1) {
        const page = pdfDoc.getPage(index);
        const { width, height } = page.getSize();

        if (pageNumbersEnabled) {
          const text = String(pageNumbers[index]);
          const fontSize = clamp(pageNumberSize, 8, 48);
          const textWidth = helveticaFont.widthOfTextAtSize(text, fontSize);
          const { x, y } = getTextPosition(pageNumberPosition, width, height, textWidth, fontSize);
          page.drawText(text, {
            x,
            y,
            size: fontSize,
            font: helveticaFont,
            color: rgb(0.15, 0.15, 0.25),
            opacity: 0.8,
          });
        }

        if (watermarkEnabled && watermarkText.trim()) {
          const text = watermarkText.trim();
          const fontSize = clamp(watermarkSize, 16, 120);
          const textWidth = helveticaFont.widthOfTextAtSize(text, fontSize);
          const { x, y } = getTextPosition(watermarkPosition, width, height, textWidth, fontSize);
          page.drawText(text, {
            x,
            y,
            size: fontSize,
            font: helveticaFont,
            color: rgb(0.15, 0.15, 0.25),
            opacity: clamp(watermarkOpacity / 100, 0.05, 0.9),
            rotate: degrees(watermarkAngle),
          });
        }
      }

      const resultBytes = await pdfDoc.save();
      const blob = new Blob([resultBytes as unknown as ArrayBuffer], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = file.name ? file.name.replace(/\.pdf$/i, "") + "-watermarked.pdf" : "watermarked.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      setError(parsePdfError(err));
    } finally {
      setIsProcessing(false);
    }
  };

  const previewPageCount = pageCount ? pageCount : 0;

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Watermark PDF</p>
          <h1 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Add page numbers and a watermark</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            Add page numbers in your chosen position and apply a watermark with opacity, rotation, and font size controls.
          </p>
        </div>

        <div className="mt-12 space-y-8">
          <FileUpload
            label="Upload a PDF for watermarking"
            description="Drag and drop a PDF file here, or click to browse."
            accept={{ "application/pdf": [] }}
            multiple={false}
            maxSizeMB={25}
            onFiles={onFiles}
          />

          {error && (
            <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700 dark:border-red-600 dark:bg-red-950 dark:text-red-300" role="alert">
              {error}
            </div>
          )}

          {file && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
                <div className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
                  <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Page numbers</p>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Choose where to place the page number.</p>
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={pageNumbersEnabled}
                          onChange={(event) => setPageNumbersEnabled(event.target.checked)}
                          className="h-5 w-5 rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500"
                          aria-label="Enable page numbers"
                        />
                        Enable
                      </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        Position
                        <select
                          value={pageNumberPosition}
                          onChange={(event) => setPageNumberPosition(event.target.value as PageNumberPosition)}
                          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          aria-label="Select page number position"
                        >
                          {pageNumberPositions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        Start number
                        <input
                          type="number"
                          min={1}
                          value={pageNumberStart}
                          onChange={(event) => setPageNumberStart(Math.max(1, Number(event.target.value)))}
                          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          aria-label="Page number start"
                        />
                      </label>
                      <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300 sm:col-span-2">
                        Font size
                        <input
                          type="number"
                          min={8}
                          max={96}
                          value={pageNumberSize}
                          onChange={(event) => setPageNumberSize(clamp(Number(event.target.value), 8, 96))}
                          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          aria-label="Page number font size"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Watermark</p>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Control watermark text, opacity, rotation, and position.</p>
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={watermarkEnabled}
                          onChange={(event) => setWatermarkEnabled(event.target.checked)}
                          className="h-5 w-5 rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500"
                          aria-label="Enable watermark"
                        />
                        Enable
                      </label>
                    </div>

                    <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                      Text
                      <input
                        type="text"
                        value={watermarkText}
                        onChange={(event) => setWatermarkText(event.target.value)}
                        className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        aria-label="Watermark text"
                      />
                    </label>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        Opacity
                        <input
                          type="range"
                          min={5}
                          max={90}
                          value={watermarkOpacity}
                          onChange={(event) => setWatermarkOpacity(Number(event.target.value))}
                          className="w-full"
                          aria-label="Watermark opacity"
                        />
                        <div className="text-sm text-slate-500 dark:text-slate-400">{watermarkOpacity}%</div>
                      </label>
                      <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        Rotation
                        <input
                          type="number"
                          min={0}
                          max={360}
                          value={watermarkAngle}
                          onChange={(event) => setWatermarkAngle(clamp(Number(event.target.value), 0, 360))}
                          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          aria-label="Watermark rotation angle"
                        />
                      </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        Font size
                        <input
                          type="number"
                          min={12}
                          max={160}
                          value={watermarkSize}
                          onChange={(event) => setWatermarkSize(clamp(Number(event.target.value), 12, 160))}
                          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          aria-label="Watermark font size"
                        />
                      </label>
                      <label className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        Position
                        <select
                          value={watermarkPosition}
                          onChange={(event) => setWatermarkPosition(event.target.value as WatermarkPosition)}
                          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          aria-label="Select watermark position"
                        >
                          {watermarkPositions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                    <p className="text-sm text-slate-600 dark:text-slate-400">Previewed page number and watermark settings apply to all pages in the final PDF.</p>
                    <button
                      type="button"
                      onClick={applyWatermark}
                      disabled={isProcessing || isLoadingPreview}
                      className="btn-primary w-full disabled:opacity-60"
                      aria-label="Download watermarked PDF"
                    >
                      {isProcessing ? "Applying watermark..." : "Download watermarked PDF"}
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Source PDF</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{file.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <p className="mt-4 rounded-2xl bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:bg-slate-900 dark:text-blue-300">
                      Choose page number and watermark settings, then preview the first page before export.
                    </p>
                  </div>

                  {isLoadingPreview && (
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                      {loadingMessage}
                    </div>
                  )}

                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Live preview</p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Preview of the first page with applied settings.</p>
                    <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                      <canvas ref={previewCanvasRef} className="w-full" aria-label="Watermark preview canvas" />
                    </div>
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                      {previewPageCount > 0 ? `PDF has ${previewPageCount} page${previewPageCount === 1 ? "" : "s"}.` : "Loading preview..."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

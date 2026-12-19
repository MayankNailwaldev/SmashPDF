"use client";

import { useMemo, useRef, useState } from "react";
import { downloadBlob } from "@/lib/download-file";

const maxHtmlCharacters = 30_000;
const pageWidthMm = 210;
const pageHeightMm = 297;

const secureHtmlDocument = (source: string) => {
  const csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: blob:; style-src \'unsafe-inline\' data:; font-src data:;">';
  const style = "<style>html,body{margin:0;padding:0;width:100%;min-height:100%;box-sizing:border-box}body{max-width:794px;margin:0 auto;padding:28px;font:16px/1.5 Arial,sans-serif;color:#111;background:#fff;overflow-wrap:anywhere}*,*:before,*:after{box-sizing:border-box}img,table{max-width:100%}table{border-collapse:collapse}</style>";
  const trimmed = source.trim();

  if (/<html[\s>]/i.test(trimmed)) {
    if (/<head[\s>]/i.test(trimmed)) {
      return trimmed.replace(/<head([^>]*)>/i, `<head$1>${csp}${style}`);
    }
    return trimmed.replace(/<html([^>]*)>/i, `<html$1><head>${csp}${style}</head>`);
  }

  return `<!doctype html><html><head><meta charset="utf-8">${csp}${style}</head><body>${source}</body></html>`;
};

export default function HtmlToPdfPage() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [html, setHtml] = useState("<h1>Hello, PDF!</h1>\n<p>Replace this with your HTML.</p>");
  const [output, setOutput] = useState<Blob | null>(null);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const previewDocument = useMemo(() => secureHtmlDocument(html), [html]);

  const convert = async () => {
    if (!html.trim()) {
      setError("Enter HTML content before creating a PDF.");
      return;
    }
    if (html.length > maxHtmlCharacters) {
      setError(`HTML is too long. Maximum length is ${maxHtmlCharacters.toLocaleString()} characters.`);
      return;
    }

    setIsProcessing(true);
    setError(null);
    setOutput(null);
    setProgress(5);
    setStatus("Preparing preview...");
    try {
      const frameDocument = iframeRef.current?.contentDocument;
      const body = frameDocument?.body;
      if (!body) throw new Error("The HTML preview is not ready. Please wait and try again.");
      setProgress(20);
      setStatus("Rendering HTML...");
      const html2canvasModule = await import("html2canvas");
      const html2canvas = html2canvasModule.default;
      const rendered = await html2canvas(body, {
        backgroundColor: "#ffffff",
        scale: 1.25,
        useCORS: false,
        allowTaint: false,
        logging: false,
        windowWidth: Math.max(320, iframeRef.current?.clientWidth ?? 794),
      });

      const pixelsPerPage = Math.floor(rendered.width * pageHeightMm / pageWidthMm);
      const numberOfPages = Math.ceil(rendered.height / pixelsPerPage);
      if (numberOfPages > 50) throw new Error("This HTML would create more than 50 pages. Shorten it and try again.");

      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      for (let pageIndex = 0; pageIndex < numberOfPages; pageIndex += 1) {
        setStatus(`Creating page ${pageIndex + 1} of ${numberOfPages}...`);
        setProgress(30 + Math.round((pageIndex / numberOfPages) * 60));
        if (pageIndex > 0) pdf.addPage();

        const sourceY = pageIndex * pixelsPerPage;
        const sourceHeight = Math.min(pixelsPerPage, rendered.height - sourceY);
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = rendered.width;
        pageCanvas.height = sourceHeight;
        const context = pageCanvas.getContext("2d");
        if (!context) throw new Error("Unable to create a PDF page image.");
        context.drawImage(rendered, 0, sourceY, rendered.width, sourceHeight, 0, 0, rendered.width, sourceHeight);
        const image = pageCanvas.toDataURL("image/jpeg", 0.9);
        pdf.addImage(image, "JPEG", 0, 0, pageWidthMm, pageHeightMm * sourceHeight / pixelsPerPage);
        pageCanvas.width = 0;
        pageCanvas.height = 0;
      }

      setProgress(95);
      setStatus("Saving PDF...");
      setOutput(pdf.output("blob"));
      rendered.width = 0;
      rendered.height = 0;
      setProgress(100);
      setStatus("PDF is ready to download.");
    } catch (processingError) {
      const message = processingError instanceof Error ? processingError.message : "Unable to convert this HTML to PDF.";
      setError(message);
      console.error("HTML to PDF failed.", processingError);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setHtml("");
    setOutput(null);
    setProgress(0);
    setStatus("");
    setError(null);
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900 dark:text-white">HTML to PDF</h1>
        <p className="mt-4 text-center text-slate-600 dark:text-slate-300">
          Paste HTML to render and download it as a PDF in your browser. Scripts and remote resources are blocked in the preview.
        </p>

        <div className="mt-8 space-y-6">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="html-source">
            HTML source
          </label>
          <textarea
            id="html-source"
            value={html}
            onChange={(event) => {
              setHtml(event.target.value);
              setOutput(null);
            }}
            maxLength={maxHtmlCharacters + 1}
            rows={12}
            className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <p className="text-right text-sm text-slate-500 dark:text-slate-400">{html.length.toLocaleString()} / {maxHtmlCharacters.toLocaleString()} characters</p>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">Preview</h2>
            <iframe
              ref={iframeRef}
              title="HTML content preview"
              sandbox="allow-same-origin"
              srcDoc={previewDocument}
              className="h-[500px] w-full rounded-xl border border-slate-300 bg-white dark:border-slate-700"
            />
          </section>

          {error && <p className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={convert} disabled={isProcessing || html.length > maxHtmlCharacters} className="btn-primary disabled:opacity-60">
              {isProcessing ? "Creating PDF..." : "Convert to PDF"}
            </button>
            <button type="button" onClick={reset} disabled={isProcessing} className="rounded-xl border px-4 py-2 disabled:opacity-60">Reset</button>
            {output && <button type="button" onClick={() => downloadBlob(output, "html-document.pdf")} className="rounded-xl bg-slate-700 px-4 py-2 text-white">Download PDF</button>}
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

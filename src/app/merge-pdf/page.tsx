"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";

export default function MergePdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const onFiles = (f: FileList | null) => {
    if (!f) return;
    setFiles(Array.from(f));
  };

  const merge = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const mergedBytes = await merged.save();
      const blob = new Blob([mergedBytes as unknown as ArrayBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "merged.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Merge failed", err);
      alert("Failed to merge PDFs. Make sure files are valid PDFs.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900">Merge PDFs</h1>
        <p className="mt-4 text-center text-slate-600">Select multiple PDF files to combine into one PDF.</p>
        <div className="mt-8 flex flex-col items-center gap-4">        <input            type="file"            accept="application/pdf"            multiple            onChange={(e) => onFiles(e.target.files)}          />          <div className="flex gap-3">            <button              onClick={merge}              disabled={isProcessing || files.length === 0}              className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-60"            >              {isProcessing ? "Merging..." : "Merge PDFs"}            </button>          </div>          {files.length > 0 && (            <div className="mt-6 w-full">              <h3 className="text-lg font-medium">Files to merge</h3>              <ul className="mt-2 list-disc list-inside text-slate-700">                {files.map((f, i) => (                  <li key={i}>{f.name}</li>                ))}              </ul>            </div>          )}        </div>      </div>    </main>  );}
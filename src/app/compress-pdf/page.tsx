"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";

export default function CompressPdfPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const onFile = (f: FileList | null) => {
    if (!f || f.length === 0) return;
    setFile(f[0]);
  };

  const compress = async () => {
    if (!file) return;
    setIsProcessing(true);
    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const out = await PDFDocument.create();

      const copied = await out.copyPages(doc, doc.getPageIndices());
      copied.forEach((p) => out.addPage(p));

      // Note: this simple re-save may reduce some overhead but isn't a full compressor.
      const newBytes = await out.save();
      const blob = new Blob([newBytes as unknown as ArrayBuffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name.replace(/\.pdf$/i, "") + "_compressed.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Compress failed", err);
      alert("Failed to compress PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 py-20">
      <div className="mx-auto max-w-4xl px-6">
        <h1 className="text-center text-4xl font-extrabold text-slate-900">Compress PDF</h1>
        <p className="mt-4 text-center text-slate-600">Basic re-saving compression. For stronger compression (image downsampling, advanced optimizations) a server-side process or PDF.js-based approach is recommended — can implement next.</p>

        <div className="mt-8 flex flex-col items-center gap-4">
          <input type="file" accept="application/pdf" onChange={(e) => onFile(e.target.files)} />
          <div className="flex gap-3">
            <button onClick={compress} disabled={isProcessing || !file} className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-60">
              {isProcessing ? "Processing..." : "Compress & Download"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

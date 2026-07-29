"use client";

import { useCallback, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import { ImageIcon, Trash2, UploadCloud } from "lucide-react";
import { UploadImage } from "@/types/upload";
import { jsPDF } from "jspdf";

export default function ImageUpload() {
  const [images, setImages] = useState<UploadImage[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newImages: UploadImage[] = acceptedFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImages]);
  }, []);

  const removeImage = (id: string) => {
    setImages((prev) => {
      const image = prev.find((img) => img.id === id);

      if (image) {
        URL.revokeObjectURL(image.preview);
      }

      return prev.filter((img) => img.id !== id);
    });
  };

  const clearAll = () => {
    images.forEach((img) => URL.revokeObjectURL(img.preview));
    setImages([]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "image/*": [],
    },
    multiple: true,
    onDrop,
  });

  const totalImages = useMemo(() => images.length, [images]);
  const [isCreating, setIsCreating] = useState(false);

  const fileToDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  const createPdf = async () => {
    if (images.length === 0) return;
    setIsCreating(true);

    try {
      const pdf = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        const dataUrl = await fileToDataUrl(img.file);
        const imgEl = await loadImage(dataUrl);
        const imgW = imgEl.width;
        const imgH = imgEl.height;
        const margin = 20;
        const maxW = pageWidth - margin * 2;
        const maxH = pageHeight - margin * 2;
        const ratio = Math.min(maxW / imgW, maxH / imgH, 1);
        const renderW = imgW * ratio;
        const renderH = imgH * ratio;
        const x = (pageWidth - renderW) / 2;
        const y = (pageHeight - renderH) / 2;
        if (i > 0) pdf.addPage();
        const format = img.file.type.includes("png") ? "PNG" : "JPEG";
        pdf.addImage(dataUrl, format, x, y, renderW, renderH);
      }
pdf.save("smashpdf_images.pdf");
    } catch (err) {      // eslint-disable-next-line no-console      console.error("Failed to create PDF", err);      alert("Failed to create PDF. Please try again with different images.");    } finally {      setIsCreating(false);    }  };
  return (
    <div className="mt-10">
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-3xl border-2 border-dashed p-12 text-center transition-all duration-300
        ${
          isDragActive
            ? "border-blue-600 bg-blue-50"
            : "border-blue-300 hover:border-blue-500 hover:bg-blue-50"
        }`}
      >
        <input {...getInputProps()} />

        <UploadCloud className="mx-auto h-16 w-16 text-blue-600" />

        <h2 className="mt-6 text-3xl font-bold">
          Drag & Drop Images Here
        </h2>

        <p className="mt-3 text-slate-500">
          or click to browse your files
        </p>

        <p className="mt-6 text-sm font-medium text-blue-600">
          JPG • PNG • WEBP
        </p>
      </div>

      {totalImages > 0 && (
        <>
          <div className="mt-8 flex items-center justify-between gap-4">
            <h3 className="text-2xl font-bold">Selected Images ({totalImages})</h3>
            <div className="flex items-center gap-3">
              <button
                onClick={clearAll}
                className="rounded-lg border px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
              >
                Clear All
              </button>
n              <button
                onClick={createPdf}
                disabled={isCreating}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {isCreating ? "Creating PDF..." : "Create PDF"}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {images.map((image) => (
              <div
                key={image.id}
                className="overflow-hidden rounded-2xl border bg-white shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.preview}
                  alt={image.file.name}
                  className="h-52 w-full object-cover"
                />

                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <ImageIcon size={18} />
                    <p className="truncate text-sm font-medium">
                      {image.file.name}
                    </p>
                  </div>

                  <button
                    onClick={() => removeImage(image.id)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-2 text-white transition hover:bg-red-600"
                  >
                    <Trash2 size={18} />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import { ImageIcon, Trash2, UploadCloud } from "lucide-react";
import { UploadImage } from "@/types/upload";
import { jsPDF } from "jspdf";
import { downloadBlob } from "@/lib/download-file";

const maxImageSize = 25 * 1024 * 1024;
const maxTotalSize = 100 * 1024 * 1024;
const supportedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export default function ImageUpload() {
  const [images, setImages] = useState<UploadImage[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [output, setOutput] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const imageList = useRef(images);

  useEffect(() => {
    imageList.current = images;
  }, [images]);

  useEffect(() => () => {
    imageList.current.forEach((image) => URL.revokeObjectURL(image.preview));
  }, []);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
    if (rejectedFiles.length > 0) {
      const tooLarge = rejectedFiles.some((item) => item.errors.some((itemError) => itemError.code === "file-too-large"));
      setError(tooLarge ? "Each image must be 25 MB or smaller." : "Choose JPEG, PNG, or WebP images.");
      return;
    }

    if (acceptedFiles.some((file) => !supportedImageTypes.has(file.type))) {
      setError("Choose JPEG, PNG, or WebP images.");
      return;
    }
    const totalSize = images.reduce((total, image) => total + image.file.size, 0) +
      acceptedFiles.reduce((total, file) => total + file.size, 0);
    if (totalSize > maxTotalSize) {
      setError("The combined image size must be 100 MB or less.");
      return;
    }

    const newImages: UploadImage[] = acceptedFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((current) => [...current, ...newImages]);
    setOutput(null);
    setError(null);
  }, [images]);

  const removeImage = (id: string) => {
    const image = images.find((item) => item.id === id);
    if (image) URL.revokeObjectURL(image.preview);
    setImages((current) => current.filter((item) => item.id !== id));
    setOutput(null);
  };

  const clearAll = () => {
    images.forEach((image) => URL.revokeObjectURL(image.preview));
    setImages([]);
    setOutput(null);
    setProgress(0);
    setError(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    multiple: true,
    maxSize: maxImageSize,
    onDrop,
    disabled: isCreating,
  });

  const createPdf = async () => {
    if (images.length === 0) return;
    setIsCreating(true);
    setProgress(0);
    setError(null);
    try {
      const pdf = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      for (let index = 0; index < images.length; index += 1) {
        const image = images[index];
        setProgress(Math.round((index / images.length) * 90));
        const bitmap = await createImageBitmap(image.file);
        const scale = Math.min(1, Math.sqrt(8_000_000 / (bitmap.width * bitmap.height)));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Unable to prepare this image for conversion.");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();

        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        const margin = 20;
        const ratio = Math.min((pageWidth - margin * 2) / canvas.width, (pageHeight - margin * 2) / canvas.height);
        const renderWidth = canvas.width * ratio;
        const renderHeight = canvas.height * ratio;
        if (index > 0) pdf.addPage();
        pdf.addImage(dataUrl, "JPEG", (pageWidth - renderWidth) / 2, (pageHeight - renderHeight) / 2, renderWidth, renderHeight);
        canvas.width = 0;
        canvas.height = 0;
        setProgress(Math.round(((index + 1) / images.length) * 90));
      }

      setOutput(pdf.output("blob"));
      setProgress(100);
    } catch (processingError) {
      setError(processingError instanceof Error
        ? processingError.message
        : "Unable to convert these images. Check that the files are valid.");
      console.error("Image to PDF conversion failed.", processingError);
    } finally {
      setIsCreating(false);
    }
  };

  const totalImages = useMemo(() => images.length, [images]);

  return (
    <div className="mt-10">
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition-colors sm:p-12 ${isDragActive ? "border-blue-600 bg-blue-50" : "border-blue-300 hover:border-blue-500 hover:bg-blue-50"} ${isCreating ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <input {...getInputProps()} aria-label="Choose images to convert to PDF" />
        <UploadCloud className="mx-auto h-12 w-12 text-blue-600" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-bold text-slate-900">Drag and drop images here</h2>
        <p className="mt-2 text-slate-600">or click to browse your files</p>
        <p className="mt-4 text-sm font-medium text-blue-700">JPEG • PNG • WebP; maximum 25 MB each</p>
        <p className="mt-1 text-sm text-slate-500">Files are converted in your browser. Combined size limit: 100 MB.</p>
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-red-800" role="alert">{error}</p>}

      {totalImages > 0 && (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <h3 className="text-xl font-bold">Selected images ({totalImages})</h3>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={clearAll} disabled={isCreating} className="rounded-lg border px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-60">
                Reset
              </button>
              <button type="button" onClick={createPdf} disabled={isCreating} className="btn-primary disabled:opacity-60">
                {isCreating ? "Creating PDF..." : "Create PDF"}
              </button>
              {output && <button type="button" onClick={() => downloadBlob(output, "images_to_pdf.pdf")} className="rounded-lg bg-slate-700 px-4 py-2 text-white">Download PDF</button>}
            </div>
          </div>

          {isCreating && (
            <div className="mt-4" aria-live="polite">
              <progress className="w-full" max={100} value={progress}>{progress}%</progress>
              <p className="text-sm text-slate-600">Converting image {Math.min(totalImages, Math.ceil(progress / 90 * totalImages))} of {totalImages}...</p>
            </div>
          )}

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {images.map((image) => (
              <div key={image.id} className="overflow-hidden rounded-2xl border bg-white shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.preview} alt={`Preview of ${image.file.name}`} className="h-52 w-full object-cover" />
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <ImageIcon size={18} aria-hidden="true" />
                    <p className="truncate text-sm font-medium">{image.file.name}</p>
                  </div>
                  <button type="button" onClick={() => removeImage(image.id)} disabled={isCreating} className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-red-500 py-2 text-white disabled:opacity-60">
                    <Trash2 size={18} aria-hidden="true" />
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

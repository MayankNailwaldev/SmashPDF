export type PdfThumbnail = {
  pageNumber: number;
  src: string;
  width: number;
  height: number;
};

export const parsePdfError = (error: unknown) => {
  const message = String(
    error && typeof error === "object" && "message" in error
      ? (error as { message?: string }).message ?? error
      : error || "",
  );
  const normalized = message.toLowerCase();

  if (normalized.includes("password") || normalized.includes("encrypted")) {
    return "This PDF appears to be password protected. Please use an unlocked PDF.";
  }

  if (normalized.includes("corrupt") || normalized.includes("unexpected") || normalized.includes("invalid")) {
    return "This PDF appears to be corrupted or invalid. Please try a different file.";
  }

  return "Unable to read this PDF file. Please ensure it is a valid PDF and try again.";
};

export const generatePdfThumbnails = async (
  file: File,
  onProgress?: (message: string, progress: number) => void,
): Promise<PdfThumbnail[]> => {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
  pdfjs.GlobalWorkerOptions.workerSrc = `/pdf.worker.min.mjs`;
  const array = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(array) });
  try {
    const doc = await loadingTask.promise;
    const thumbnails: PdfThumbnail[] = [];

    for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
      onProgress?.(`Rendering page ${pageNumber} of ${doc.numPages}...`, Math.round(((pageNumber - 1) / doc.numPages) * 100));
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
      thumbnails.push({
        pageNumber,
        src: canvas.toDataURL("image/jpeg", 0.72),
        width: canvas.width,
        height: canvas.height,
      });
      canvas.width = 0;
      canvas.height = 0;
      onProgress?.(`Rendering page ${pageNumber} of ${doc.numPages}...`, Math.round((pageNumber / doc.numPages) * 100));
    }

    return thumbnails;
  } finally {
    await loadingTask.destroy();
  }
};

export const parsePageSelection = (input: string, pageCount: number): number[] => {
  const text = input.trim();
  if (text === "") {
    return [];
  }

  const pages = new Set<number>();
  const parts = text.split(",").map((part) => part.trim());

  for (const part of parts) {
    if (part === "") continue;
    const rangeMatch = /^([0-9]+)\s*-\s*([0-9]+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (!start || !end || start > end) {
        throw new Error(`Invalid range: ${part}`);
      }

      for (let page = start; page <= end; page += 1) {
        if (page < 1 || page > pageCount) {
          throw new Error(`Page numbers must be between 1 and ${pageCount}.`);
        }
        pages.add(page);
      }
      continue;
    }

    const pageNumber = Number(part);
    if (!pageNumber || pageNumber < 1 || pageNumber > pageCount) {
      throw new Error(`Invalid page number: ${part}`);
    }

    pages.add(pageNumber);
  }

  return Array.from(pages).sort((a, b) => a - b);
};

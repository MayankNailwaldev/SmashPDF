import { degrees, PDFDocument } from "pdf-lib";

type PdfWorkerRequest = {
  id: string;
  operation: "delete-pages" | "extract-pages" | "reorder-pages" | "rotate-pages" | "crop-pages" | "merge-pdfs" | "split-pdf";
  fileBytes: ArrayBuffer;
  fileBytesList?: ArrayBuffer[];
  pageIndices?: number[];
  pageOrder?: number[];
  angle?: number;
  margins?: { left: number; right: number; top: number; bottom: number };
};

type PdfWorkerResponse =
  | { id: string; type: "progress"; progress: number; message: string }
  | { id: string; type: "result"; bytes?: ArrayBuffer; files?: ArrayBuffer[] }
  | { id: string; type: "error"; message: string };

type WorkerScope = {
  onmessage: ((event: MessageEvent<PdfWorkerRequest>) => void) | null;
  postMessage(message: PdfWorkerResponse, transfer?: Transferable[]): void;
};

const workerScope = self as unknown as WorkerScope;

workerScope.onmessage = async (event) => {
  const task = event.data;
  const report = (progress: number, message: string) => {
    workerScope.postMessage({ id: task.id, type: "progress", progress, message });
  };

  try {
    report(5, "Reading PDF...");
    const source = await PDFDocument.load(task.fileBytes);
    const indices = source.getPageIndices();
    let result: PDFDocument;

    if (task.operation === "merge-pdfs") {
      result = await PDFDocument.create();
      const inputs = [source, ...await Promise.all((task.fileBytesList ?? []).map((bytes) => PDFDocument.load(bytes)))];
      for (let inputIndex = 0; inputIndex < inputs.length; inputIndex += 1) {
        const input = inputs[inputIndex];
        const pages = await result.copyPages(input, input.getPageIndices());
        pages.forEach((page) => result.addPage(page));
        report(10 + Math.round(((inputIndex + 1) / inputs.length) * 70), `Merging PDF ${inputIndex + 1} of ${inputs.length}...`);
      }
    } else if (task.operation === "split-pdf") {
      const outputs: ArrayBuffer[] = [];
      for (let index = 0; index < indices.length; index += 1) {
        const onePagePdf = await PDFDocument.create();
        const [copiedPage] = await onePagePdf.copyPages(source, [index]);
        onePagePdf.addPage(copiedPage);
        const saved = await onePagePdf.save();
        const output = new Uint8Array(saved.byteLength);
        output.set(saved);
        outputs.push(output.buffer);
        report(5 + Math.round(((index + 1) / indices.length) * 80), `Splitting page ${index + 1} of ${indices.length}...`);
      }
      workerScope.postMessage(
        { id: task.id, type: "result", files: outputs },
        outputs,
      );
      return;
    } else if (task.operation === "extract-pages") {
      const selected = [...new Set(task.pageIndices ?? [])].sort((a, b) => a - b);
      if (selected.length === 0 || selected.some((index) => !Number.isInteger(index) || index < 0 || index >= indices.length)) {
        throw new Error("Select at least one valid PDF page to extract.");
      }
      result = await PDFDocument.create();
      const pages = await result.copyPages(source, selected);
      pages.forEach((page) => result.addPage(page));
    } else if (task.operation === "delete-pages") {
      const removed = new Set(task.pageIndices ?? []);
      const kept = indices.filter((index) => !removed.has(index));
      if (kept.length === 0) {
        throw new Error("Keep at least one page in the PDF.");
      }
      result = await PDFDocument.create();
      const pages = await result.copyPages(source, kept);
      pages.forEach((page) => result.addPage(page));
    } else if (task.operation === "reorder-pages") {
      const order = task.pageOrder ?? [];
      if (order.length !== indices.length || new Set(order).size !== indices.length ||
        order.some((index) => !Number.isInteger(index) || index < 0 || index >= indices.length)) {
        throw new Error("The new page order is incomplete or invalid.");
      }
      result = await PDFDocument.create();
      const pages = await result.copyPages(source, order);
      pages.forEach((page) => result.addPage(page));
    } else {
      result = source;
      if (task.operation === "rotate-pages") {
        const selected = new Set(task.pageIndices ?? []);
        if (selected.size === 0) throw new Error("Select at least one page to rotate.");
        for (const index of selected) {
          if (!Number.isInteger(index) || index < 0 || index >= indices.length) {
            throw new Error("The page selection is invalid.");
          }
          result.getPage(index).setRotation(degrees(task.angle ?? 90));
          report(10 + Math.round(((index + 1) / indices.length) * 70), `Rotating page ${index + 1} of ${indices.length}...`);
        }
      } else {
        const margins = task.margins;
        if (!margins || Object.values(margins).some((value) => !Number.isFinite(value) || value < 0 || value >= 0.45) ||
          margins.left + margins.right >= 0.9 || margins.top + margins.bottom >= 0.9) {
          throw new Error("Crop margins must leave a visible area on every page.");
        }
        source.getPages().forEach((page, index) => {
          const { width, height } = page.getSize();
          const x = width * margins.left;
          const y = height * margins.bottom;
          page.setCropBox(x, y, width * (1 - margins.left - margins.right), height * (1 - margins.top - margins.bottom));
          report(10 + Math.round(((index + 1) / indices.length) * 70), `Cropping page ${index + 1} of ${indices.length}...`);
        });
      }
    }

    report(85, "Saving the updated PDF...");
    const saved = await result.save();
    const output = new Uint8Array(saved.byteLength);
    output.set(saved);
    workerScope.postMessage(
      { id: task.id, type: "result", bytes: output.buffer },
      [output.buffer],
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to process this PDF.";
    workerScope.postMessage({ id: task.id, type: "error", message });
  }
};

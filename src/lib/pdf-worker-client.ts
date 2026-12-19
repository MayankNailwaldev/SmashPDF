export type PdfWorkerOperation = "delete-pages" | "extract-pages" | "reorder-pages" | "rotate-pages" | "crop-pages" | "merge-pdfs" | "split-pdf";

export type PdfWorkerTask = {
  operation: PdfWorkerOperation;
  fileBytes: ArrayBuffer;
  fileBytesList?: ArrayBuffer[];
  pageIndices?: number[];
  pageOrder?: number[];
  angle?: number;
  margins?: { left: number; right: number; top: number; bottom: number };
};

type PdfWorkerReply =
  | { id: string; type: "progress"; progress: number; message: string }
  | { id: string; type: "result"; bytes?: ArrayBuffer; files?: ArrayBuffer[] }
  | { id: string; type: "error"; message: string };

export function runPdfWorker(
  task: PdfWorkerTask,
  onProgress?: (progress: number, message: string) => void,
): Promise<ArrayBuffer> {
  return runWorker(task, onProgress, false) as Promise<ArrayBuffer>;
}

export function runPdfWorkerFiles(
  task: PdfWorkerTask,
  onProgress?: (progress: number, message: string) => void,
): Promise<ArrayBuffer[]> {
  return runWorker(task, onProgress, true) as Promise<ArrayBuffer[]>;
}

function runWorker(
  task: PdfWorkerTask,
  onProgress: ((progress: number, message: string) => void) | undefined,
  multipleFiles: boolean,
): Promise<ArrayBuffer | ArrayBuffer[]> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("../workers/pdf-worker.ts", import.meta.url), {
      type: "module",
    });
    const id = crypto.randomUUID();

    const finish = (callback: () => void) => {
      worker.terminate();
      callback();
    };

    worker.onmessage = (event: MessageEvent<PdfWorkerReply>) => {
      const reply = event.data;
      if (reply.id !== id) return;

      if (reply.type === "progress") {
        onProgress?.(reply.progress, reply.message);
      } else if (reply.type === "result") {
        const files = reply.files;
        const bytes = reply.bytes;
        if (multipleFiles && files) {
          finish(() => resolve(files));
        } else if (!multipleFiles && bytes) {
          finish(() => resolve(bytes));
        } else {
          finish(() => reject(new Error("PDF worker returned an unexpected result.")));
        }
      } else {
        finish(() => reject(new Error(reply.message)));
      }
    };

    worker.onerror = (event) => {
      event.preventDefault();
      finish(() => reject(new Error("PDF processing failed in the background worker.")));
    };

    worker.onmessageerror = () => {
      finish(() => reject(new Error("The browser could not read the PDF worker response.")));
    };

    worker.postMessage(
      { ...task, id },
      task.fileBytesList ? [task.fileBytes, ...task.fileBytesList] : [task.fileBytes],
    );
  });
}

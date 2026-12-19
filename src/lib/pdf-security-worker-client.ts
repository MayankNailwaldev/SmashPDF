export type PdfSecurityOperation = "protect" | "unlock";

export type PdfSecurityTask = {
  operation: PdfSecurityOperation;
  fileBytes: ArrayBuffer;
  password: string;
  ownerPassword?: string;
};

type PdfSecurityReply =
  | { id: string; type: "progress"; progress: number; message: string }
  | { id: string; type: "result"; bytes: ArrayBuffer }
  | { id: string; type: "error"; message: string };

export function runPdfSecurityWorker(
  task: PdfSecurityTask,
  onProgress?: (progress: number, message: string) => void,
): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("../workers/pdf-security-worker.ts", import.meta.url), {
      type: "module",
    });
    const id = crypto.randomUUID();

    const finish = (callback: () => void) => {
      worker.terminate();
      callback();
    };

    worker.onmessage = (event: MessageEvent<PdfSecurityReply>) => {
      const reply = event.data;
      if (reply.id !== id) return;

      if (reply.type === "progress") {
        onProgress?.(reply.progress, reply.message);
      } else if (reply.type === "result") {
        finish(() => resolve(reply.bytes));
      } else {
        finish(() => reject(new Error(reply.message)));
      }
    };

    worker.onerror = (event) => {
      event.preventDefault();
      finish(() => reject(new Error("PDF security processing failed in the background worker.")));
    };

    worker.onmessageerror = () => {
      finish(() => reject(new Error("The browser could not read the PDF worker response.")));
    };

    worker.postMessage({ ...task, id }, [task.fileBytes]);
  });
}

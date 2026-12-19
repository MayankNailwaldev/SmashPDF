import { PDFDocument } from "@cantoo/pdf-lib";
import type { PdfSecurityTask } from "@/lib/pdf-security-worker-client";

type PdfSecurityRequest = PdfSecurityTask & { id: string };

type PdfSecurityResponse =
  | { id: string; type: "progress"; progress: number; message: string }
  | { id: string; type: "result"; bytes: ArrayBuffer }
  | { id: string; type: "error"; message: string };

type WorkerScope = {
  onmessage: ((event: MessageEvent<PdfSecurityRequest>) => void) | null;
  postMessage(message: PdfSecurityResponse, transfer?: Transferable[]): void;
};

const workerScope = self as unknown as WorkerScope;

workerScope.onmessage = async (event) => {
  const task = event.data;
  const report = (progress: number, message: string) => {
    workerScope.postMessage({ id: task.id, type: "progress", progress, message });
  };

  try {
    report(5, "Checking PDF...");
    const inspection = await PDFDocument.load(task.fileBytes, {
      ignoreEncryption: true,
      updateMetadata: false,
    });
    let outputDocument: PDFDocument;

    if (task.operation === "protect") {
      if (inspection.isEncrypted) {
        throw new Error("This PDF is already password-protected. Unlock it before protecting it again.");
      }

      outputDocument = inspection;
      report(25, "Encrypting with AES-256...");
      outputDocument.encrypt({
        algorithm: "AES-256",
        userPassword: task.password,
        ownerPassword: task.ownerPassword || task.password,
      });
    } else {
      if (!inspection.isEncrypted) {
        throw new Error("This PDF is not password-protected.");
      }

      report(25, "Checking the password and decrypting...");
      const unlockedDocument = await PDFDocument.load(task.fileBytes, { password: task.password });
      outputDocument = await PDFDocument.create();
      const pages = await outputDocument.copyPages(
        unlockedDocument,
        unlockedDocument.getPageIndices(),
      );
      pages.forEach((page) => outputDocument.addPage(page));

      const title = unlockedDocument.getTitle();
      const author = unlockedDocument.getAuthor();
      const subject = unlockedDocument.getSubject();
      const keywords = unlockedDocument.getKeywords();
      const creator = unlockedDocument.getCreator();
      const producer = unlockedDocument.getProducer();
      const creationDate = unlockedDocument.getCreationDate();
      const modificationDate = unlockedDocument.getModificationDate();
      if (title) outputDocument.setTitle(title);
      if (author) outputDocument.setAuthor(author);
      if (subject) outputDocument.setSubject(subject);
      if (keywords) outputDocument.setKeywords(keywords.split(",").map((keyword) => keyword.trim()));
      if (creator) outputDocument.setCreator(creator);
      if (producer) outputDocument.setProducer(producer);
      if (creationDate) outputDocument.setCreationDate(creationDate);
      if (modificationDate) outputDocument.setModificationDate(modificationDate);
    }

    report(80, "Preparing your download...");
    const saved = await outputDocument.save();
    const output = new Uint8Array(saved.byteLength);
    output.set(saved);
    workerScope.postMessage(
      { id: task.id, type: "result", bytes: output.buffer },
      [output.buffer],
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to process this PDF.";
    const friendlyMessage = task.operation === "unlock" && /password/i.test(message)
      ? "The password is incorrect. Check it and try again."
      : message;
    workerScope.postMessage({ id: task.id, type: "error", message: friendlyMessage });
  }
};

"use client";

import { usePathname } from "next/navigation";

const serverProcessedPaths = new Set([
  "/protect-pdf",
  "/unlock-pdf",
  "/sign-pdf",
  "/pdf-to-word",
  "/pdf-to-excel",
  "/summarize-pdf",
  "/translate-pdf",
]);

const toolPaths = new Set([
  "/image-to-pdf",
  "/merge-pdf",
  "/split-pdf",
  "/compress-pdf",
  "/pdf-to-image",
  "/sign-pdf",
  "/rotate-pdf",
  "/extract-pages",
  "/watermark-pdf",
  "/protect-pdf",
  "/unlock-pdf",
  "/pdf-to-word",
  "/pdf-to-excel",
  "/excel-to-pdf",
  "/word-to-pdf",
  "/translate-pdf",
  "/summarize-pdf",
  "/ocr-pdf",
  "/delete-pages",
  "/reorder-pages",
  "/crop-pdf",
  "/redact-pdf",
  "/pdf-to-powerpoint",
  "/html-to-pdf",
]);

export default function ProcessingBadge() {
  const pathname = usePathname();
  if (!pathname || !toolPaths.has(pathname)) return null;

  const isServerProcessed = serverProcessedPaths.has(pathname);

  return (
    <div
      className="mx-auto mt-5 w-fit max-w-[calc(100%-2rem)] rounded-full border border-slate-200 bg-white px-4 py-2 text-center text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
      role="status"
    >
      {isServerProcessed
        ? "Uploaded to our server and deleted within 15 minutes."
        : "Runs in your browser, files never leave your device."}
    </div>
  );
}

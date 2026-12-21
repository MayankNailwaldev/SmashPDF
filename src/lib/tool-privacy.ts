const serverProcessedToolSlugs = new Set([
  "/sign-pdf",
  "/pdf-to-word",
  "/pdf-to-excel",
  "/summarize-pdf",
  "/translate-pdf",
]);

export const SERVER_UPLOAD_RETENTION_COPY =
  "SmashPDF deletes uploaded files when processing finishes. If processing is interrupted, cleanup marks the workspace stale after 15 minutes and checks every five minutes while the server process is running. Removal normally happens within about 20 minutes, but is not guaranteed if the process stops before cleanup runs.";

export function isServerProcessedTool(slug: string): boolean {
  return serverProcessedToolSlugs.has(slug);
}

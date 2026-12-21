"use client";

import { usePathname } from "next/navigation";
import { tools } from "@/data/tools";
import { isServerProcessedTool } from "@/lib/tool-privacy";

const toolPaths = new Set(tools.map((tool) => tool.slug));

export default function ProcessingBadge() {
  const pathname = usePathname();
  if (!pathname || !toolPaths.has(pathname)) return null;

  return (
    <div
      className="mx-auto mt-5 w-fit max-w-[calc(100%-2rem)] rounded-full border border-slate-200 bg-white px-4 py-2 text-center text-sm font-medium text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
      role="status"
    >
      {isServerProcessedTool(pathname)
        ? "Uploaded to SmashPDF for server processing; see this page for cleanup details."
        : "Runs in your browser, files never leave your device."}
    </div>
  );
}

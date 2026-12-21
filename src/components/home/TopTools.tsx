import Link from "next/link";
import { tools } from "@/data/tools";
import { isServerProcessedTool } from "@/lib/tool-privacy";

export default function TopTools() {
  // Choose a set of top tools by slug or first few entries
  const topSlugs = ["image-to-pdf", "merge-pdf", "split-pdf", "compress-pdf", "pdf-to-image", "ocr-pdf"];
  const top = tools.filter((t) => topSlugs.includes(t.slug.replace(/^\//, "")));

  return (
    <section className="bg-slate-50 py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Top tools</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">Get started quickly</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">Quick links to common PDF tasks — open a tool to see its limits and file handling.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {top.map((tool) => (
            <div key={tool.id} className="card flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="text-4xl">{tool.icon}</div>
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{tool.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{tool.description}</p>
                <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {isServerProcessedTool(tool.slug)
                    ? "File uploaded to SmashPDF"
                    : "Runs in your browser"}
                </p>
                <div className="mt-3">
                  <Link href={tool.slug} className="btn-primary inline-flex text-sm">
                    Open Tool →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

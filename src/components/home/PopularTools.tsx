import ToolCard from "@/components/tools/ToolCard";
import { tools } from "@/data/tools";

export default function PopularTools() {
  return (
    <section id="tools" className="bg-gray-100 py-16 sm:py-20 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center sm:mb-12">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600 dark:text-blue-300">
            All tools
          </p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
            PDF tools for common tasks
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg dark:text-slate-300">
            Choose the tool for your file, review how it processes documents, and download the result when processing is complete.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard
              key={tool.id}
              icon={tool.icon}
              title={tool.title}
              description={tool.description}
              slug={tool.slug}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
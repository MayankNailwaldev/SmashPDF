import ToolCard from "@/components/tools/ToolCard";
import { tools } from "@/data/tools";

export default function PopularTools() {
  return (
    <section id="tools" className="bg-gray-100 py-20 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600 dark:text-blue-300">
            All tools
          </p>
          <h2 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">
            Everything you need for PDF work
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
            Choose the right tool for your file, then download the result immediately. SmashPDF keeps the experience fast and simple.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
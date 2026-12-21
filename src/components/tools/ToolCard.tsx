import Link from "next/link";
import { isServerProcessedTool } from "@/lib/tool-privacy";

type ToolCardProps = {
  icon: string;
  title: string;
  description: string;
  slug: string;
};

export default function ToolCard({
  icon,
  title,
  description,
  slug,
}: ToolCardProps) {
  return (
    <div className="card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="text-4xl">{icon}</div>

      <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>

      <p className="mt-2 text-slate-600 dark:text-slate-300">
        {description}
      </p>

      <p className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-300">
        {isServerProcessedTool(slug)
          ? "File uploaded to SmashPDF"
          : "Runs in your browser"}
      </p>

      <div className="mt-3">
        <Link href={slug} className="btn-primary">
          Open Tool →
        </Link>
      </div>
    </div>
  );
}
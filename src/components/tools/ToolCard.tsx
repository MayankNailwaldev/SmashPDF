import Link from "next/link";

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
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-900">
      <div className="text-5xl">{icon}</div>

      <h3 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
        {title}
      </h3>

      <p className="mt-3 text-slate-600 dark:text-slate-300">
        {description}
      </p>

      <Link
        href={slug}
        className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
      >
        Open Tool →
      </Link>
    </div>
  );
}
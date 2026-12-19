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
    <div className="card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="text-4xl">{icon}</div>

      <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>

      <p className="mt-2 text-slate-600 dark:text-slate-300">
        {description}
      </p>

      <div className="mt-3">
        <Link href={slug} className="btn-primary">
          Open Tool →
        </Link>
      </div>
    </div>
  );
}
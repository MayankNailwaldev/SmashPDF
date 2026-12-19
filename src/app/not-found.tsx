import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">404</p>
      <h1 className="mt-4 text-4xl font-extrabold text-slate-900 dark:text-white">Page not found</h1>
      <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-300">
        That page may have moved or the address may be incorrect.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn-primary">Go to homepage</Link>
        <Link href="/merge-pdf" className="rounded-xl border border-slate-300 px-5 py-3 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
          Browse PDF tools
        </Link>
      </div>
    </main>
  );
}

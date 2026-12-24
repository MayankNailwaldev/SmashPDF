export default function Hero() {
  return (
    <section className="bg-slate-50 py-10 sm:py-16 lg:py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
        <span className="inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300" role="status">
          🚀 Free • No account • Clear file handling
        </span>

        <h1 className="mt-8 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl md:text-6xl">
          Free online PDF tools
        </h1>
        <p className="mt-3 text-xl font-semibold text-blue-600 dark:text-blue-400 sm:text-2xl">
          Merge, convert, compress, and edit PDFs with SmashPDF
        </p>

        <p className="mx-auto mt-6 max-w-2xl text-base text-gray-600 sm:text-lg dark:text-slate-300">
          Convert, merge, split, compress, and edit PDFs with clear file-handling labels. Most tools run in your browser; server-assisted tools explain what is uploaded and how it is handled.
        </p>

        <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:justify-center">
          <a href="/image-to-pdf" aria-label="Start with Image to PDF" className="btn-primary inline-flex w-full items-center justify-center px-6 py-3 text-base font-semibold rounded-full sm:w-auto sm:text-lg">
            Start with Image to PDF
          </a>
          <a href="#tools" aria-label="Browse all tools" className="inline-flex w-full items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-900 transition hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:w-auto sm:text-lg">
            Browse all tools
          </a>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-5 text-left shadow-sm dark:bg-slate-900 sm:p-6">
            <p className="text-3xl">🛡️</p>
            <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">Know where files go</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Every tool labels whether your file stays in your browser or is uploaded for server processing.</p>
          </div>
          <div className="rounded-3xl bg-white p-5 text-left shadow-sm dark:bg-slate-900 sm:p-6">
            <p className="text-3xl">⚡</p>
            <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">Browser-based options</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Browser-based tools process files on your device without an upload step.</p>
          </div>
          <div className="rounded-3xl bg-white p-5 text-left shadow-sm dark:bg-slate-900 sm:p-6">
            <p className="text-3xl">💯</p>
            <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">No sign-ups</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Use the tools immediately with no login required and no hidden fees.</p>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Free forever. Advertising helps fund hosting and development; core PDF tools do not require a paid plan.
        </p>
      </div>
    </section>
  );
}
export default function Hero() {
  return (
    <section className="bg-slate-50 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-6 text-center">
        <span className="inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300" role="status">
          🚀 Free • Secure • No account needed
        </span>

        <h1 className="mt-8 text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white md:text-7xl">
          SmashPDF
          <span className="block text-blue-600">Powerful PDF tools in your browser</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-slate-300">
          Convert, merge, split, compress, sign, and export PDFs instantly. All tools run fast in your browser and keep your files private.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:justify-center">
          <a href="/image-to-pdf" aria-label="Open Image to PDF tool" className="inline-flex items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-lg font-semibold text-white transition hover:bg-blue-700">
            Start with Image → PDF
          </a>
          <a href="#tools" aria-label="See all PDF tools" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-8 py-3 text-lg font-semibold text-slate-900 transition hover:border-blue-600 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800">
            Browse all tools
          </a>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 text-left shadow-sm dark:bg-slate-900">
            <p className="text-3xl">🛡️</p>
            <h3 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">Private by default</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Files are processed directly in your browser so nothing is uploaded without your consent.</p>
          </div>
          <div className="rounded-3xl bg-white p-6 text-left shadow-sm dark:bg-slate-900">
            <p className="text-3xl">⚡</p>
            <h3 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">Instant processing</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Upload and download PDFs quickly without waiting for slow server queues.</p>
          </div>
          <div className="rounded-3xl bg-white p-6 text-left shadow-sm dark:bg-slate-900">
            <p className="text-3xl">💯</p>
            <h3 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">No sign-ups</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Use the tools immediately with no login required and no hidden fees.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
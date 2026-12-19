"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">SmashPDF is temporarily unavailable</h1>
          <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-300">
            An unexpected error stopped the page from loading. Please try again.
          </p>
          <button type="button" onClick={reset} className="btn-primary mt-8">Try again</button>
        </main>
      </body>
    </html>
  );
}

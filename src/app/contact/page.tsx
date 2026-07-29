import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the owner of SmashPDF for questions or support.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">Contact</p>
        <h1 className="mt-4 text-4xl font-bold text-slate-900 dark:text-white">Get in touch</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
          Have a question, feature request, or need help with a PDF? Reach out and we will get back to you soon.
        </p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-800/60">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Owner
              </p>
              <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">Mayank Nailwal</p>
            </div>
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                Email
              </p>
              <a href="mailto:mayanknailwal6@gmail.com" className="mt-1 block text-xl font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200">
                mayanknailwal6@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

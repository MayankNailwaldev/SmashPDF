import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
          <div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Fast, private PDF tools for everyone.</p>
          </div>

          <div className="flex flex-wrap gap-6">
            <Link href="/contact" className="text-sm text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400">
              Contact
            </Link>
            <Link href="/privacy-policy" className="text-sm text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="text-sm text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400">
              Terms of Service
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-2 text-center text-sm text-slate-500 dark:text-slate-400 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} SmashPDF. All rights reserved.</p>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
            <a href="/contact" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
              Contact support
            </a>
            <a href="mailto:mayanknailwal6@gmail.com" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
              Email us
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

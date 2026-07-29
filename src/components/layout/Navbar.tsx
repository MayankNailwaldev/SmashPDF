"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";

type ThemeMode = "light" | "dark";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === "undefined") return "light";
    const savedTheme = window.localStorage.getItem("theme") as ThemeMode | null;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    return savedTheme ?? (prefersDark ? "dark" : "light");
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem("theme", theme);
  }, [theme]);

  const isDark = theme === "dark";
  const linkClass = `transition hover:text-blue-600 ${isDark ? "text-slate-200" : "text-slate-700"}`;
  const mobileMenuClass = isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white";
  const headerClass = isDark ? "border-slate-700 bg-slate-900 text-slate-100" : "border-slate-200 bg-white text-slate-900";
  const buttonClass = isDark
    ? "border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700"
    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100";

  return (
    <header className={`border-b ${headerClass}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className={`flex items-center gap-3 rounded-full px-3 py-2 transition ${isDark ? "text-slate-100 hover:bg-slate-800" : "text-slate-900 hover:bg-slate-100"}`}>
          <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white shadow-sm`}>
            S
          </div>
          <div className="leading-tight">
            <div className="text-lg font-semibold tracking-tight">SmashPDF</div>
            <div className={`text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>PDF Tools</div>
          </div>
        </Link>

        <div className="hidden items-center gap-6 md:flex" aria-hidden={open}>
          <Link href="/" className={`rounded-md px-3 py-2 font-medium ${linkClass}`} aria-label="Home">
            Home
          </Link>

          <Link
            href="/contact"
            className={`rounded-md px-3 py-2 font-medium ${linkClass}`}
            aria-label="Contact"
            onClick={() => setOpen(false)}
          >
            Contact
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${buttonClass}`}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
            <span>{isDark ? "Light" : "Dark"}</span>
          </button>

          <Link
            href="/image-to-pdf"
            className="hidden rounded-lg bg-blue-600 px-5 py-2.5 text-white transition hover:bg-blue-700 md:inline-flex"
          >
            Get Started
          </Link>

          <button
            className={`inline-flex items-center rounded-lg border p-2 md:hidden ${buttonClass}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className={`border-t md:hidden ${mobileMenuClass}`}>
          <nav className="mx-auto max-w-7xl px-6 py-4">
            <ul className="flex flex-col gap-3">
              <li>
                <Link href="/" className={`block py-2 ${isDark ? "text-slate-200" : "text-slate-700"}`}>
                  Tools
                </Link>
              </li>
              <li>
                <Link href="/" className={`block py-2 ${isDark ? "text-slate-200" : "text-slate-700"}`}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/contact" className={`block py-2 ${isDark ? "text-slate-200" : "text-slate-700"}`}>
                  Contact
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
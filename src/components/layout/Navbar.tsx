"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { tools } from "@/data/tools";

type ThemeMode = "light" | "dark";

export default function Navbar() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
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

  // keyboard shortcut: press / to focus search (ignores when typing in inputs)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/") {
        const active = document.activeElement;
        if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || (active as HTMLElement).isContentEditable)) return;
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isDark = theme === "dark";
  const linkClass = `transition hover:text-blue-600 ${isDark ? "text-slate-200" : "text-slate-700"}`;
  const mobileMenuClass = isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white";
  const headerClass = isDark ? "border-slate-700 bg-slate-900 text-slate-100" : "border-slate-200 bg-white text-slate-900";
  const buttonClass = isDark
    ? "border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700"
    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100";

  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const focusedIndexRef = useRef<number>(-1);
  const toolsRef = useRef<HTMLDivElement | null>(null);
  const filteredTools = tools.filter((tool) => tool.title.toLowerCase().includes(searchTerm.toLowerCase()));
  const activeFocusedIndex = (toolsOpen || open) && focusedIndex >= 0 && focusedIndex < filteredTools.length
    ? focusedIndex
    : -1;

  useEffect(() => {
    if (!toolsOpen) {
      focusedIndexRef.current = -1;
      return;
    }
    if (focusedIndexRef.current >= filteredTools.length) {
      focusedIndexRef.current = Math.max(filteredTools.length - 1, 0);
    }
  }, [filteredTools.length, searchTerm, toolsOpen]);

  useEffect(() => {
    if (!toolsOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(event.target as Node)) {
        setToolsOpen(false);
      }
    };

    const handleFocusOutside = (event: FocusEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(event.target as Node)) {
        setToolsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("focusin", handleFocusOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("focusin", handleFocusOutside);
    };
  }, [toolsOpen]);

  return (
    <header className={`sticky top-0 z-50 border-b backdrop-blur ${headerClass}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-3 py-2 sm:px-6 sm:py-3 lg:px-8">
        <Link href="/" className={`flex items-center gap-3 rounded-full px-2 py-2 transition ${isDark ? "text-slate-100 hover:bg-slate-800" : "text-slate-900 hover:bg-slate-100"}`}>
          <Image src="/logo.svg" alt="SmashPDF logo" width={40} height={40} className="h-10 w-10 rounded-full object-contain shadow-sm" />
          <div className="leading-tight">
            <div className="text-lg font-semibold tracking-tight">SmashPDF</div>
            <div className={`text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>PDF Tools</div>
          </div>
        </Link>

        <div className="hidden items-center gap-4 md:flex" aria-hidden={open}>
          <div className="relative" ref={toolsRef}>
          {/* filtered tools list and keyboard navigation */}
          <input
            ref={inputRef}
            role="combobox"
            aria-controls="tools-dropdown"
            aria-expanded={toolsOpen}
            aria-autocomplete="list"
            type="search"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              focusedIndexRef.current = -1;
              setFocusedIndex(-1);
              setToolsOpen(true);
            }}
            onFocus={() => {
              if (!toolsOpen) {
                focusedIndexRef.current = -1;
                setFocusedIndex(-1);
              }
              setToolsOpen(true);
            }}
            onKeyDown={(e) => {
              const filtered = tools.filter((tool) => tool.title.toLowerCase().includes(searchTerm.toLowerCase()));
              if (e.key === "Enter") {
                if (filtered.length > 0) {
                  if (focusedIndexRef.current >= 0 && focusedIndexRef.current < filtered.length) {
                    const target = filtered[focusedIndexRef.current].slug;
                    setSearchTerm("");
                    setToolsOpen(false);
                    router.push(target);
                    return;
                  }
                  const target = filtered[0].slug;
                  setSearchTerm("");
                  setToolsOpen(false);
                  router.push(target);
                }
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                if (filtered.length === 0) return;
                focusedIndexRef.current = Math.min(focusedIndexRef.current + 1, filtered.length - 1);
                setFocusedIndex(focusedIndexRef.current);
                const el = document.getElementById(`tool-${focusedIndexRef.current}`);
                if (el) el.focus();
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                if (filtered.length === 0) return;
                focusedIndexRef.current = Math.max(focusedIndexRef.current - 1, 0);
                setFocusedIndex(focusedIndexRef.current);
                const el = document.getElementById(`tool-${focusedIndexRef.current}`);
                if (el) el.focus();
              } else if (e.key === "/") {
                // ignore
              }
            }}
            placeholder="Search tools..."
            aria-label="Search tools"
            className="mr-3 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />

          <button
            type="button"
            onClick={() => {
              const next = !toolsOpen;
              setToolsOpen(next);
              if (!next) {
                focusedIndexRef.current = -1;
                setFocusedIndex(-1);
              }
            }}
            className={`rounded-full px-3 py-2 font-medium transition ${linkClass}`}
            aria-haspopup="true"
            aria-expanded={toolsOpen}
          >
            Tools
          </button>
          {toolsOpen && (
            <div id="tools-dropdown" role="listbox" aria-label="Tools" className="absolute left-0 z-20 mt-2 w-72 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-950">
              {(() => {
                const filtered = tools.filter((tool) => tool.title.toLowerCase().includes(searchTerm.toLowerCase()));
                if (filtered.length === 0) {
                  return <div className="p-4 text-sm text-slate-500">No tools found</div>;
                }
                return filtered.map((tool, idx) => (
                  <Link
                    id={`tool-${idx}`}
                    key={tool.slug}
                    href={tool.slug}
                    role="option"
                    aria-selected={activeFocusedIndex === idx}
                    tabIndex={-1}
                    className={`block border-b border-slate-100 px-4 py-3 text-sm transition dark:border-slate-800 ${activeFocusedIndex === idx ? "bg-blue-600 text-white" : (isDark ? "text-slate-200" : "text-slate-700")} hover:bg-blue-600 hover:text-white`}
                    onMouseEnter={() => {
                      focusedIndexRef.current = idx;
                      setFocusedIndex(idx);
                    }}
                    onClick={() => {
                      setToolsOpen(false);
                      setSearchTerm("");
                      focusedIndexRef.current = -1;
                      setFocusedIndex(-1);
                    }}
                  >
                    {tool.title}
                  </Link>
                ));
              })()}
            </div>
          )}
        </div>

        <Link
          href="/contact"
          className={`rounded-full px-4 py-2.5 sm:px-3 font-medium ${linkClass}`}
          aria-label="Contact"
          onClick={() => setOpen(false)}
        >
          Contact
        </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-sm font-medium transition sm:px-3 ${buttonClass}`}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={isDark}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
            <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
          </button>


          <Link href="/blog" className={`hidden md:inline-flex ml-0 btn-primary rounded-full`}>
            Blog
          </Link>

          <button
            className={`inline-flex items-center rounded-full border p-2.5 md:hidden ${buttonClass}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => {
              const next = !open;
              setOpen(next);
              if (!next) {
                focusedIndexRef.current = -1;
                setFocusedIndex(-1);
              }
            }}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className={`border-t md:hidden ${mobileMenuClass}`}>
         <nav className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
            <div className="mb-3">
              <input
                type="search"
                role="combobox"
                aria-controls="mobile-tools-list"
                aria-expanded={open}
                aria-autocomplete="list"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  const filtered = tools.filter((tool) => tool.title.toLowerCase().includes(searchTerm.toLowerCase()));
                  if (e.key === "Enter") {
                    if (filtered.length > 0) {
                      setSearchTerm("");
                      setOpen(false);
                      router.push(filtered[focusedIndexRef.current >= 0 ? focusedIndexRef.current : 0].slug);
                    }
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    if (filtered.length === 0) return;
                    focusedIndexRef.current = Math.min(focusedIndexRef.current + 1, filtered.length - 1);
                    setFocusedIndex(focusedIndexRef.current);
                    // focus the mobile item
                    setTimeout(() => {
                      const el = document.querySelector(`[data-mobile-idx="${focusedIndexRef.current}"]`) as HTMLElement | null;
                      if (el) {
                        el.focus();
                        el.scrollIntoView({ block: "nearest" });
                      }
                    }, 0);
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    if (filtered.length === 0) return;
                    focusedIndexRef.current = Math.max(focusedIndexRef.current - 1, 0);
                    setFocusedIndex(focusedIndexRef.current);
                    setTimeout(() => {
                      const el = document.querySelector(`[data-mobile-idx="${focusedIndexRef.current}"]`) as HTMLElement | null;
                      if (el) {
                        el.focus();
                        el.scrollIntoView({ block: "nearest" });
                      }
                    }, 0);
                  }
                }}
                placeholder="Search tools..."
                aria-label="Search tools"
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
            <ul className="flex flex-col gap-3">
              {/* Primary navigation always visible at top of mobile menu */}
              <li>
                <Link href="/" className={`block rounded-2xl px-4 py-3 ${isDark ? "text-slate-200" : "text-slate-700"} transition hover:bg-blue-600 hover:text-white`} onClick={() => setOpen(false)}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/blog" className={`block rounded-2xl px-4 py-3 ${isDark ? "text-slate-200" : "text-slate-700"} transition hover:bg-blue-600 hover:text-white`} onClick={() => setOpen(false)}>
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/contact" className={`block rounded-2xl px-4 py-3 ${isDark ? "text-slate-200" : "text-slate-700"} transition hover:bg-blue-600 hover:text-white`} onClick={() => setOpen(false)}>
                  Contact
                </Link>
              </li>

              {/* Divider */}
              <li>
                <div className="border-t my-1" />
              </li>

              {/* Tool search results (scroll if long) */}
              {tools
                .filter((tool) => tool.title.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((tool, idx) => (
                  <li key={tool.slug}>
                    <Link
                      href={tool.slug}
                      data-mobile-idx={idx}
                      tabIndex={-1}
                      className={`block rounded-2xl px-4 py-3 ${isDark ? "text-slate-200" : "text-slate-700"} transition hover:bg-blue-600 hover:text-white ${activeFocusedIndex === idx ? "bg-blue-600 text-white" : ""}`}
                      onMouseEnter={() => {
                        focusedIndexRef.current = idx;
                        setFocusedIndex(idx);
                      }}
                      onClick={() => setOpen(false)}
                    >
                      {tool.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
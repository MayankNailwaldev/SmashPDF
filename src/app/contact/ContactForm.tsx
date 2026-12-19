"use client";

import { useState, type FormEvent } from "react";
import { PUBLIC_CONTACT_EMAIL } from "@/lib/constants";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mailtoHref, setMailtoHref] = useState<string | null>(null);

  const buildMailtoLink = (recipient: string, nameValue: string, emailValue: string, messageValue: string) => {
    const subject = encodeURIComponent(`SmashPDF contact form: ${nameValue}`);
    const body = encodeURIComponent(`Name: ${nameValue}\nEmail: ${emailValue}\n\nMessage:\n${messageValue}`);
    return `mailto:${recipient}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nameValue = name.trim();
    const emailValue = email.trim();
    const messageValue = message.trim();

    if (!nameValue || !emailValue || !messageValue) {
      setStatus("error");
      setErrorMessage("Please fill in all fields before sending your message.");
      setMailtoHref(null);
      return;
    }

    try {
      setStatus("idle");
      setErrorMessage(null);
      setMailtoHref(null);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameValue, email: emailValue, message: messageValue }),
      });

      if (res.ok) {
        setStatus("sent");
        setErrorMessage(null);
        setMailtoHref(null);
        setName("");
        setEmail("");
        setMessage("");
      } else {
        const data = await res.json();
        console.error("Contact API error", data);
        const fallbackLink = buildMailtoLink(PUBLIC_CONTACT_EMAIL, nameValue, emailValue, messageValue);
        setStatus("error");
        setMailtoHref(fallbackLink);
        setErrorMessage(
          data?.error?.includes("SMTP not configured")
            ? "SMTP is not configured for this deployment. You can still send us a message using your email client."
            : data?.error || "Failed to send your message. Please try again later."
        );
      }
    } catch (err) {
      console.error(err);
      const recipient = PUBLIC_CONTACT_EMAIL;
      const fallbackLink = buildMailtoLink(recipient, nameValue, emailValue, messageValue);
      setStatus("error");
      setMailtoHref(fallbackLink);
      setErrorMessage("Failed to send your message. You can also email us directly using your email client.");
    }
  };

  return (
    <form className="mt-10 space-y-6" onSubmit={handleSubmit}>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        Name
        <input
          type="text"
          value={name}
          required
          onChange={(event) => setName(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-900/30"
          placeholder="Your name"
        />
      </label>

      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        Email
        <input
          type="email"
          value={email}
          required
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-900/30"
          placeholder="you@example.com"
        />
      </label>

      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        Message
        <textarea
          value={message}
          required
          onChange={(event) => setMessage(event.target.value)}
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-900/30"
          rows={6}
          placeholder="How can we help?"
        />
      </label>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-blue-400"
        >
          Send message
        </button>

        <p className="text-sm text-slate-600 dark:text-slate-400">
          Or email us directly at{' '}
          <a href={`mailto:${PUBLIC_CONTACT_EMAIL}`} className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-300 dark:hover:text-blue-200">
            {PUBLIC_CONTACT_EMAIL}
          </a>
        </p>
      </div>

      {status === "sent" && (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-800 dark:bg-green-950/20 dark:text-green-200">
          Your message has been sent successfully. We&apos;ll respond as soon as possible.
        </div>
      )}

      {status === "error" && errorMessage && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/20 dark:text-rose-200">
          {errorMessage}
          {mailtoHref && (
            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={mailtoHref}
                className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Open email client
              </a>
              <a
                href={`mailto:${PUBLIC_CONTACT_EMAIL}`}
                className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900"
              >
                Send directly to {PUBLIC_CONTACT_EMAIL}
              </a>
            </div>
          )}
        </div>
      )}
    </form>
  );
}

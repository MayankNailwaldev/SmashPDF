import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { PUBLIC_CONTACT_EMAIL } from "@/lib/constants";

const contactRequests = new Map<string, { count: number; resetAt: number }>();

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// POST /api/contact
export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("x-real-ip") ??
      "unknown";
    const now = Date.now();
    const existing = contactRequests.get(ip);
    if (!existing || existing.resetAt <= now) {
      contactRequests.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    } else if (existing.count >= 5) {
      return NextResponse.json(
        { error: "Too many messages. Please wait before trying again." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    } else {
      existing.count += 1;
    }

    const body: unknown = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    const { name, email, message } = body as Record<string, unknown>;
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !message.trim()
    ) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    if (name.trim().length > 100 || email.trim().length > 254 || message.trim().length > 5000) {
      return NextResponse.json({ error: "One or more fields are too long." }, { status: 413 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const safeName = name.trim();
    const safeEmail = email.trim();
    const safeMessage = message.trim();

    // Use environment SMTP settings. Configure these in your hosting environment:
    // SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_RECIPIENT
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const recipient = process.env.CONTACT_RECIPIENT || PUBLIC_CONTACT_EMAIL;

    if (!host || !port || !user || !pass) {
      // SMTP not configured — return an informative error so the client can fallback to mailto.
      return NextResponse.json(
        { error: "SMTP not configured. Please configure SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS to enable server email delivery." },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for other ports
      auth: {
        user,
        pass,
      },
    });

    const mail = {
      from: user,
      replyTo: safeEmail,
      to: recipient,
      subject: `SmashPDF contact form: ${safeName}`,
      text: `Name: ${safeName}\nEmail: ${safeEmail}\n\nMessage:\n${safeMessage}`,
      html: `<p><strong>Name:</strong> ${escapeHtml(safeName)}</p><p><strong>Email:</strong> ${escapeHtml(safeEmail)}</p><p><strong>Message:</strong></p><p>${escapeHtml(safeMessage).replace(/\n/g, "<br />")}</p>`,
    };

    await transporter.sendMail(mail);

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    console.error("/api/contact error", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

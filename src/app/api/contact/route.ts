import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { PUBLIC_CONTACT_EMAIL } from "@/lib/constants";

// POST /api/contact
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, message } = body;
    if (!name || !email || !message) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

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
      replyTo: email,
      to: recipient,
      subject: `SmashPDF contact form: ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Message:</strong></p><p>${message.replace(/\n/g, "<br />")}</p>`,
    };

    await transporter.sendMail(mail);

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    console.error("/api/contact error", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

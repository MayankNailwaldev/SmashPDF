import type { Metadata } from "next";
import ProtectPdfClient from "./ProtectPdfClient";

export const metadata: Metadata = {
  title: "Protect PDF",
  description: "Encrypt a PDF with a password using a secure server-side API.",
  openGraph: {
    title: "Protect PDF",
    description: "Encrypt a PDF with a password using a secure server-side API.",
  },
};

export default function ProtectPdfPage() {
  return <ProtectPdfClient />;
}

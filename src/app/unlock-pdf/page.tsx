import type { Metadata } from "next";
import UnlockPdfClient from "./UnlockPdfClient";

export const metadata: Metadata = {
  title: "Unlock PDF",
  description: "Remove password protection from a PDF using a secure server-side API.",
  openGraph: {
    title: "Unlock PDF",
    description: "Remove password protection from a PDF using a secure server-side API.",
  },
};

export default function UnlockPdfPage() {
  return <UnlockPdfClient />;
}

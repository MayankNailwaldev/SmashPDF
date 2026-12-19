import type { Metadata } from "next";
import ExtractPagesClient from "./ExtractPagesClient";

export const metadata: Metadata = {
  title: "Extract Pages from PDF",
  description: "Select and extract pages from a PDF file directly in your browser.",
  openGraph: {
    title: "Extract PDF Pages",
    description: "Select and extract pages from a PDF file directly in your browser.",
  },
};

export default function ExtractPagesPage() {
  return <ExtractPagesClient />;
}

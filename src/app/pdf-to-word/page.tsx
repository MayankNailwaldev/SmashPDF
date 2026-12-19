import type { Metadata } from "next";
import PdfToWordClient from "./PdfToWordClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/pdf-to-word");

export default function PdfToWordPage() {
  return <PdfToWordClient />;
}

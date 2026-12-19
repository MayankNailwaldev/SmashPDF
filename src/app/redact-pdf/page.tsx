import type { Metadata } from "next";
import RedactPdfClient from "./RedactPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/redact-pdf");

export default function RedactPdfPage() {
  return <RedactPdfClient />;
}

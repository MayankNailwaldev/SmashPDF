import type { Metadata } from "next";
import PdfToImageClient from "./PdfToImageClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/pdf-to-image");

export default function PdfToImagePage() {
  return <PdfToImageClient />;
}

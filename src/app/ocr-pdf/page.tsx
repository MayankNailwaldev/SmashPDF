import type { Metadata } from "next";
import OcrPdfClient from "./OcrPdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/ocr-pdf");

export default function OcrPdfPage() {
  return (<><OcrPdfClient /><ToolSeoContent slug="/ocr-pdf" /></>);
}

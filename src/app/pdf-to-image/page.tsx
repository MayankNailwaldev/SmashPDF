import type { Metadata } from "next";
import PdfToImageClient from "./PdfToImageClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/pdf-to-image");

export default function PdfToImagePage() {
  return (<><PdfToImageClient /><ToolSeoContent slug="/pdf-to-image" /></>);
}

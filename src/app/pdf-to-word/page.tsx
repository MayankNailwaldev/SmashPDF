import type { Metadata } from "next";
import PdfToWordClient from "./PdfToWordClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/pdf-to-word");

export default function PdfToWordPage() {
  return (<><PdfToWordClient /><ToolSeoContent slug="/pdf-to-word" /></>);
}

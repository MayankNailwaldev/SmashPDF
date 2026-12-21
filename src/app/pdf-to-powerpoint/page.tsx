import type { Metadata } from "next";
import PdfToPowerPointClient from "./PdfToPowerPointClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/pdf-to-powerpoint");

export default function PdfToPowerPointPage() {
  return (<><PdfToPowerPointClient /><ToolSeoContent slug="/pdf-to-powerpoint" /></>);
}

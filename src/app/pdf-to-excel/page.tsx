import type { Metadata } from "next";
import PdfToExcelClient from "./PdfToExcelClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/pdf-to-excel");

export default function PdfToExcelPage() {
  return (<><PdfToExcelClient /><ToolSeoContent slug="/pdf-to-excel" /></>);
}

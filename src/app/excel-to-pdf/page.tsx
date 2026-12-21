import type { Metadata } from "next";
import ExcelToPdfClient from "./ExcelToPdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/excel-to-pdf");

export default function ExcelToPdfPage() {
  return (<><ExcelToPdfClient /><ToolSeoContent slug="/excel-to-pdf" /></>);
}

import type { Metadata } from "next";
import ExcelToPdfClient from "./ExcelToPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/excel-to-pdf");

export default function ExcelToPdfPage() {
  return <ExcelToPdfClient />;
}

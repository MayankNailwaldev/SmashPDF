import type { Metadata } from "next";
import SplitPdfClient from "./SplitPdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/split-pdf");

export default function SplitPdfPage() {
  return (<><SplitPdfClient /><ToolSeoContent slug="/split-pdf" /></>);
}

import type { Metadata } from "next";
import SummarizePdfClient from "./SummarizePdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/summarize-pdf");

export default function SummarizePdfPage() {
  return (<><SummarizePdfClient /><ToolSeoContent slug="/summarize-pdf" /></>);
}

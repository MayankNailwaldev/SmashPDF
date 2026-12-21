import type { Metadata } from "next";
import MergePdfClient from "./MergePdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/merge-pdf");

export default function MergePdfPage() {
  return (<><MergePdfClient /><ToolSeoContent slug="/merge-pdf" /></>);
}

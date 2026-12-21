import type { Metadata } from "next";
import HtmlToPdfClient from "./HtmlToPdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/html-to-pdf");

export default function HtmlToPdfPage() {
  return (<><HtmlToPdfClient /><ToolSeoContent slug="/html-to-pdf" /></>);
}

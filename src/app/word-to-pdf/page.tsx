import type { Metadata } from "next";
import WordToPdfClient from "./WordToPdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/word-to-pdf");

export default function WordToPdfPage() {
  return (<><WordToPdfClient /><ToolSeoContent slug="/word-to-pdf" /></>);
}

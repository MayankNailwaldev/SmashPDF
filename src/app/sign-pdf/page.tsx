import type { Metadata } from "next";
import SignPdfClient from "./SignPdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata: Metadata = getToolMetadata("/sign-pdf");

export default function SignPdfPage() {
  return (<><SignPdfClient /><ToolSeoContent slug="/sign-pdf" /></>);
}

import type { Metadata } from "next";
import HtmlToPdfClient from "./HtmlToPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/html-to-pdf");

export default function HtmlToPdfPage() {
  return <HtmlToPdfClient />;
}

import type { Metadata } from "next";
import SummarizePdfClient from "./SummarizePdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/summarize-pdf");

export default function SummarizePdfPage() {
  return <SummarizePdfClient />;
}

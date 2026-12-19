import type { Metadata } from "next";
import SplitPdfClient from "./SplitPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/split-pdf");

export default function SplitPdfPage() {
  return <SplitPdfClient />;
}

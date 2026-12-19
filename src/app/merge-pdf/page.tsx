import type { Metadata } from "next";
import MergePdfClient from "./MergePdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/merge-pdf");

export default function MergePdfPage() {
  return <MergePdfClient />;
}

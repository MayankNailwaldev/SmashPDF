import type { Metadata } from "next";
import CompressPdfClient from "./CompressPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/compress-pdf");

export default function CompressPdfPage() {
  return <CompressPdfClient />;
}

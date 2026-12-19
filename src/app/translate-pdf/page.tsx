import type { Metadata } from "next";
import TranslatePdfClient from "./TranslatePdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/translate-pdf");

export default function TranslatePdfPage() {
  return <TranslatePdfClient />;
}

import type { Metadata } from "next";
import WordToPdfClient from "./WordToPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/word-to-pdf");

export default function WordToPdfPage() {
  return <WordToPdfClient />;
}

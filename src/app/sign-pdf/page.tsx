import type { Metadata } from "next";
import SignPdfClient from "./SignPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata: Metadata = getToolMetadata("/sign-pdf");

export default function SignPdfPage() {
  return <SignPdfClient />;
}

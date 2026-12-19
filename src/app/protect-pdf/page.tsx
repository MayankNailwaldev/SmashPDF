import ProtectPdfClient from "./ProtectPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata = getToolMetadata("/protect-pdf");

export default function ProtectPdfPage() {
  return <ProtectPdfClient />;
}

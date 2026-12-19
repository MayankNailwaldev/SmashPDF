import UnlockPdfClient from "./UnlockPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata = getToolMetadata("/unlock-pdf");

export default function UnlockPdfPage() {
  return <UnlockPdfClient />;
}

import RotatePdfClient from "./RotatePdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata = getToolMetadata("/rotate-pdf");

export default function RotatePdfPage() {
  return <RotatePdfClient />;
}

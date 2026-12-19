import WatermarkPdfClient from "./WatermarkPdfClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata = getToolMetadata("/watermark-pdf");

export default function WatermarkPdfPage() {
  return <WatermarkPdfClient />;
}

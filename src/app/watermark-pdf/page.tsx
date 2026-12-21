import WatermarkPdfClient from "./WatermarkPdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata = getToolMetadata("/watermark-pdf");

export default function WatermarkPdfPage() {
  return (<><WatermarkPdfClient /><ToolSeoContent slug="/watermark-pdf" /></>);
}

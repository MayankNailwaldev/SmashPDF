import ProtectPdfClient from "./ProtectPdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata = getToolMetadata("/protect-pdf");

export default function ProtectPdfPage() {
  return (<><ProtectPdfClient /><ToolSeoContent slug="/protect-pdf" /></>);
}

import UnlockPdfClient from "./UnlockPdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata = getToolMetadata("/unlock-pdf");

export default function UnlockPdfPage() {
  return (<><UnlockPdfClient /><ToolSeoContent slug="/unlock-pdf" /></>);
}

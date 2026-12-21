import RotatePdfClient from "./RotatePdfClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata = getToolMetadata("/rotate-pdf");

export default function RotatePdfPage() {
  return (<><RotatePdfClient /><ToolSeoContent slug="/rotate-pdf" /></>);
}

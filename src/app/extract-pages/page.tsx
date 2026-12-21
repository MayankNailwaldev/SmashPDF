import ExtractPagesClient from "./ExtractPagesClient";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata = getToolMetadata("/extract-pages");

export default function ExtractPagesPage() {
  return (<><ExtractPagesClient /><ToolSeoContent slug="/extract-pages" /></>);
}

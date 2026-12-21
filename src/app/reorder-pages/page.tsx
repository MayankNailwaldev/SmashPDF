import PdfPageEditor from "@/components/tools/PdfPageEditor";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata = getToolMetadata("/reorder-pages");

export default function ReorderPagesPage() {
  return (<> <PdfPageEditor operation="reorder-pages" /> <ToolSeoContent slug="/reorder-pages" /> </>);
}

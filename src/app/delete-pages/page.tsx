import PdfPageEditor from "@/components/tools/PdfPageEditor";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata = getToolMetadata("/delete-pages");

export default function DeletePagesPage() {
  return (<> <PdfPageEditor operation="delete-pages" /> <ToolSeoContent slug="/delete-pages" /> </>);
}

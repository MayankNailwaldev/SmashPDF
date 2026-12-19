import PdfPageEditor from "@/components/tools/PdfPageEditor";
import { getToolMetadata } from "@/lib/seo";

export const metadata = getToolMetadata("/reorder-pages");

export default function ReorderPagesPage() {
  return <PdfPageEditor operation="reorder-pages" />;
}

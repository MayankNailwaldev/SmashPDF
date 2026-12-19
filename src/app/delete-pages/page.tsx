import PdfPageEditor from "@/components/tools/PdfPageEditor";
import { getToolMetadata } from "@/lib/seo";

export const metadata = getToolMetadata("/delete-pages");

export default function DeletePagesPage() {
  return <PdfPageEditor operation="delete-pages" />;
}

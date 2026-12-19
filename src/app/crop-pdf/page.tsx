import PdfPageEditor from "@/components/tools/PdfPageEditor";
import { getToolMetadata } from "@/lib/seo";

export const metadata = getToolMetadata("/crop-pdf");

export default function CropPdfPage() {
  return <PdfPageEditor operation="crop-pages" />;
}

import PdfPageEditor from "@/components/tools/PdfPageEditor";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata = getToolMetadata("/crop-pdf");

export default function CropPdfPage() {
  return (<> <PdfPageEditor operation="crop-pages" /> <ToolSeoContent slug="/crop-pdf" /> </>);
}

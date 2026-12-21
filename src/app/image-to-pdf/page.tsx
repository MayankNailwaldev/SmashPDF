import ImageUpload from "@/components/upload/ImageUpload";
import { getToolMetadata } from "@/lib/seo";
import ToolSeoContent from "@/components/seo/ToolSeoContent";

export const metadata = getToolMetadata("/image-to-pdf");

export default function ImageToPdfPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h1 className="text-center text-5xl font-extrabold text-slate-900">
          Image to PDF
        </h1>

        <p className="mt-4 text-center text-lg text-slate-600">
          Convert JPG, PNG and WEBP images into a PDF in your browser.
        </p>

        <ImageUpload />
      </div>
      <ToolSeoContent slug="/image-to-pdf" />
    </main>
  );
}
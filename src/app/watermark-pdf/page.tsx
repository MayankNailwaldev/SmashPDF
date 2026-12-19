import type { Metadata } from "next";
import WatermarkPdfClient from "./WatermarkPdfClient";

export const metadata: Metadata = {
  title: "Page Numbers & Watermark",
  description: "Add page numbers and a watermark to your PDF with live preview and instant download.",
  openGraph: {
    title: "Page Numbers & Watermark",
    description: "Add page numbers and a watermark to your PDF with live preview and instant download.",
  },
};

export default function WatermarkPdfPage() {
  return <WatermarkPdfClient />;
}

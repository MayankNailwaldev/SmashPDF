import type { Metadata } from "next";
import RotatePdfClient from "./RotatePdfClient";

export const metadata: Metadata = {
  title: "Rotate PDF",
  description: "Rotate selected PDF pages by 90, 180 or 270 degrees and download the result instantly.",
  openGraph: {
    title: "Rotate PDF",
    description: "Rotate selected PDF pages by 90, 180 or 270 degrees and download the result instantly.",
  },
};

export default function RotatePdfPage() {
  return <RotatePdfClient />;
}

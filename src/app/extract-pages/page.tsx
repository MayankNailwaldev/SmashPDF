import ExtractPagesClient from "./ExtractPagesClient";
import { getToolMetadata } from "@/lib/seo";

export const metadata = getToolMetadata("/extract-pages");

export default function ExtractPagesPage() {
  return <ExtractPagesClient />;
}

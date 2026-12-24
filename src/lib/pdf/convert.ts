import { jsPDF } from "jspdf";
import JSZip from "jszip";
import * as XLSX from "@e965/xlsx";

const PDFJS_WORKER = `/pdf.worker.min.mjs`;

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const loadPdfJs = async () => {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf");
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  return pdfjs;
};

const serializeDocxNode = (node: Node): string => {
  let output = "";

  node.childNodes.forEach((child) => {
    if (child.nodeName === "w:t" || child.nodeName === "t") {
      output += child.textContent ?? "";
    } else if (child.nodeName === "w:br" || child.nodeName === "br") {
      output += "\n";
    } else {
      output += serializeDocxNode(child);
    }
  });

  return output;
};

const chunkText = (text: string, maxChars: number) => {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(text.length, start + maxChars);
    if (end < text.length) {
      const lastSpace = text.lastIndexOf(" ", end);
      if (lastSpace > start) {
        end = lastSpace;
      }
    }
    chunks.push(text.slice(start, end).trim());
    start = end;
  }
  return chunks.filter(Boolean);
};

export type ExtractResult = {
  text: string;
  provider?: string;
  providerNote?: string;
  pageTexts?: string[];
  scanned?: boolean;
};

export class PdfExtractionError extends Error {}

export async function extractPdfText(
  file: File,
  options: { allowOcr?: boolean } = {},
): Promise<ExtractResult> {
  // First attempt: server-side extraction API (searchable PDFs + OCR fallback on server)
  try {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/extract', { method: 'POST', body: fd });
    if (res.ok) {
      const body = await res.json() as {
        text?: unknown;
        provider?: unknown;
        providerNote?: unknown;
        pageTexts?: unknown;
        serverCouldNotExtract?: unknown;
      };
      const text = String(body.text ?? '').trim();
      const provider = typeof body.provider === "string" ? body.provider : undefined;
      const providerNote = typeof body.providerNote === "string" ? body.providerNote : undefined;
      const pageTexts = Array.isArray(body.pageTexts) ? body.pageTexts.map(String) : [];
      // If server returned text, return it. If server explicitly could not extract, fall back to client OCR below.
      if (text) {
        return { text, provider, providerNote, pageTexts, scanned: false };
      }
      if (options.allowOcr === false) {
        return { text: "", provider, providerNote, pageTexts, scanned: true };
      }
      console.warn('Server returned no text, will attempt client-side OCR fallback', { provider, providerNote, serverCouldNotExtract: body.serverCouldNotExtract });
    } else {
      const body = await res.json().catch(() => null) as { error?: unknown } | null;
      if (res.status === 422 || res.status === 429 || res.status === 413) {
        throw new PdfExtractionError(
          typeof body?.error === "string" ? body.error : "Unable to process this PDF. Please try another file.",
        );
      }
      console.warn('Server extraction failed, status', res.status, body);
    }
  } catch (err) {
    if (err instanceof PdfExtractionError) throw err;
    console.warn('Server extraction request failed', err);
  }

  // Client-side OCR fallback using pdf.js + tesseract.js in the browser (no native binaries required)
  try {
    const pdfjs = await loadPdfJs();
    const array = await file.arrayBuffer();
    const loading = pdfjs.getDocument({ data: new Uint8Array(array) });
    const pdf = await loading.promise;
    const pageCount = Math.min(pdf.numPages || 0, 10); // limit pages to first 10 for performance
    const tesseract = await import('tesseract.js');
    const worker = await tesseract.createWorker({ logger: () => {} });
    try {
      await worker.load();
      await worker.loadLanguage('eng');
      await worker.initialize('eng');
      const texts: string[] = [];
      for (let i = 1; i <= pageCount; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Unable to create a canvas to recognize PDF text.');
        await page.render({ canvasContext: context, viewport }).promise;
        const result = await worker.recognize(canvas);
        texts.push(`--- Page ${i} ---\n${result.data.text}`);
        canvas.width = 0;
        canvas.height = 0;
      }
      return { text: texts.join('\n\n'), provider: 'tesseract.js', scanned: true };
    } finally {
      await worker.terminate();
      await loading.destroy();
    }
  } catch (clientErr) {
    console.error('Client-side OCR fallback failed', clientErr);
    return { text: '', provider: undefined };
  }
}

export async function createWordDocx(text: string | string[]): Promise<Uint8Array> {
  const sourceText = Array.isArray(text) ? text.join("\n\n") : text;
  const paragraphs = sourceText
    .split(/\r?\n\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => {
      const content = escapeXml(paragraph).replace(/\r?\n/g, "<w:br/>");
      const words = paragraph.split(/\s+/).length;
      const isHeading = paragraph.length <= 90 && words <= 12 &&
        !/[.!?]$/.test(paragraph) &&
        (paragraph === paragraph.toUpperCase() || /^[A-Z][A-Za-z0-9\s,&'’()/-]+$/.test(paragraph));
      const paragraphProperties = isHeading
        ? "<w:pPr><w:pStyle w:val=\"Heading1\"/></w:pPr>"
        : "";
      return `<w:p>${paragraphProperties}<w:r><w:t xml:space=\"preserve\">${content}</w:t></w:r></w:p>`;
    })
    .join("");

  const documentXml = `<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>
<w:document xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\">
  <w:body>
    ${paragraphs || `<w:p><w:r><w:t/></w:r></w:p>`}
    <w:sectPr>
      <w:pgSz w:w=\"11906\" w:h=\"16838\"/>
      <w:pgMar w:top=\"1440\" w:right=\"1440\" w:bottom=\"1440\" w:left=\"1440\"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version=\"1.0\" encoding=\"UTF-8\"?>
<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">
  <Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>
  <Default Extension=\"xml\" ContentType=\"application/xml\"/>
  <Override PartName=\"/word/document.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml\"/>
  <Override PartName=\"/word/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml\"/>
</Types>`,
  );
  zip.folder("_rels")?.file(
    ".rels",
    `<?xml version=\"1.0\" encoding=\"UTF-8\"?>
<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">
  <Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"word/document.xml\"/>
</Relationships>`,
  );
  const wordFolder = zip.folder("word");
  wordFolder?.file("document.xml", documentXml);
  wordFolder?.file(
    "styles.xml",
    `<?xml version=\"1.0\" encoding=\"UTF-8\"?>
<w:styles xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\">
  <w:style w:type=\"paragraph\" w:styleId=\"Normal\"><w:name w:val=\"Normal\"/></w:style>
  <w:style w:type=\"paragraph\" w:styleId=\"Heading1\"><w:name w:val=\"heading 1\"/><w:basedOn w:val=\"Normal\"/><w:qFormat/><w:rPr><w:b/><w:sz w:val=\"30\"/></w:rPr></w:style>
</w:styles>`,
  );
  wordFolder?.folder("_rels")?.file(
    "document.xml.rels",
    `<?xml version=\"1.0\" encoding=\"UTF-8\"?>
<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">
  <Relationship Id=\"rId2\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles\" Target=\"styles.xml\"/>
</Relationships>`,
  );

  return zip.generateAsync({ type: "uint8array" });
}

export async function createExcelFromText(text: string): Promise<Uint8Array> {
  const workbook = XLSX.utils.book_new();
  const rows = text.split(/\r?\n/).map((line) => [line]);
  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(workbook, worksheet, "PDF Text");
  return XLSX.write(workbook, { bookType: "xlsx", type: "array" });
}

export async function parseDocxText(file: File): Promise<string> {
  const array = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(array);
  const documentFile = zip.file("word/document.xml");
  if (!documentFile) {
    throw new Error("Invalid Word document.");
  }

  const xmlString = await documentFile.async("string");
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, "application/xml");

  const paragraphs = Array.from(doc.getElementsByTagName("w:p")).map((paragraph) => {
    return serializeDocxNode(paragraph).trim();
  });

  return paragraphs.filter(Boolean).join("\n\n");
}

export type SummaryLength = "short" | "medium" | "long";

export function summarizeText(text: string, length: SummaryLength = "medium"): string {
  const sentenceLimit: Record<SummaryLength, number> = { short: 3, medium: 5, long: 8 };
  const sentences = text.match(/[^.!?]+[.!?]+[\])'"”’]*|.+$/g) ?? [];
  if (sentences.length <= sentenceLimit[length]) {
    return text.trim();
  }

  const stopwords = new Set([
    "the",
    "and",
    "a",
    "an",
    "of",
    "to",
    "in",
    "for",
    "on",
    "with",
    "that",
    "is",
    "are",
    "as",
    "it",
    "this",
    "was",
    "were",
    "be",
    "by",
    "or",
    "from",
    "at",
    "which",
    "but",
    "not",
    "have",
    "has",
    "had",
    "will",
    "would",
    "can",
    "could",
    "should",
    "may",
    "might",
  ]);

  const wordFrequency = new Map<string, number>();
  const words = text.toLowerCase().match(/\b[a-z]{2,}\b/g) ?? [];
  words.forEach((word) => {
    if (!stopwords.has(word)) {
      wordFrequency.set(word, (wordFrequency.get(word) ?? 0) + 1);
    }
  });

  const sentenceScores = sentences.map((sentence) => {
    const sentenceWords = sentence.toLowerCase().match(/\b[a-z]{2,}\b/g) ?? [];
    return sentenceWords.reduce((score, word) => score + (wordFrequency.get(word) ?? 0), 0);
  });

  const ranked = sentences
    .map((sentence, index) => ({ sentence: sentence.trim(), score: sentenceScores[index], index }))
    .filter((item) => item.sentence.length > 20)
    .sort((a, b) => b.score - a.score)
    .slice(0, sentenceLimit[length])
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence);

  return ranked.length > 0 ? ranked.join(" ") : text.trim();
}

export async function translateText(
  text: string,
  targetLanguage: string,
  onProgress?: (progress: number) => void,
): Promise<string> {
  const chunks = chunkText(text, 4000);
  const translations: string[] = [];

  for (const [index, chunk] of chunks.entries()) {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
        targetLanguage,
      )}&dt=t&q=${encodeURIComponent(chunk)}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Translation API failed");
      }

      const data = await response.json();
      const translationArray = Array.isArray(data) && Array.isArray(data[0]) ? (data[0] as unknown[]) : [];
      const translated = translationArray
        .flatMap((item) => (Array.isArray(item) && typeof item[0] === "string" ? item[0] : ""))
        .join("");
      translations.push(translated);
    } catch {
      const fallbackUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        chunk,
      )}&langpair=auto|${encodeURIComponent(targetLanguage)}`;
      const fallbackResponse = await fetch(fallbackUrl);
      if (!fallbackResponse.ok) {
        throw new Error("Translation API fallback failed");
      }
      const fallbackData = await fallbackResponse.json();
      translations.push(fallbackData.responseData.translatedText);
    }
    onProgress?.(Math.round(((index + 1) / chunks.length) * 100));
  }

  return translations.join("\n\n");
}

export function textToMarkdown(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        return "";
      }
      if (/^[-*•]\s+/.test(trimmed)) {
        return trimmed;
      }
      if (trimmed.toUpperCase() === trimmed && trimmed.length > 3 && trimmed.length < 80) {
        return `## ${trimmed}`;
      }
      return trimmed;
    })
    .join("\n");
}

export async function createPdfFromText(
  text: string,
  onProgress?: (progress: number) => void,
): Promise<ArrayBuffer> {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  let y = margin;
  const lineHeight = 14;

  for (const [index, line] of lines.entries()) {
    if (y > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(line, margin, y);
    y += lineHeight;
    if (index % 25 === 0 || index === lines.length - 1) {
      onProgress?.(lines.length ? Math.round(((index + 1) / lines.length) * 100) : 100);
    }
  }

  return doc.output("arraybuffer");
}

export async function convertExcelToPdf(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<ArrayBuffer> {
  const array = await file.arrayBuffer();
  const workbook = XLSX.read(array, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1, blankrows: false });
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  const colCount = Math.max(1, ...rows.map((row) => row.length));
  const colWidth = Math.max(60, Math.min(150, maxWidth / colCount));
  let y = margin;
  const lineHeight = 12;

  doc.setFontSize(10);
  for (const [index, row] of rows.entries()) {
    let x = margin;
    const rowHeight = Math.max(
      ...row.map((cell) => doc.splitTextToSize(String(cell ?? ""), colWidth).length * lineHeight),
      lineHeight,
    );

    if (y + rowHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }

    row.forEach((cell) => {
      const text = String(cell ?? "");
      const wrapped = doc.splitTextToSize(text, colWidth);
      doc.text(wrapped, x, y);
      x += colWidth;
    });
    y += rowHeight + 8;
    if (index % 25 === 0 || index === rows.length - 1) {
      onProgress?.(rows.length ? Math.round(((index + 1) / rows.length) * 100) : 100);
    }
  }

  return doc.output("arraybuffer");
}

export async function validatePdfFile(file: File, maxSizeMB = 50): Promise<string | null> {
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `This PDF is too large. The maximum file size is ${maxSizeMB} MB.`;
  }
  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    return "Please choose a PDF file.";
  }

  const signature = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (signature.length !== 5 || String.fromCharCode(...signature) !== "%PDF-") {
    return "This file is not a valid PDF. Please choose another file.";
  }

  return null;
}

export function getPdfBaseName(file: File): string {
  return file.name.replace(/\.pdf$/i, "").replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_") || "document";
}

export async function validateDocxFile(file: File, maxSizeMB = 50): Promise<string | null> {
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > maxSizeMB * 1024 * 1024) return `This file is too large. The maximum size is ${maxSizeMB} MB.`;
  if (!file.name.toLowerCase().endsWith(".docx")) return "Please choose a DOCX Word document.";
  const signature = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (signature.length !== 4 || signature[0] !== 0x50 || signature[1] !== 0x4b) {
    return "This file does not appear to be a valid DOCX document.";
  }
  return null;
}

export async function validateExcelFile(file: File, maxSizeMB = 50): Promise<string | null> {
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > maxSizeMB * 1024 * 1024) return `This file is too large. The maximum size is ${maxSizeMB} MB.`;

  const extension = file.name.toLowerCase().split(".").pop();
  const signature = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const isXlsx = extension === "xlsx" && signature.length === 4 && signature[0] === 0x50 && signature[1] === 0x4b;
  const isXls = extension === "xls" && signature.length === 4 &&
    signature[0] === 0xd0 && signature[1] === 0xcf && signature[2] === 0x11 && signature[3] === 0xe0;
  if (!isXlsx && !isXls) return "Please choose a valid XLS or XLSX workbook.";
  return null;
}

import type { Metadata } from "next";
import { tools } from "@/data/tools";

type ToolSeoDetails = {
  intro: string;
  workflow: string;
  steps: [string, string, string];
  tips: string;
  limits: string;
  output: string;
  privacy: string;
  related: string[];
};

const descriptions: Record<string, string> = {
  "/image-to-pdf": "Convert JPG, PNG, and WebP images to PDF online in your browser. Free, private, and ready to download.",
  "/merge-pdf": "Merge PDF files online for free. Combine documents in your browser without uploading them to a server.",
  "/split-pdf": "Split a PDF into individual pages online. Process your file in a browser worker and download each page.",
  "/compress-pdf": "Compress PDF pages with Low, Medium, or High image presets. Compare sizes before downloading.",
  "/pdf-to-image": "Convert PDF pages to JPEG images in your browser. Preview and download each page separately.",
  "/sign-pdf": "Add a signature image to a PDF page. Server processing is disclosed and temporary files are removed.",
  "/rotate-pdf": "Rotate selected PDF pages by 90, 180, or 270 degrees. Files stay in your browser.",
  "/extract-pages": "Select and extract PDF pages into a new document. Process files locally in your browser.",
  "/watermark-pdf": "Add page numbers or a watermark to a PDF and download the result from your browser.",
  "/protect-pdf": "Protect a PDF with a password using server-side encryption. Temporary files are cleaned up after processing.",
  "/unlock-pdf": "Unlock a PDF when you know its password. Server uploads are temporary and securely cleaned up.",
  "/pdf-to-word": "Convert searchable PDF text to Word online. Scanned documents need OCR; complex layouts may change.",
  "/pdf-to-excel": "Extract PDF text into a simple Excel spreadsheet. Scanned pages use browser OCR when needed.",
  "/excel-to-pdf": "Convert an XLS or XLSX worksheet to PDF in your browser. No account or upload required.",
  "/word-to-pdf": "Convert DOCX text to PDF online in your browser. Complex formatting, tables, and images may not carry over.",
  "/translate-pdf": "Translate PDF text with Google Translate and MyMemory fallback after clear data-sharing consent.",
  "/summarize-pdf": "Create a short, medium, or long extractive summary from PDF text. The summary is generated in your browser.",
  "/ocr-pdf": "Turn scanned PDF pages into a searchable PDF with browser-based Tesseract OCR and language selection.",
  "/delete-pages": "Delete selected pages from a PDF in your browser and download the remaining pages.",
  "/reorder-pages": "Reorder PDF pages with draggable thumbnails and keyboard controls. Files stay on your device.",
  "/crop-pdf": "Crop the visible page area in a PDF using adjustable margins. Process the file locally in your browser.",
  "/redact-pdf": "Permanently redact PDF content by flattening pages and covering selected areas in your browser.",
  "/pdf-to-powerpoint": "Convert PDF pages into PowerPoint slide images. Preserve page appearance in a browser workflow.",
  "/html-to-pdf": "Convert pasted HTML to PDF in your browser. Scripts and remote resources are blocked in the preview.",
};

const details: Record<string, ToolSeoDetails> = {
  "/image-to-pdf": {
    intro: "Image to PDF combines photographs, screenshots, and scanned pictures into one portable document. Every selected image becomes a separate page, fitted proportionally on an A4 sheet.",
    workflow: "This browser-based converter reads supported image files locally and builds the PDF on your device. It accepts JPEG, PNG, and WebP images, then provides a single downloadable document.",
    steps: ["Add one or more JPEG, PNG, or WebP images using the drop area or file picker.", "Review the image list, remove mistakes, and confirm the order before conversion.", "Create the PDF, inspect the result, and download it with a clear filename."],
    tips: "Put images in the order you want them to appear before converting. Use PNG for diagrams and screenshots with crisp text; JPEG is usually smaller for photographs. Very large photos are scaled down for reliable browser processing, so keep the original image if you need full-resolution editing later.",
    limits: "Each image can be up to 25 MB and the combined image size is limited to 100 MB. The output uses A4 pages and does not preserve transparency or editable layers; image content is placed as a page image.",
    output: "The result is one PDF page per source image, centered and scaled to fit. The image pixels remain visible, but they are not converted into searchable text.",
    privacy: "Images are converted in the browser and are not uploaded to SmashPDF. Browser memory and available device resources limit how many large images can be handled at once.",
    related: ["/pdf-to-image", "/merge-pdf", "/compress-pdf"],
  },
  "/merge-pdf": {
    intro: "Merge PDF joins several documents into one file while retaining each page's original size and content. Use it for reports, applications, invoices, or a packet assembled from separately prepared sections.",
    workflow: "PDF files are read and combined in a dedicated browser worker. The original source documents are not sent to SmashPDF, and the final PDF is created on your device.",
    steps: ["Choose at least two valid PDF files and check their names in the selected-file list.", "Arrange the documents in the order you want them to appear before starting.", "Merge the files, review the completed status, and download the combined PDF."],
    tips: "Rename source files with a numeric prefix when preparing a long packet. Open the downloaded document and check the first and last pages of each source, especially when page sizes differ or a source contains unusual fonts.",
    limits: "Each file is limited to 50 MB and the combined source size is capped at 100 MB. Password-protected, damaged, or structurally invalid PDFs may fail; unlock a protected file first if you have its password.",
    output: "Pages are copied into a single PDF in source-file order. Existing page text and vector elements remain available when the original documents contain them.",
    privacy: "All merging happens in a browser worker. SmashPDF does not receive the selected files; closing the page removes the temporary in-memory processing state.",
    related: ["/split-pdf", "/reorder-pages", "/extract-pages"],
  },
  "/split-pdf": {
    intro: "Split PDF creates one separate document for every page in a source PDF. It is useful when recipients need individual forms, when you want to separate a long scan, or when a single page must be shared.",
    workflow: "The browser worker reads the PDF and constructs one-page output documents. The files are prepared locally, with no server upload during the split operation.",
    steps: ["Select a valid PDF up to the displayed size limit.", "Start the split and follow progress as each page is copied into its own PDF.", "Download the page files individually using their numbered filenames."],
    tips: "For a small number of pages, use Extract Pages instead so you can select only the pages you need. If the file contains many pages, keep enough free memory and download the results before resetting the tool.",
    limits: "The source file may be up to 50 MB. Output memory requirements increase with page count, so very large documents can exceed what a mobile browser can handle. Encrypted or corrupt PDFs are not supported.",
    output: "Each output contains exactly one original page and uses a filename ending in its page number. Page content is copied without rasterizing it.",
    privacy: "Splitting runs in a browser worker; files never leave your device for this operation. The tool does not store a server copy of the input or output.",
    related: ["/extract-pages", "/merge-pdf", "/reorder-pages"],
  },
  "/compress-pdf": {
    intro: "Compress PDF reduces image-heavy files by rendering each page and encoding it as an optimized JPEG image. The three presets trade image detail for smaller file sizes, and the results panel compares the original and new sizes.",
    workflow: "PDF.js renders pages using its browser worker. SmashPDF then encodes the page images locally and builds a new PDF, so source files are not uploaded.",
    steps: ["Choose a valid PDF up to 50 MB.", "Select Low for strongest compression, Medium for a balance, or High for clearer page images.", "Compare the measured sizes; download the result only if it meets your needs."],
    tips: "Try Low for scanned documents and image-heavy files. High keeps more visual detail but may produce a larger output. Always inspect small text and fine lines before replacing the original, and keep a copy of the source.",
    limits: "Compression rasterizes every page: searchable text, links, forms, and vector graphics become page images. The file may become larger if the source was already optimized. Processing speed depends on page count and device memory.",
    output: "The output is a visually rendered PDF made from JPEG page images. Text is no longer selectable or searchable, so use OCR afterward if searchable text is important.",
    privacy: "Compression runs in your browser and does not upload the PDF. The comparison uses the actual byte sizes of the selected source and generated output.",
    related: ["/ocr-pdf", "/pdf-to-image", "/split-pdf"],
  },
  "/pdf-to-image": {
    intro: "PDF to Image renders every PDF page as a JPEG for presentations, previews, and systems that accept images but not PDF documents. Each page can be downloaded separately.",
    workflow: "PDF.js uses its browser worker to interpret the document, while the page images are rendered on your device. No document upload is required.",
    steps: ["Select a valid PDF and wait while page thumbnails are rendered.", "Review the page previews and make sure the displayed pages are the ones you need.", "Download individual JPEGs with their numbered page names."],
    tips: "JPEG works well for photographs and general page previews. Image output is not searchable; use OCR PDF if you need to preserve recognized text in a document. Keep the source PDF for later edits.",
    limits: "The input is limited to 50 MB and each page render is capped to control browser memory. A long document can still generate many images and consume considerable local storage.",
    output: "Each PDF page becomes a separate JPEG image. Page proportions are preserved, but interactive elements, selectable text, forms, and vector editability are not carried into the image.",
    privacy: "Rendering is performed in the browser. The generated images are held temporarily in the page until you download or reset them.",
    related: ["/image-to-pdf", "/ocr-pdf", "/compress-pdf"],
  },
  "/sign-pdf": {
    intro: "Sign PDF places a supplied signature image on a chosen page. It is a visual signature workflow for adding an image to a document, not a certificate-based digital signature.",
    workflow: "The PDF and signature image are uploaded to SmashPDF for processing. Temporary files are removed after the request, and the service applies the server's configured rate and file-size limits.",
    steps: ["Select a valid PDF and a PNG or JPEG signature image.", "Enter the one-based page number where the image should be added.", "Submit the request, then download and inspect the signed document."],
    tips: "Use a transparent PNG for a clean signature appearance. Check the page number carefully and inspect the resulting placement before sharing the document. For legally significant signing, use a workflow that provides the required identity verification and audit trail.",
    limits: "The PDF is limited to 50 MB. The tool adds a visual image and does not create a cryptographic certificate, timestamp, or signer audit record.",
    output: "The output is a PDF containing the signature image on the selected page. The image can appear visually signed, but it does not by itself prove the signer's identity.",
    privacy: "The file leaves the device and is processed on SmashPDF's server. Temporary workspaces are removed after processing, with a stale-file janitor for interrupted requests.",
    related: ["/protect-pdf", "/unlock-pdf", "/redact-pdf"],
  },
  "/rotate-pdf": {
    intro: "Rotate PDF changes the orientation of selected pages without changing the rest of the document. It is useful for correcting sideways scans or mixed portrait and landscape pages.",
    workflow: "Page previews are rendered locally, and a browser worker applies the selected rotation to the PDF structure. Your file is not uploaded.",
    steps: ["Choose a PDF and wait for page thumbnails to appear.", "Select the pages to rotate and choose 90, 180, or 270 degrees.", "Apply the change and download the updated PDF."],
    tips: "Use thumbnails to check mixed-orientation documents before selecting pages. Rotate a single test page first if the scan direction is unclear. The rotation changes page display orientation rather than turning the page into an image.",
    limits: "The file is limited to 50 MB. Corrupt or encrypted files may not render; unlock a protected document with its known password before editing.",
    output: "Selected pages receive a PDF rotation setting. Text and vector content remain in the document and should stay searchable and selectable.",
    privacy: "The original file remains in the browser. Page rendering and rotation use local browser processing and a dedicated worker.",
    related: ["/extract-pages", "/reorder-pages", "/crop-pdf"],
  },
  "/extract-pages": {
    intro: "Extract Pages saves a chosen set of pages as a new PDF while leaving the source document unchanged. Select pages from thumbnails or enter a comma-separated list and ranges.",
    workflow: "PDF previews are rendered in your browser and the extraction is run in a worker. No server upload is used for this tool.",
    steps: ["Upload a valid PDF and wait for its page thumbnails.", "Select pages visually or enter ranges such as 1-3, 5, and 7-9.", "Apply the selection, extract the pages, and download the new PDF."],
    tips: "The output preserves the original page order even if ranges are entered in another order. Double-check the page count when working with scanned or numbered documents, since printed page labels may not match the PDF's page index.",
    limits: "Files up to 50 MB are accepted. Password-protected and damaged documents may fail. Extraction copies selected pages and does not split a page into separate regions.",
    output: "The selected pages are copied into a new PDF, preserving selectable text and vector graphics when present in the source.",
    privacy: "The source and output are processed locally in your browser. Resetting the page clears the current selection and generated result.",
    related: ["/delete-pages", "/split-pdf", "/merge-pdf"],
  },
  "/watermark-pdf": {
    intro: "Page Numbers and Watermark adds a visible label or page numbering to a PDF. Use it to identify drafts, mark a document's status, or make long reports easier to navigate.",
    workflow: "The PDF is loaded and edited in your browser. The tool creates a new file locally rather than sending the source to a server.",
    steps: ["Choose a PDF and configure the watermark text or numbering options.", "Preview the settings and verify that the label is readable and does not cover important content.", "Generate and download the marked PDF."],
    tips: "Use short text and a modest opacity so the mark remains visible without obscuring the page. Consider adding page numbers only after you have finalized page order, especially if you plan to merge or reorder documents.",
    limits: "The input is limited by the upload control and local browser memory. Watermarks are visual additions; they do not prevent copying, editing, or removal by another PDF editor.",
    output: "The output PDF retains its pages and includes the configured visible marks. Watermarking is not a security or rights-management mechanism.",
    privacy: "Processing runs in the browser, and the PDF remains on your device. The result is temporary until you download it.",
    related: ["/reorder-pages", "/protect-pdf", "/sign-pdf"],
  },
  "/protect-pdf": {
    intro: "Protect PDF adds password encryption to a document using the server's configured qpdf dependency. Use a strong password and keep it somewhere safe; SmashPDF cannot recover a forgotten password.",
    workflow: "The PDF is uploaded to SmashPDF for encryption. Temporary processing files are removed after the request, while a scheduled janitor removes stale workspaces left behind by interrupted requests.",
    steps: ["Choose a valid PDF up to 50 MB.", "Enter and confirm a strong password that you can securely share with intended recipients.", "Protect the file, then download and test the encrypted PDF."],
    tips: "Use a unique password and send it through a different communication channel from the document. Verify the encrypted output by reopening it and entering the password before distributing the file.",
    limits: "Protection requires qpdf to be available on the server. If the dependency is missing, the tool reports that it is unavailable rather than returning an unprotected file.",
    output: "The generated PDF is encrypted. Recipients need the password to open it; encryption does not replace access controls on copies already shared.",
    privacy: "The PDF is uploaded to SmashPDF and processed on the server. Temporary files are removed immediately after successful work; stale workspaces are targeted for cleanup within 15 minutes.",
    related: ["/unlock-pdf", "/sign-pdf", "/redact-pdf"],
  },
  "/unlock-pdf": {
    intro: "Unlock PDF removes password protection from a PDF when you already know the password. It does not bypass unknown passwords or provide a way to access someone else's protected document.",
    workflow: "The file and supplied password are sent to SmashPDF's server for qpdf processing. Temporary files are removed after processing and stale workspaces are cleaned by a scheduled janitor.",
    steps: ["Choose the protected PDF and enter its known password.", "Submit the request and wait for the server to validate and unlock it.", "Download the unlocked copy and store it using your normal access controls."],
    tips: "Check that the password is typed exactly, including capitalization and spaces. Keep the original encrypted file if you need to preserve its access restrictions, and do not upload documents you are not authorized to unlock.",
    limits: "The file is limited to 50 MB and the server must have qpdf installed. A wrong password, unsupported encryption, or missing server dependency produces a clear error.",
    output: "The output is a PDF without the original open-password restriction. The content is not changed to remove rights you do not own.",
    privacy: "This tool uploads the PDF and password to SmashPDF for processing. Files are removed after processing and stale temporary workspaces are targeted for removal within 15 minutes.",
    related: ["/protect-pdf", "/sign-pdf", "/merge-pdf"],
  },
  "/pdf-to-word": {
    intro: "PDF to Word extracts selectable text and builds a DOCX with paragraphs and likely headings. The result is designed for editing text, not recreating every visual detail of the PDF.",
    workflow: "The PDF is uploaded to SmashPDF for text extraction and temporary files are removed after processing. If no selectable text is found, the tool identifies a likely scanned document and points you to browser OCR.",
    steps: ["Select a PDF up to 50 MB and start text extraction.", "If the document is scanned, run OCR PDF and then upload its searchable output.", "Download the DOCX and review paragraph breaks and headings in a word processor."],
    tips: "Simple, single-column documents tend to convert more cleanly. Proofread names, numbers, and line breaks before editing or sharing; conversion may not preserve the page's original reading order in complex layouts.",
    limits: "Tables, columns, images, footnotes, and complex layouts may not carry over. Scanned pages require OCR first. Password-protected or corrupt PDFs cannot be extracted.",
    output: "The DOCX contains extracted text with paragraph breaks and a basic heading style where headings can be inferred. It is not a page-perfect replica.",
    privacy: "The PDF is sent to SmashPDF for extraction and removed after processing. No translation or generative AI provider receives the text.",
    related: ["/ocr-pdf", "/pdf-to-excel", "/word-to-pdf"],
  },
  "/pdf-to-excel": {
    intro: "PDF to Excel exports extracted PDF text into a simple spreadsheet. It can help make text easier to sort or review, but it does not reconstruct complex table geometry or formulas.",
    workflow: "Selectable text is extracted on SmashPDF's server and the temporary upload is deleted after processing. If a scanned PDF needs OCR, recognition runs locally in the browser.",
    steps: ["Choose a searchable PDF up to 50 MB.", "Start extraction; scanned files may take longer while browser OCR runs.", "Download the XLSX and review line breaks, columns, and numeric values."],
    tips: "For best results, start with a clean text PDF where rows are consistently aligned. Confirm decimal separators, dates, and identifiers manually before using exported values in financial or operational decisions.",
    limits: "The result is a basic text list and does not preserve complex tables, formulas, or merged cells. OCR results can contain recognition errors, particularly with small print or low-quality scans.",
    output: "Extracted lines are placed into a simple XLSX worksheet. Treat the workbook as a starting point for cleanup rather than a verified structured dataset.",
    privacy: "The file is sent to SmashPDF for text extraction and removed after processing. Browser OCR runs locally when needed; no third-party translation service receives the content.",
    related: ["/ocr-pdf", "/pdf-to-word", "/excel-to-pdf"],
  },
  "/excel-to-pdf": {
    intro: "Excel to PDF converts the first worksheet in an XLS or XLSX workbook into a printable PDF. The conversion prioritizes readable cell values over reproducing every spreadsheet feature.",
    workflow: "The workbook is parsed in your browser and a PDF is created locally. No upload is used for this conversion.",
    steps: ["Select a valid XLS or XLSX workbook up to 50 MB.", "Start conversion and allow the first worksheet to be laid out into PDF pages.", "Review the result for clipped columns and download the PDF."],
    tips: "Before conversion, hide unused columns and simplify unusually wide sheets. Check the output at normal zoom and print size; the tool processes only the first worksheet and may not preserve charts or workbook formatting.",
    limits: "Only the first worksheet is converted. Macros, charts, formulas as formulas, and complex print layouts are not reproduced. Very large workbooks can be constrained by browser memory.",
    output: "The output is a PDF of worksheet cell values laid out as text. It is not an interactive spreadsheet and does not contain editable formulas.",
    privacy: "The workbook stays on your device during conversion. It is read and transformed locally in the browser.",
    related: ["/pdf-to-excel", "/word-to-pdf", "/html-to-pdf"],
  },
  "/word-to-pdf": {
    intro: "Word to PDF converts text from a DOCX file into a simple PDF. It is useful when the goal is to share readable content, but it does not reproduce the original Word page design.",
    workflow: "The DOCX is parsed in your browser and PDF pages are generated locally. Your document is not uploaded to SmashPDF.",
    steps: ["Choose a valid DOCX file up to 50 MB.", "Start conversion and wait while the text is laid out across PDF pages.", "Download and review the PDF before sharing it."],
    tips: "The generated PDF is text-focused. For a page-perfect conversion, export to PDF from a full word processor; this tool is best for simple documents where preserving all visual styling is not essential.",
    limits: "Tables, images, columns, headers, footers, and complex styles may not carry over. Only DOCX is supported, not legacy DOC files.",
    output: "The result is a new PDF containing extracted text. It does not contain the source document's embedded images or complete layout.",
    privacy: "DOCX parsing and PDF generation happen in the browser. Files stay on your device.",
    related: ["/pdf-to-word", "/excel-to-pdf", "/html-to-pdf"],
  },
  "/translate-pdf": {
    intro: "Translate PDF extracts document text and translates it to a selected language. It returns translated plain text rather than a layout-preserving translated PDF.",
    workflow: "After explicit consent, the PDF is uploaded to SmashPDF for extraction. Extracted text is sent to Google Translate; MyMemory may receive the text if Google is unavailable.",
    steps: ["Read the data-sharing notice and select the consent checkbox.", "Choose a target language and upload a valid PDF up to 50 MB.", "Translate the text, review the output, and download it as a text file."],
    tips: "Machine translation may miss context, technical terminology, or document-specific meaning. Have a qualified reader review important legal, medical, or financial translations before relying on them.",
    limits: "The result is plain text and does not preserve page layout, tables, images, or formatting. Translation quality and availability depend on Google Translate and MyMemory.",
    output: "The tool creates a text translation. It does not generate a translated PDF or guarantee a certified translation.",
    privacy: "The PDF is uploaded to SmashPDF for extraction and removed after processing. With consent, extracted text is sent to Google Translate and may be sent to MyMemory as fallback.",
    related: ["/pdf-to-word", "/summarize-pdf", "/ocr-pdf"],
  },
  "/summarize-pdf": {
    intro: "PDF Summarizer creates an extractive summary by selecting sentences from the source text. It does not write new claims or use a generative AI service.",
    workflow: "Selectable text is extracted by SmashPDF and the uploaded file is removed after processing. If OCR is needed, Tesseract.js recognizes text in your browser; sentence selection also runs locally.",
    steps: ["Choose a PDF up to 50 MB and select Short, Medium, or Long.", "Generate the summary and review the selected sentences against the source.", "Copy the text or download a plain-text summary file."],
    tips: "Extractive summaries can omit context and should not replace reading the original document. Use Long for more coverage, and verify any decision-critical names, figures, dates, and qualifications in the source.",
    limits: "Summaries depend on readable extracted text. OCR is limited by scan quality and can make recognition mistakes. The length setting changes how many ranked sentences are selected, not the depth of analysis.",
    output: "The result is a text summary assembled from source sentences. It may read less smoothly than a human-written abstract and does not preserve document formatting.",
    privacy: "Selectable text extraction uses SmashPDF's server, with immediate cleanup after processing. OCR and summary generation run in your browser; no AI provider receives the document.",
    related: ["/ocr-pdf", "/pdf-to-word", "/translate-pdf"],
  },
  "/ocr-pdf": {
    intro: "OCR PDF recognizes text in scanned pages and creates a searchable PDF. Tesseract.js runs locally in the browser and provides language selection and progress information.",
    workflow: "PDF.js renders each page locally, then Tesseract.js recognizes text in a browser worker. The file itself is not uploaded to SmashPDF for OCR.",
    steps: ["Choose a scanned PDF up to 50 MB and select its primary language.", "Start OCR and keep the page open while each page is recognized.", "Download the searchable PDF and check the text layer against the page images."],
    tips: "Choose the language that appears most in the scan, use clear high-resolution pages, and check important figures or names for OCR mistakes. OCR is recognition, not proofreading, and mixed-language pages can need manual correction.",
    limits: "Processing speed depends on device memory and page count. The language list is limited to the options shown. Low-quality scans, handwriting, skewed pages, and unusual fonts can reduce recognition accuracy.",
    output: "The searchable output preserves page images and adds recognized text. OCR does not restore the original editable fonts or guarantee a perfect transcription.",
    privacy: "OCR processing runs on your device using browser workers. Tesseract may download its OCR engine and language data, but the selected PDF pages are processed locally.",
    related: ["/pdf-to-word", "/pdf-to-excel", "/summarize-pdf"],
  },
  "/delete-pages": {
    intro: "Delete Pages removes selected pages and copies the remaining pages into a new PDF. It is useful for removing blank sheets, duplicate scans, or sections that should not be included in a packet.",
    workflow: "Thumbnails are rendered locally and page removal runs in a browser worker. The source document is not uploaded.",
    steps: ["Choose a PDF and review its page thumbnails.", "Mark every page you want removed; at least one page must remain.", "Create the edited PDF, confirm the page sequence, and download it."],
    tips: "Printed page numbers may differ from the PDF's page count, so compare the thumbnail and its neighboring pages. Keep the original until you have checked the new page count and contents.",
    limits: "The tool accepts PDFs up to 50 MB. Password-protected or corrupt files may fail. The operation removes whole pages, not selected text or image regions.",
    output: "A new PDF is built from all pages that were not marked for deletion. Remaining pages retain their source order and content.",
    privacy: "Page previews and removal run locally in your browser. No file is sent to SmashPDF.",
    related: ["/extract-pages", "/reorder-pages", "/merge-pdf"],
  },
  "/reorder-pages": {
    intro: "Reorder Pages rearranges a PDF by moving page thumbnails into a new sequence. Drag and drop works with a pointer, and Move up or Move down buttons provide a keyboard-friendly alternative.",
    workflow: "The document is previewed locally and the updated page order is written in a browser worker without a server upload.",
    steps: ["Choose a PDF and wait for the thumbnails to load.", "Drag pages into the required sequence or use the keyboard-accessible move buttons.", "Save the order and download the updated PDF."],
    tips: "Reorder the pages before adding final page numbers or watermarks. Check page labels and neighboring content; a page can look similar to another page even when it belongs in a different section.",
    limits: "Input size is limited to 50 MB, and previewing long PDFs uses local memory. This tool reorders whole pages; it does not edit content inside a page.",
    output: "The output contains the same pages in the new order. Text, links, and vector elements are preserved when supported by the source PDF.",
    privacy: "The file remains in your browser and is processed using a local worker. Resetting clears the generated result and current order.",
    related: ["/merge-pdf", "/delete-pages", "/extract-pages"],
  },
  "/crop-pdf": {
    intro: "Crop PDF changes the visible page boundary by trimming a percentage from each edge. It is useful for reducing margins or centering a scan, but it is not a secure way to remove information.",
    workflow: "Page previews and crop-box updates run locally in your browser. No source file is uploaded to SmashPDF.",
    steps: ["Choose a PDF and review its page previews.", "Set top, right, bottom, and left crop percentages while leaving a visible area.", "Apply the crop and inspect the new PDF in a separate viewer."],
    tips: "Crop small amounts first and check every page, especially when source pages have different sizes. If sensitive content must be permanently removed, use the Redact PDF tool rather than relying on a crop boundary.",
    limits: "The tool changes the PDF crop box and does not erase content outside it. A recipient may be able to reveal hidden regions in another PDF editor.",
    output: "The output PDF displays the chosen crop area. Content outside the visible boundary remains embedded and may be recoverable.",
    privacy: "Cropping is processed in your browser and files never leave your device. The privacy of hidden page content is unchanged by cropping.",
    related: ["/redact-pdf", "/rotate-pdf", "/extract-pages"],
  },
  "/redact-pdf": {
    intro: "Redact PDF permanently covers selected areas by rendering each page to an image and painting opaque black boxes over the chosen regions. This flattening removes selectable text from the output.",
    workflow: "Previewing, drawing boxes, and building the redacted PDF all occur in your browser. The file is not uploaded.",
    steps: ["Choose a PDF and inspect every page preview.", "Draw a box over each sensitive word, number, image region, or other area; remove mistakes before exporting.", "Create the flattened PDF and inspect the result for uncovered content."],
    tips: "Use the preview to cover the full sensitive area, including nearby fragments or repeated information on other pages. Redaction is irreversible in the output, so save a separate original if you are authorized to keep one.",
    limits: "Every page is rasterized, so searchable text, links, and vector content are lost and output size can grow. Small boxes may miss nearby characters if the pointer selection is imprecise.",
    output: "The output is an image-only PDF with black pixels covering the marked regions. It is not searchable, and visual inspection is essential before sharing.",
    privacy: "Redaction runs locally in your browser. No PDF is uploaded; the source remains unchanged on your device.",
    related: ["/crop-pdf", "/protect-pdf", "/sign-pdf"],
  },
  "/pdf-to-powerpoint": {
    intro: "PDF to PowerPoint turns each page into a slide-sized image inside a PPTX presentation. It is designed to preserve the appearance of a PDF for presenting, not to make its text editable.",
    workflow: "PDF pages are rendered locally with PDF.js and added to slides using a browser-generated PowerPoint document. No upload is required.",
    steps: ["Select a PDF up to 50 MB and start conversion.", "Wait as each page is rendered and placed on a slide.", "Download the PPTX, open it in a presentation app, and verify the slide sequence."],
    tips: "Use this workflow when visual fidelity matters more than editability. If you need editable text, convert to Word and review the extracted structure instead.",
    limits: "Slides contain page images, not separate text boxes or editable vector shapes. Large PDFs may need substantial memory and output files can be sizeable.",
    output: "The PPTX contains one slide per source page with the page image fitted to a widescreen slide. Page content is not individually editable.",
    privacy: "Rendering and presentation generation run in your browser. Your PDF is not sent to SmashPDF or a conversion service.",
    related: ["/pdf-to-image", "/pdf-to-word", "/html-to-pdf"],
  },
  "/html-to-pdf": {
    intro: "HTML to PDF renders pasted HTML into a downloadable PDF using an isolated browser preview. It is handy for static snippets, formatted notes, or simple layouts that you want to preserve as a document.",
    workflow: "The preview is sandboxed, scripts are disabled, and a content security policy blocks remote resources. Rendering and PDF generation happen in the browser.",
    steps: ["Paste an HTML snippet or document into the editor.", "Review the isolated preview and adjust content until it fits the intended pages.", "Create the PDF and download the result for a final check."],
    tips: "Use inline styles and local data images when needed. External fonts, scripts, and remote images are blocked for privacy and safety, so preview appearance may differ from a live website.",
    limits: "The input is limited to 30,000 characters and output is capped at 50 pages. Complex CSS, script-generated content, external resources, and interactive behavior are not supported.",
    output: "The result is a rasterized PDF. Text and layout are rendered as page images, so text may not be selectable or searchable.",
    privacy: "HTML stays in the browser. The sandbox blocks scripts and remote resources so pasted markup cannot run code or request external assets during rendering.",
    related: ["/word-to-pdf", "/image-to-pdf", "/pdf-to-image"],
  },
};

export function getToolMetadata(path: string): Metadata {
  const tool = tools.find((entry) => entry.slug === path);
  const description = descriptions[path];
  if (!tool || !description) {
    return { title: "PDF Tool", description: "Use free PDF tools from SmashPDF." };
  }
  const title = `${tool.title} Online Free | SmashPDF`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: "/logo.svg", width: 512, height: 512, alt: "SmashPDF logo" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/logo.svg"],
    },
  };
}

export function getToolSeoDetails(path: string): ToolSeoDetails | undefined {
  return details[path];
}

export function getToolSeoDescription(path: string): string | undefined {
  return descriptions[path];
}

import assert from "node:assert/strict";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { mkdtemp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import puppeteer from "puppeteer";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import * as XLSX from "@e965/xlsx";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextCli = path.join(root, "node_modules", "next", "dist", "bin", "next");
const sampleDirectory = await mkdtemp(path.join(os.tmpdir(), "smashpdf-samples-"));
const downloadDirectory = path.join(sampleDirectory, "downloads");
const samplePdf = path.join(sampleDirectory, "sample.pdf");
const secondPdf = path.join(sampleDirectory, "second.pdf");
const samplePng = path.join(sampleDirectory, "sample.png");
const sampleDocx = path.join(sampleDirectory, "sample.docx");
const sampleXlsx = path.join(sampleDirectory, "sample.xlsx");
const password = "test-password-123";
let server;
let browser;
let serverOutput = "";

async function getAvailablePort() {
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const address = listener.address();
  if (!address || typeof address === "string") throw new Error("Could not allocate a local test port.");
  await new Promise((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  return address.port;
}

async function createSamples() {
  const document = await PDFDocument.create();
  for (let pageNumber = 1; pageNumber <= 3; pageNumber += 1) {
    const page = document.addPage([360, 480]);
    page.drawText(`SmashPDF sample page ${pageNumber}`, { x: 36, y: 420, size: 20 });
  }
  await writeFile(samplePdf, await document.save());

  const secondDocument = await PDFDocument.create();
  secondDocument.addPage([360, 480]).drawText("Second sample PDF", { x: 36, y: 420, size: 20 });
  await writeFile(secondPdf, await secondDocument.save());

  const pngWidth = 32;
  const pngHeight = 32;
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const crcTable = [];
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
    }
    crcTable[index] = value >>> 0;
  }
  const crc32 = (buffer) => {
    let value = 0xffffffff;
    for (const byte of buffer) value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8);
    return (value ^ 0xffffffff) >>> 0;
  };
  const pngChunk = (type, data) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const typeBuffer = Buffer.from(type);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
    return Buffer.concat([length, typeBuffer, data, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(pngWidth, 0);
  ihdr.writeUInt32BE(pngHeight, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc(pngHeight * (1 + pngWidth * 4));
  for (let y = 0; y < pngHeight; y += 1) {
    const rowOffset = y * (1 + pngWidth * 4);
    raw[rowOffset] = 0;
    for (let x = 0; x < pngWidth; x += 1) {
      const offset = rowOffset + 1 + x * 4;
      raw[offset] = 37;
      raw[offset + 1] = 99;
      raw[offset + 2] = 235;
      raw[offset + 3] = 255;
    }
  }
  await writeFile(samplePng, Buffer.concat([
    pngSignature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]));

  const docx = new JSZip();
  docx.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  docx.folder("_rels")?.file(".rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  docx.folder("word")?.file("document.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/main"><w:body><w:p><w:r><w:t>SmashPDF test document.</w:t></w:r></w:p><w:sectPr/></w:body></w:document>');
  await writeFile(sampleDocx, await docx.generateAsync({ type: "nodebuffer" }));

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet([["Name", "Value"], ["Test", 123]]);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
  await writeFile(sampleXlsx, XLSX.write(workbook, { bookType: "xlsx", type: "buffer" }));
}

async function startServer(port) {
  server = spawn(process.execPath, [nextCli, "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    cwd: root,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  server.stdout.on("data", (chunk) => { serverOutput = `${serverOutput}${chunk}`.slice(-4000); });
  server.stderr.on("data", (chunk) => { serverOutput = `${serverOutput}${chunk}`.slice(-4000); });

  const url = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Next.js test server exited early.\n${serverOutput}`);
    try {
      const response = await fetch(url);
      if (response.ok) return url;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }
  throw new Error(`Next.js test server did not become ready.\n${serverOutput}`);
}

async function waitForDownload(filename) {
  const target = path.join(downloadDirectory, filename);
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      const details = await stat(target);
      const files = await readdir(downloadDirectory);
      if (details.size > 0 && !files.some((file) => file.endsWith(".crdownload"))) return target;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error(`Timed out waiting for ${filename}.`);
}

async function upload(...files) {
  const input = await page.$('input[type="file"]');
  if (!input) throw new Error("The tool upload input was not found.");
  await input.uploadFile(...files);
}

async function clickButton(label) {
  await page.waitForFunction(
    (text) => Array.from(document.querySelectorAll("button")).some(
      (button) => button.textContent?.trim() === text && !button.disabled,
    ),
    { timeout: 60_000 },
    label,
  );
  await page.evaluate((text) => {
    const button = Array.from(document.querySelectorAll("button")).find(
      (item) => item.textContent?.trim() === text && !item.disabled,
    );
    if (!button) throw new Error(`Could not find enabled button: ${text}`);
    button.click();
  }, label);
}

async function openTool(page, slug) {
  await page.goto(`${baseUrl}/${slug}`, { waitUntil: "networkidle2", timeout: 60_000 });
  await page.waitForSelector('input[type="file"]');
}

async function verifyPages(filename, expectedCount) {
  const bytes = await readFile(filename);
  const document = await PDFDocument.load(new Uint8Array(bytes));
  assert.equal(document.getPageCount(), expectedCount);
  return document;
}

const port = await getAvailablePort();
let baseUrl = "";
let page;
const localPostRequests = [];

try {
  await mkdir(downloadDirectory);
  await createSamples();
  baseUrl = await startServer(port);

  browser = await puppeteer.launch({
    headless: true,
    executablePath: existsSync("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe")
      ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
      : undefined,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    const requestUrl = new URL(request.url());
    if (requestUrl.hostname === "googlesyndication.com" || requestUrl.hostname.endsWith(".googlesyndication.com") ||
      requestUrl.hostname === "googletagmanager.com" || requestUrl.hostname.endsWith(".googletagmanager.com")) {
      void request.abort();
      return;
    }
    if (requestUrl.origin === baseUrl && request.method() === "POST") localPostRequests.push(request.url());
    void request.continue();
  });
  const cdp = await page.createCDPSession();
  await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: downloadDirectory });

  await openTool(page, "merge-pdf");
  await upload(samplePdf, secondPdf);
  await clickButton("Merge PDFs");
  await clickButton("Download merged PDF");
  await verifyPages(await waitForDownload("merged.pdf"), 4);
  console.log("PASS merge");

  await openTool(page, "split-pdf");
  await upload(samplePdf);
  await clickButton("Split PDF");
  await clickButton("sample_page_1.pdf");
  await verifyPages(await waitForDownload("sample_page_1.pdf"), 1);
  console.log("PASS split");

  await openTool(page, "image-to-pdf");
  await upload(samplePng);
  await clickButton("Create PDF");
  await page.waitForFunction(
    () => Array.from(document.querySelectorAll("button")).some(
      (button) => button.textContent?.trim() === "Download PDF",
    ) || document.querySelector('[role="alert"]')?.textContent,
    { timeout: 60_000 },
  );
  const imageToPdfError = await page.$eval('[role="alert"]', (element) => element.textContent?.trim()).catch(() => null);
  if (imageToPdfError) throw new Error(`Image to PDF failed: ${imageToPdfError}`);
  await clickButton("Download PDF");
  await verifyPages(await waitForDownload("images_to_pdf.pdf"), 1);
  console.log("PASS image-to-pdf");

  await openTool(page, "pdf-to-image");
  await upload(samplePdf);
  await clickButton("Render pages");
  await clickButton("Download page 1");
  await stat(await waitForDownload("sample_page_1.jpg"));
  console.log("PASS pdf-to-image");

  await openTool(page, "extract-pages");
  await upload(samplePdf);
  await page.waitForFunction(() => document.querySelector("img"));
  await clickButton("Extract selected pages");
  await clickButton("Download extracted PDF");
  await verifyPages(await waitForDownload("sample_extracted.pdf"), 3);
  console.log("PASS extract-pages");

  await openTool(page, "delete-pages");
  await upload(samplePdf);
  await page.waitForFunction(() => document.querySelector('input[type="checkbox"]'));
  await page.evaluate(() => {
    const checkbox = document.querySelector('input[type="checkbox"]');
    if (checkbox instanceof HTMLInputElement) checkbox.click();
  });
  await clickButton("Delete selected pages");
  await clickButton("Download PDF");
  await verifyPages(await waitForDownload("sample_pages_deleted.pdf"), 2);
  console.log("PASS delete-pages");

  await openTool(page, "reorder-pages");
  await upload(samplePdf);
  await page.waitForFunction(() => document.querySelector('button[aria-label="Move page 2 down"]'));
  await page.evaluate(() => {
    const button = document.querySelector('button[aria-label="Move page 2 down"]');
    if (button instanceof HTMLButtonElement) button.click();
  });
  await clickButton("Save new page order");
  await clickButton("Download PDF");
  await verifyPages(await waitForDownload("sample_pages_reordered.pdf"), 3);
  console.log("PASS reorder-pages");

  await openTool(page, "crop-pdf");
  await upload(samplePdf);
  await page.waitForFunction(() => Array.from(document.querySelectorAll("button")).some(
    (button) => button.textContent?.trim() === "Crop PDF",
  ));
  await clickButton("Crop PDF");
  await clickButton("Download PDF");
  await verifyPages(await waitForDownload("sample_cropped.pdf"), 3);
  console.log("PASS crop-pdf");

  await openTool(page, "compress-pdf");
  await upload(samplePdf);
  await clickButton("Compress PDF");
  await page.waitForFunction(
    () => Array.from(document.querySelectorAll("button")).some(
      (button) => button.textContent?.trim() === "Download compressed PDF",
    ) || document.querySelector('[role="alert"]')?.textContent,
    { timeout: 60_000 },
  );
  const compressError = await page.$eval('[role="alert"]', (element) => element.textContent?.trim()).catch(() => null);
  if (compressError) throw new Error(`Compress PDF failed: ${compressError}`);
  await clickButton("Download compressed PDF");
  await verifyPages(await waitForDownload("sample_compressed.pdf"), 3);
  console.log("PASS compress");

  await openTool(page, "rotate-pdf");
  await upload(samplePdf);
  await clickButton("Rotate selected pages");
  await clickButton("Download rotated PDF");
  const rotated = await verifyPages(await waitForDownload("sample_rotated.pdf"), 3);
  assert.equal(rotated.getPage(0).getRotation().angle, 90);
  console.log("PASS rotate");

  await openTool(page, "protect-pdf");
  await upload(samplePdf);
  const protectPasswords = await page.$$('input[type="password"]');
  assert.equal(protectPasswords.length, 3);
  await protectPasswords[0].type(password);
  await protectPasswords[1].type(password);
  await protectPasswords[2].type("owner-password-456");
  await clickButton("Protect PDF");
  await clickButton("Download protected PDF");
  const protectedPath = await waitForDownload("sample_protected.pdf");
  const protectedBytes = new Uint8Array(await readFile(protectedPath));
  const protectedDocument = await PDFDocument.load(protectedBytes, { ignoreEncryption: true, updateMetadata: false });
  assert.equal(protectedDocument.isEncrypted, true);
  console.log("PASS protect");

  await openTool(page, "unlock-pdf");
  await upload(protectedPath);
  const unlockPassword = await page.$('input[type="password"]');
  if (!unlockPassword) throw new Error("Unlock password field was not found.");
  await unlockPassword.type("wrong-password");
  await clickButton("Unlock PDF");
  await page.waitForFunction(() => document.querySelector('[role="alert"]')?.textContent?.includes("incorrect"), { timeout: 15_000 });
  await unlockPassword.click();
  await page.keyboard.down("Control");
  await page.keyboard.press("A");
  await page.keyboard.up("Control");
  await unlockPassword.type(password);
  await clickButton("Unlock PDF");
  await clickButton("Download unlocked PDF");
  await verifyPages(await waitForDownload("sample_protected_unlocked.pdf"), 3);
  console.log("PASS unlock (known and wrong password)");

  await openTool(page, "pdf-to-powerpoint");
  await upload(samplePdf);
  await clickButton("Convert to PowerPoint");
  await clickButton("Download PowerPoint");
  await stat(await waitForDownload("sample.pptx"));
  console.log("PASS pdf-to-powerpoint");

  await openTool(page, "word-to-pdf");
  await upload(sampleDocx);
  await clickButton("Convert to PDF");
  await clickButton("Download PDF");
  await verifyPages(await waitForDownload("sample.pdf"), 1);
  console.log("PASS word-to-pdf");

  await openTool(page, "excel-to-pdf");
  await upload(sampleXlsx);
  await clickButton("Convert to PDF");
  await clickButton("Download PDF");
  await verifyPages(await waitForDownload("sample.pdf"), 1);
  console.log("PASS excel-to-pdf");

  await page.goto(`${baseUrl}/html-to-pdf`, { waitUntil: "networkidle2", timeout: 60_000 });
  const htmlTextarea = await page.$("textarea");
  if (!htmlTextarea) throw new Error("The HTML input textarea was not found.");
  await htmlTextarea.type("<h1>SmashPDF test</h1><p>Browser HTML conversion test.</p>");
  await clickButton("Convert to PDF");
  await clickButton("Download PDF");
  await verifyPages(await waitForDownload("html-document.pdf"), 2);
  console.log("PASS html-to-pdf");

  await openTool(page, "sign-pdf");
  const signInputs = await page.$$('input[type="file"]');
  assert.equal(signInputs.length, 2);
  await signInputs[0].uploadFile(samplePdf);
  await signInputs[1].uploadFile(samplePng);
  await clickButton("Sign PDF");
  await clickButton("Download signed PDF");
  await verifyPages(await waitForDownload("sample_signed.pdf"), 3);
  console.log("PASS sign-pdf");

  await openTool(page, "pdf-to-excel");
  await upload(samplePdf);
  await clickButton("Convert to Excel");
  await clickButton("Download spreadsheet");
  await stat(await waitForDownload("sample.xlsx"));
  console.log("PASS pdf-to-excel");

  await openTool(page, "summarize-pdf");
  await upload(samplePdf);
  await clickButton("Generate summary");
  await clickButton("Download summary");
  await stat(await waitForDownload("sample.summary.txt"));
  console.log("PASS summarize-pdf");

  await openTool(page, "translate-pdf");
  await upload(samplePdf);
  const translateButtonDisabled = await page.evaluate(
    () => Array.from(document.querySelectorAll("button")).some(
      (button) => button.textContent?.trim() === "Translate PDF" && button.disabled,
    ),
  );
  assert.equal(translateButtonDisabled, true);
  console.log("PASS translate-pdf consent gate");

  await openTool(page, "ocr-pdf");
  await upload(samplePdf);
  await clickButton("Create searchable PDF");
  await page.waitForFunction(
    () => Array.from(document.querySelectorAll("button")).some(
      (button) => button.textContent?.trim() === "Download searchable PDF",
    ) || document.querySelector('[role="alert"]')?.textContent,
    { timeout: 300_000 },
  );
  const ocrError = await page.$eval('[role="alert"]', (element) => element.textContent?.trim()).catch(() => null);
  if (ocrError) throw new Error(`OCR PDF failed: ${ocrError}`);
  await clickButton("Download searchable PDF");
  await verifyPages(await waitForDownload("sample_ocr.pdf"), 3);
  console.log("PASS ocr-pdf");

  await openTool(page, "watermark-pdf");
  await upload(samplePdf);
  await page.waitForFunction(() => {
    const button = document.querySelector('button[aria-label="Download watermarked PDF"]');
    return button instanceof HTMLButtonElement && !button.disabled;
  }, { timeout: 60_000 });
  await clickButton("Download watermarked PDF");
  await stat(await waitForDownload("sample-watermarked.pdf"));
  console.log("PASS watermark-pdf");

  await openTool(page, "redact-pdf");
  await upload(samplePdf);
  await page.waitForFunction(() => document.querySelector('[aria-label="Draw redaction boxes on page 1"]'));
  const redactionTarget = await page.$('[aria-label="Draw redaction boxes on page 1"]');
  if (!redactionTarget) throw new Error("Redaction target was not found.");
  await redactionTarget.scrollIntoViewIfNeeded();
  const box = await redactionTarget.boundingBox();
  if (!box) throw new Error("Redaction target had no bounding box.");
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.35, { steps: 5 });
  await page.mouse.up();
  await clickButton("Create redacted PDF");
  await page.waitForFunction(
    () => Array.from(document.querySelectorAll("button")).some(
      (button) => button.textContent?.trim() === "Download redacted PDF",
    ) || document.querySelector('[role="alert"]')?.textContent,
    { timeout: 120_000 },
  );
  const redactError = await page.$eval('[role="alert"]', (element) => element.textContent?.trim()).catch(() => null);
  if (redactError) throw new Error(`Redact PDF failed: ${redactError}`);
  await clickButton("Download redacted PDF");
  await verifyPages(await waitForDownload("sample_redacted.pdf"), 3);
  console.log("PASS redact-pdf");

  const unexpectedServerProcessing = localPostRequests.filter(
    (url) => !/\/api\/(sign|extract)$/.test(url),
  );
  assert.deepEqual(unexpectedServerProcessing, [], "Browser-only PDF processing must not POST files to the server.");
} finally {
  if (browser) await browser.close();
  if (server && server.exitCode === null) {
    server.kill();
    await Promise.race([once(server, "exit"), new Promise((resolve) => setTimeout(resolve, 2_000))]);
  }
  await rm(sampleDirectory, { recursive: true, force: true });
}

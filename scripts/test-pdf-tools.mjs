import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { PDFDocument } from "pdf-lib";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextCli = path.join(root, "node_modules", "next", "dist", "bin", "next");
const sampleDirectory = await mkdtemp(path.join(os.tmpdir(), "smashpdf-samples-"));
const downloadDirectory = path.join(sampleDirectory, "downloads");
const samplePdf = path.join(sampleDirectory, "sample.pdf");
const secondPdf = path.join(sampleDirectory, "second.pdf");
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
    { timeout: 30_000 },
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

  await openTool(page, "compress-pdf");
  await upload(samplePdf);
  await clickButton("Compress PDF");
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

  assert.deepEqual(localPostRequests, [], "PDF file processing must not POST files to the server.");
} finally {
  if (browser) await browser.close();
  if (server && server.exitCode === null) {
    server.kill();
    await Promise.race([once(server, "exit"), new Promise((resolve) => setTimeout(resolve, 2_000))]);
  }
  await rm(sampleDirectory, { recursive: true, force: true });
}

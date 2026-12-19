import { spawnSync } from "node:child_process";

const result = spawnSync("qpdf", ["--version"], {
  encoding: "utf8",
  timeout: 5000,
});

if (result.error || result.status !== 0) {
  const detail = result.error instanceof Error ? ` ${result.error.message}` : "";
  console.error(
    `[SmashPDF] qpdf is unavailable.${detail} Protect PDF and Unlock PDF require qpdf on the server PATH.`,
  );
} else {
  const version = result.stdout.trim().split(/\r?\n/)[0];
  console.log(`[SmashPDF] ${version}`);
}

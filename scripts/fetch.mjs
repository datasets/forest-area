// Download the source data into archive/ and record each file in archive/sources.json.
//   node scripts/fetch.mjs        (Node 18+; needs `unzip` on the PATH)
//
// Data (required): the Global Forest Resources Assessment (FRA 2025) bulk download from FAO's FRA
// platform, keyless. The zip's file names carry the download date, so the three files the build uses are
// stored under fixed names (FRA_Years.csv, Intervals.csv, README.txt), bytes unchanged. Terms and
// background pages are archived for provenance and may fail (e.g. on a GitHub runner): the archived copy is
// then kept. Archived pages have <script> blocks emptied and a social-profile token in FAO's footer redacted.
import { writeFileSync, readFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const ZIP_URL = "https://fra-data.fao.org/api/file/bulk-download?assessmentName=fra&cycleName=2025&countryIso=WO";
const FILES = [[/^FRA_Years_\d{4}-\d\d-\d\d\.csv$/, "FRA_Years.csv"], [/^Intervals_\d{4}-\d\d-\d\d\.csv$/, "Intervals.csv"], [/^README\.txt$/, "README.txt"]];
const PAGES = [
  ["https://www.fao.org/contact-us/terms/db-terms-of-use/en/", "fao-statistical-database-terms-of-use.html"],
  ["https://www.fao.org/contact-us/terms/en/", "fao-terms-and-conditions.html"],
  ["https://www.fao.org/forest-resources-assessment/en/", "fra-home.html"],
  ["https://openknowledge.fao.org/server/api/core/bitstreams/2dee6e93-1988-4659-aa89-30dd20b43b15/content/cd6709en.html", "fra-2025-report.html"],
];
const sha = (b) => createHash("sha256").update(b).digest("hex");
const retrieved = new Date().toISOString().slice(0, 10);
mkdirSync(ARCHIVE, { recursive: true });
const srcPath = join(ARCHIVE, "sources.json");
const previous = existsSync(srcPath) ? JSON.parse(readFileSync(srcPath, "utf8")) : [];
const get = async (url, tries = 3) => {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(180000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      if (i >= tries) throw e;
      await new Promise((r) => setTimeout(r, 3000 * i));
    }
  }
};
const out = [];
const pending = [];
const keep = (name, url, buf, note) => {
  const old = previous.find((p) => p.file === name);
  const same = old && old.sha256 === sha(buf);
  pending.push([join(ARCHIVE, name), buf]);
  out.push({ url, file: name, retrieved: same ? old.retrieved : retrieved, bytes: buf.length, sha256: sha(buf), note });
  console.log(`${name}: ${buf.length} bytes${same ? " (unchanged)" : ""}`);
};

// Required: the FRA bulk download.
const zip = await get(ZIP_URL);
if (zip.length < 500_000 || zip.subarray(0, 2).toString() !== "PK") throw new Error(`FRA bulk zip looks wrong (${zip.length} bytes)`);
const dir = mkdtempSync(join(tmpdir(), "fra-"));
try {
  writeFileSync(join(dir, "fra.zip"), zip);
  const names = execFileSync("unzip", ["-Z1", join(dir, "fra.zip")]).toString().split("\n").filter(Boolean);
  for (const [re, fixed] of FILES) {
    const m = names.filter((n) => re.test(n));
    if (m.length !== 1) throw new Error(`expected one file matching ${re} in the FRA zip, found ${m.length}`);
    const buf = execFileSync("unzip", ["-p", join(dir, "fra.zip"), m[0]], { maxBuffer: 1 << 28 });
    keep(fixed, ZIP_URL, buf, `from ${m[0]} in the FRA 2025 bulk download (zip's own file name carries the download date)`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// Optional: terms and background pages.
for (const [url, name] of PAGES) {
  try {
    let html = (await get(url, 2)).toString("utf8");
    html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "<script></script>").replace(/(\/user\/token\/)[^"'\s<]+/g, "$1REDACTED");
    keep(name, url, Buffer.from(html), "page for provenance (script blocks emptied, a social-profile token in the FAO footer redacted)");
  } catch (e) {
    const old = previous.find((p) => p.file === name);
    console.warn(`WARN ${name}: ${e.message}; keeping the archived copy`);
    if (old) out.push(old);
  }
}
for (const [p, b] of pending) writeFileSync(p, b);
writeFileSync(srcPath, JSON.stringify(out, null, 2) + "\n");
console.log(`retrieved ${retrieved}`);

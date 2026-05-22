#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { spawnSync } from "child_process";

const args = process.argv.slice(2);
const usage = `Usage: extract-codepen-single-html.mjs <codepen-url> [output-dir]\n\nWrites a standalone index.html containing the pen HTML, compiled CSS, JS, and external dependency script tags.`;
if (!args[0] || args[0] === "-h" || args[0] === "--help") {
  console.error(usage);
  process.exit(args[0] ? 0 : 1);
}

const url = args[0];
if (!/^https:\/\/codepen\.io\/[^/]+\/(pen|full|details)\/[A-Za-z0-9]+/.test(url)) {
  console.error(`Expected a CodePen pen URL, got: ${url}`);
  process.exit(1);
}

const slug = url.match(/\/([A-Za-z0-9]+)(?:[/?#]|$)/)?.[1] ?? "codepen";
const outDir = path.resolve(args[1] ?? `codepen-${slug}`);
fs.mkdirSync(outDir, { recursive: true });

const browserToolsDir = process.env.BROWSER_TOOLS_DIR || "~/code/agents/skills/browser-tools";
const requireFromBrowserTools = createRequire(path.join(browserToolsDir, "package.json"));
const puppeteer = requireFromBrowserTools("puppeteer-core");

const startScript = path.join(browserToolsDir, "start.js");
if (fs.existsSync(startScript)) {
  const start = spawnSync(startScript, { cwd: browserToolsDir, encoding: "utf8" });
  if (start.status !== 0) {
    console.error(start.stdout);
    console.error(start.stderr);
    process.exit(start.status || 1);
  }
}

const browser = await puppeteer.connect({ browserURL: "http://localhost:9222", defaultViewport: null });
const page = await browser.newPage();
page.setDefaultTimeout(30000);
await page.goto(url.replace("/details/", "/pen/").replace("/full/", "/pen/"), { waitUntil: "domcontentloaded" });
await page.waitForSelector(".CodeMirror", { timeout: 30000 });
await new Promise((resolve) => setTimeout(resolve, 2500));

const sources = await page.evaluate(() => {
  const editors = Array.from(document.querySelectorAll(".CodeMirror")).map((el) => el.CodeMirror?.getValue() ?? "");
  return {
    title: document.title.replace(/\s*-\s*$/, "") || "CodePen Export",
    html: editors[0] || "",
    css: editors[1] || "",
    js: editors[2] || "",
  };
});

const frame = page.frames().find((f) => /\/fullpage\//.test(f.url()) || f.url().includes(`/full/${slug}`));
let preview = { styles: "", scripts: [] };
if (frame) {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  preview = await frame.evaluate(() => ({
    styles: Array.from(document.querySelectorAll("style")).map((s) => s.textContent || "").join("\n\n").trim(),
    scripts: Array.from(document.querySelectorAll("script[src]")).map((s) => s.src),
  }));
}

const dependencyScripts = Array.from(new Set(preview.scripts))
  .filter((src) => src && !src.includes("cpwebassets.codepen.io/assets/common/stopExecutionOnTimeout"));
const css = preview.styles || sources.css;
const scriptTags = dependencyScripts.map((src) => `  <script src="${escapeHtmlAttr(src)}"></script>`).join("\n");

const index = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtmlText(sources.title)}</title>
  <style>
${css}
  </style>
</head>
<body>
${sources.html}

${scriptTags}
  <script>
${sources.js}
  </script>
</body>
</html>
`;

const outputFile = path.join(outDir, "index.html");
fs.writeFileSync(outputFile, index, "utf8");
await browser.disconnect();
console.log(outputFile);

function escapeHtmlText(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeHtmlAttr(value) {
  return escapeHtmlText(value).replaceAll('"', "&quot;");
}

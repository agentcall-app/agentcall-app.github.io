#!/usr/bin/env node
/*
 * Build the deployable AgentCall site into ./dist.
 *
 * Usage:
 *   node scripts/build-site.mjs
 *   node scripts/build-site.mjs --site-url=https://agentcall.example
 *   SITE_URL=https://agentcall.example node scripts/build-site.mjs
 *
 * Only the whitelist below is copied. `.qa`, `lab.html`, `MASTER_PROMPT.md`,
 * `reference/`, `modules/`, the kits, the lab shots, and `og-card.html`
 * never reach the deploy root.
 */
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const src = path.join(root, "light");
const dist = path.join(root, "dist");
const force = process.argv.includes("--force");
const argUrl = process.argv.find((arg) => arg.startsWith("--site-url="));
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || "";
const hostUrl = vercelHost
  ? /^https?:\/\//i.test(vercelHost)
    ? vercelHost
    : `https://${vercelHost}`
  : process.env.NETLIFY && process.env.URL
    ? process.env.URL
    : "";
const siteUrl = ((argUrl ? argUrl.slice("--site-url=".length) : process.env.SITE_URL || hostUrl) || "")
  .trim()
  .replace(/\/+$/, "");

if (siteUrl && !/^https?:\/\/[^/]+/i.test(siteUrl)) {
  console.error(`SITE_URL must be an absolute http(s) URL, got: ${siteUrl}`);
  process.exit(1);
}

const required = [
  "index.html",
  "404.html",
  "privacy.html",
  "robots.txt",
  "manifest.webmanifest",
  "_headers",
  "THIRD-PARTY-NOTICES.md",
];
for (const file of required) {
  if (!existsSync(path.join(src, file))) {
    console.error(`Missing required file: light/${file}`);
    process.exit(1);
  }
}

if (existsSync(dist)) {
  const marker = path.join(dist, ".site-build");
  if (!existsSync(marker) && !force) {
    console.error("dist/ exists but was not created by this script. Re-run with --force to replace it.");
    process.exit(1);
  }
  await rm(dist, { recursive: true, force: true });
}
await mkdir(dist, { recursive: true });
/* Mark the folder immediately so a failed build can be retried without --force. */
await writeFile(path.join(dist, ".site-build"), "status: building\n");

for (const file of required) {
  await cp(path.join(src, file), path.join(dist, file));
}
await cp(path.join(src, "assets"), path.join(dist, "assets"), {
  recursive: true,
  filter: (source) => {
    const name = path.basename(source);
    return name !== "og-card.html" && name !== ".DS_Store" && name !== "Thumbs.db";
  },
});
await cp(path.join(src, "ui"), path.join(dist, "ui"), { recursive: true });

/* Every shipped asset feeds the version, so `?v=` changes whenever any icon,
   still, font, stylesheet, or script changes. That is what makes the
   long-lived `/assets/*` cache safe. */
async function listFiles(dir, base) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === ".DS_Store" || entry.name === "Thumbs.db") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await listFiles(full, base)));
    else if (entry.isFile()) found.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return found.sort();
}

const hashFiles = (await listFiles(dist, dist)).filter(
  (file) => file.startsWith("assets/") && file !== "assets/og-card.html"
);
hashFiles.push("ui/scenarios.js");
const hash = createHash("sha1");
for (const file of hashFiles) hash.update(await readFile(path.join(dist, file)));
const assetVersion = hash.digest("hex").slice(0, 8);

const versionedFiles = [
  "index.html",
  "privacy.html",
  "manifest.webmanifest",
  "assets/fonts.css",
  "ui/incoming.html",
  "ui/ongoing.html"
];
for (const file of versionedFiles) {
  const full = path.join(dist, file);
  let text = (await readFile(full, "utf8")).replace(/\?v=\d+/g, `?v=${assetVersion}`);
  /* Version any local image or asset reference that does not carry the
     placeholder, so immutable caching cannot serve a stale icon or still. */
  text = text.replace(
    /(\s(?:src|href)=")(assets\/[^"?#]+)(")/g,
    (_, before, asset, after) => `${before}${asset}?v=${assetVersion}${after}`
  );
  await writeFile(full, text);
}

const today = new Date().toISOString().slice(0, 10);

if (siteUrl) {
  const indexPath = path.join(dist, "index.html");
  let html = await readFile(indexPath, "utf8");
  html = html.replace(
    '<link rel="canonical" href="./">',
    `<link rel="canonical" href="${siteUrl}/">`
  );
  html = html.replace(
    '<meta property="og:type" content="website">',
    `<meta property="og:type" content="website">\n<meta property="og:url" content="${siteUrl}/">`
  );
  html = html.replaceAll('content="assets/og.png"', `content="${siteUrl}/assets/og.png"`);
  html = html.replace(
    '  "codeRepository": "https://github.com/patil-shubham-dev/AgentCall",',
    `  "url": "${siteUrl}/",\n  "codeRepository": "https://github.com/patil-shubham-dev/AgentCall",`
  );
  await writeFile(indexPath, html);

  const privacyPath = path.join(dist, "privacy.html");
  const privacy = (await readFile(privacyPath, "utf8")).replace(
    '<link rel="canonical" href="./privacy.html">',
    `<link rel="canonical" href="${siteUrl}/privacy.html">`
  );
  await writeFile(privacyPath, privacy);

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteUrl}/</loc><lastmod>${today}</lastmod></url>
  <url><loc>${siteUrl}/privacy.html</loc><lastmod>${today}</lastmod></url>
</urlset>
`;
  await writeFile(path.join(dist, "sitemap.xml"), sitemap);
}

const robotsPath = path.join(dist, "robots.txt");
let robots = (await readFile(robotsPath, "utf8")).trimEnd();
if (siteUrl) robots += `\n\nSitemap: ${siteUrl}/sitemap.xml`;
await writeFile(robotsPath, robots + "\n");

await writeFile(
  path.join(dist, ".site-build"),
  `built-at: ${new Date().toISOString()}\nasset-version: ${assetVersion}\nsite-url: ${siteUrl || "relative"}\n`
);

async function walk(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = await walk(full);
      files += nested.files;
      bytes += nested.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += (await stat(full)).size;
    }
  }
  return { files, bytes };
}

const total = await walk(dist);
console.log(`Built dist/ with ${total.files} files (${(total.bytes / 1024).toFixed(1)} KB).`);
console.log(`Asset version: ${assetVersion}`);
if (siteUrl) {
  console.log(`Canonical, Open Graph, sitemap, and robots now use ${siteUrl}/.`);
} else {
  console.warn("SITE_URL was not set: canonical and social image URLs stay relative.");
  console.warn("Re-run with --site-url=https://your-domain before publishing.");
}

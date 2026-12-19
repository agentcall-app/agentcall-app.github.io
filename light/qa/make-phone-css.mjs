/* Build light/assets/phone.css from a reference ongoing-call.html stylesheet.
   Prefixes selectors with .phone and drops html/body/.stage/.frame/.screen-shell rules.
   Usage: node make-phone-css.mjs <reference-ongoing-call.html>
          PHONE_REF=<reference-ongoing-call.html> node make-phone-css.mjs */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const refArg = process.argv[2] || process.env.PHONE_REF;
if (!refArg) {
  console.error("Usage: node make-phone-css.mjs <reference-ongoing-call.html> (or set PHONE_REF)");
  process.exit(1);
}
const REF = path.resolve(refArg);
const html = await readFile(REF, "utf8");
const css = html.slice(html.indexOf("<style>") + 7, html.indexOf("</style>"));

const DROP_SELECTORS = new Set([
  "html", "body", "html, body", ".defs", ".stage", ".frame", ".screen-shell", ".gesture"
]);
const PREFIX = ".phone";

function prefixSelector(sel) {
  sel = sel.trim();
  if (!sel) return null;
  if (DROP_SELECTORS.has(sel)) return null;
  if (sel === ":root") return PREFIX;
  if (sel.startsWith(":root")) return PREFIX + sel.slice(5);
  if (sel === "*" || sel === "*, *::before, *::after") {
    return sel.split(",").map((s) => `${PREFIX} ${s.trim()}`).join(", ");
  }
  if (sel.startsWith(".stage") || sel.startsWith(".frame") || sel.startsWith(".screen-shell") || sel.startsWith(".gesture")) return null;
  return `${PREFIX} ${sel}`;
}

/* Very small CSS walker: handles comments, plain rules, @keyframes and @media blocks. */
function transform(src) {
  let i = 0, out = "";
  const n = src.length;
  while (i < n) {
    // whitespace
    if (/\s/.test(src[i])) { out += src[i++]; continue; }
    // comment
    if (src.startsWith("/*", i)) {
      const end = src.indexOf("*/", i + 2);
      i = end < 0 ? n : end + 2;
      continue;
    }
    // find next '{' or ';' at current level
    let j = i, prelude = "";
    while (j < n && src[j] !== "{" && src[j] !== "}") {
      if (src.startsWith("/*", j)) { const e = src.indexOf("*/", j + 2); j = e < 0 ? n : e + 2; continue; }
      prelude += src[j++];
    }
    if (j >= n) break;
    if (src[j] === "}") { out += "}"; i = j + 1; continue; }
    // find matching close brace
    let depth = 1, k = j + 1;
    while (k < n && depth > 0) {
      if (src.startsWith("/*", k)) { const e = src.indexOf("*/", k + 2); k = e < 0 ? n : e + 2; continue; }
      if (src[k] === "{") depth++;
      else if (src[k] === "}") depth--;
      k++;
    }
    const inner = src.slice(j + 1, k - 1);
    const pre = prelude.trim();
    i = k;
    if (pre.startsWith("@keyframes")) {
      const name = pre.replace(/^@keyframes\s+/, "").trim();
      const body = inner.replace(/swap-in/g, "ph-swap-in");
      out += `@keyframes ph-${name.replace(/^ph-/, "")} {${body}}\n`;
    } else if (pre.startsWith("@media")) {
      if (pre.includes("max-width: 400px")) continue; // artboard scaling is the site's job
      const innerOut = transform(inner);
      if (innerOut.trim()) out += `\n${pre} {${innerOut}}\n`;
    } else if (pre.startsWith("@")) {
      out += `${pre} {${inner}}\n`;
    } else {
      const sels = pre.split(",").map(prefixSelector).filter(Boolean);
      if (!sels.length) continue;
      let body = inner;
      // keyframe name rename in animation shorthand
      body = body.replace(/swap-in/g, "ph-swap-in");
      out += `${sels.join(", ")} {${body}}\n`;
    }
  }
  return out;
}

const scoped = transform(css);

/* Inter 400/500 inlined as data URIs so the phone matches the reference under file://. */
const inter400 = (await readFile(path.join(root, "assets/fonts/inter-400.woff2"))).toString("base64");
const inter500 = (await readFile(path.join(root, "assets/fonts/inter-500.woff2"))).toString("base64");

const header = `/* AgentCall phone ongoing screen — ported from the reference ongoing-call.html.
   Every rule is scoped to .phone so it cannot collide with the site styles.
   Two instances (hero and How) share this one stylesheet. */
@font-face { font-family: "Phone Inter"; src: url("data:font/woff2;base64,${inter400}") format("woff2"); font-weight: 400; font-style: normal; font-display: swap; }
@font-face { font-family: "Phone Inter"; src: url("data:font/woff2;base64,${inter500}") format("woff2"); font-weight: 500; font-style: normal; font-display: swap; }

.phone {
  --screen-bg: #0e0f12;
  --surface: #191b20;
  --surface-raised: #202329;
  --outline: rgba(255, 255, 255, 0.12);
  --on-surface: #f1f2f4;
  --muted: #9ca1ab;
  --ai: #7967de;
  --ai-bright: #9a8bf2;
  --human: #efe9df;
  --decline: #ff6b6b;
  --decline-icon: #16181c;
  --amber: #e8b04b;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  position: absolute;
  inset: 0;
  width: 360px;
  height: 780px;
  overflow: hidden;
  border-radius: inherit;
  color: var(--on-surface);
  font-family: "Phone Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  text-align: left;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  user-select: none;
  -webkit-user-select: none;
}
.phone * { box-sizing: border-box; }
.phone button { font: inherit; }
.phone p { margin: 0; }
.phone .screen {
  position: relative;
  width: 360px;
  height: 780px;
  overflow: hidden;
  background: var(--screen-bg);
  color: var(--on-surface);
  font-family: "Phone Inter", sans-serif;
  font-size: 16px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.phone .app { height: 754px; }
`;

const footer = `
/* --- Site additions (not in the reference) ------------------------------
   Ended decision line and the two status steps; the site's How step 3
   needs "Decision sent" and "Agent resumed". */
.phone .ended-decision {
  margin-top: 2px;
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  color: var(--ai-bright);
}
.phone .ended-steps {
  display: grid;
  gap: 4px;
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
}
.phone .ended-steps li {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  color: var(--muted);
  opacity: 0;
  transform: translateY(3px);
  transition: opacity 0.28s ease, transform 0.28s ease;
}
.phone .ended-steps li.is-in { opacity: 1; transform: none; }
.phone .ended-tick {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  flex: none;
  border-radius: 50%;
  background: rgba(154, 139, 242, 0.18);
  color: var(--ai-bright);
}
.phone .ended-tick svg { display: block; width: 10px; height: 10px; }
.phone.is-static .ended-steps li { opacity: 1; transform: none; }

/* Scripted press of the End control (auto-End after the last turn). */
.phone .control-end.is-pressing .disc {
  transform: scale(0.88);
  background: #ff8a8a;
  transition: transform 0.12s ease, background-color 0.12s ease;
}
.phone .control.is-pressing .disc { transform: scale(0.88); }

/* The page's device frame is pointer-events:none by default; the ongoing
   phone becomes interactive when it is the visible screen. */
.device.is-ongoing .device__ui--ongoing.phone { pointer-events: auto; }
.device.is-ongoing { pointer-events: none; }
.device.is-ongoing .device__ui--ongoing.phone input,
.device.is-ongoing .device__ui--ongoing.phone textarea { user-select: text; -webkit-user-select: text; }

/* Reduced motion: the phone paints a static frame; no CSS animation runs. */
.phone.is-static *,
.phone.is-static *::before,
.phone.is-static *::after {
  animation: none !important;
  transition: none !important;
}
`;

await writeFile(path.join(root, "assets/phone.css"), header + scoped + footer, "utf8");
console.log("phone.css written", (header + scoped + footer).length, "chars");

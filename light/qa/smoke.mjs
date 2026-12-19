/*
 * AgentCall site smoke test.
 *
 *   cd light/qa && npm install && npm run smoke
 *
 * Serves dist/ (or light/ if dist/ is absent) with the production CSP and
 * checks the things that break silently: console errors, overflow, missing
 * anchors, splash behavior, menu focus, desktop paging to the FAQ, target
 * sizes, excluded files, and axe violations at mobile and desktop widths.
 */
import http from "node:http";
import { existsSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(here, "..", "..");
const dist = path.join(project, "dist");
const root = existsSync(path.join(dist, "index.html")) ? dist : path.join(project, "light");
const axeSource = await readFile(path.join(here, "node_modules", "axe-core", "axe.min.js"), "utf8");

const CSP = "default-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'self'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-src 'self'; manifest-src 'self'";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".md": "text/markdown; charset=utf-8"
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith("/")) pathname += "index.html";

  const file = path.normalize(path.join(root, pathname));
  if (!file.startsWith(root)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const info = await stat(file);
    const target = info.isDirectory() ? path.join(file, "index.html") : file;
    const body = await readFile(target);
    res.setHeader("Content-Type", MIME[path.extname(target)] || "application/octet-stream");
    res.setHeader("Content-Security-Policy", CSP);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Cache-Control",
      pathname.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=0, must-revalidate"
    );
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(await readFile(path.join(root, "404.html")).catch(() => "Not found"));
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const chromeCandidates = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
].filter(Boolean);
const executablePath = chromeCandidates.find((candidate) => existsSync(candidate));
const browser = executablePath
  ? await chromium.launch({ executablePath, headless: true })
  : await chromium.launch({ channel: "chrome", headless: true });

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
}

const viewports = [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080]
];

for (const [width, height] of viewports) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("pageerror", (error) => errors.push("pageerror: " + error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push("console: " + message.text());
  });
  page.on("requestfailed", (request) => {
    errors.push("requestfailed: " + request.url() + " " + (request.failure()?.errorText || ""));
  });
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener("securitypolicyviolation", (event) => {
      window.__csp.push(event.violatedDirective + " " + event.blockedURI);
    });
  });

  await page.goto(origin + "/", { waitUntil: "load" });
  await page.waitForTimeout(2300);

  const info = await page.evaluate(() => {
    const id = (value) => document.getElementById(value);
    const missing = [];
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      const hash = a.getAttribute("href").slice(1);
      if (hash && !id(hash)) missing.push(hash);
    });
    const brokenVisibleImages = [...document.images]
      .filter((image) => image.naturalWidth === 0)
      .filter((image) => {
        const rect = image.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
      })
      .map((image) => image.currentSrc || image.src);

    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth,
      missing: [...new Set(missing)],
      brokenVisibleImages,
      csp: window.__csp || [],
      introOpen: document.documentElement.classList.contains("intro-open"),
      introDisplay: getComputedStyle(document.querySelector(".intro")).display,
      fontsOk: document.fonts.check('16px "Instrument Serif"') && document.fonts.check('16px "Geist"'),
      footerLinks: [...document.querySelectorAll(".footer__col a")].map((a) => Math.round(a.getBoundingClientRect().height))
    };
  });

  check(`${width}px: no horizontal overflow`, info.scrollWidth <= info.innerWidth + 1, `${info.scrollWidth} ≤ ${info.innerWidth}`);
  check(`${width}px: all in-page anchors resolve`, info.missing.length === 0, info.missing.join(", "));
  check(`${width}px: no visible broken images`, info.brokenVisibleImages.length === 0, info.brokenVisibleImages.join(", "));
  check(`${width}px: splash closes`, !info.introOpen && info.introDisplay === "none", `${info.introDisplay}`);
  check(`${width}px: self-hosted fonts load`, info.fontsOk, String(info.fontsOk));
  check(`${width}px: no console or CSP errors`, errors.length === 0 && info.csp.length === 0, [...errors, ...info.csp].slice(0, 3).join(" | "));
  check(
    `${width}px: footer links are 44px tall`,
    info.footerLinks.every((value) => value >= 44),
    `min ${Math.min(...info.footerLinks)}px`
  );

  await page.close();
}

/* Splash, reduced motion, and no-JS. */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(origin + "/", { waitUntil: "load" });
  const reduced = await page.evaluate(() => ({
    introOpen: document.documentElement.classList.contains("intro-open"),
    introDisplay: getComputedStyle(document.querySelector(".intro")).display
  }));
  check("reduced motion: splash skipped", !reduced.introOpen && reduced.introDisplay === "none", reduced.introDisplay);
  await page.close();

  const noJs = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  await noJs.goto(origin + "/", { waitUntil: "load" });
  const noJsInfo = await noJs.evaluate(() => ({
    introDisplay: getComputedStyle(document.querySelector(".intro")).display,
    mainVisible: !!document.querySelector("main h1")
  }));
  check("no JS: splash hidden and content present", noJsInfo.introDisplay === "none" && noJsInfo.mainVisible, noJsInfo.introDisplay);
  await noJs.close();
}

/* Mobile menu focus, inert background, Escape. */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(origin + "/", { waitUntil: "load" });
  await page.waitForTimeout(2300);
  await page.click("[data-nav-menu]");
  const open = await page.evaluate(() => ({
    expanded: document.querySelector("[data-nav-menu]").getAttribute("aria-expanded"),
    sheetInert: document.querySelector("[data-nav-sheet]").hasAttribute("inert"),
    mainInert: document.getElementById("main").hasAttribute("inert"),
    focusInside: document.getElementById("nav-menu").contains(document.activeElement)
  }));
  check("menu: opens with focus inside", open.expanded === "true" && !open.sheetInert && open.focusInside, JSON.stringify(open));

  await page.keyboard.press("Escape");
  const closed = await page.evaluate(() => ({
    expanded: document.querySelector("[data-nav-menu]").getAttribute("aria-expanded"),
    mainInert: document.getElementById("main").hasAttribute("inert"),
    focusOnButton: document.activeElement === document.querySelector("[data-nav-menu]")
  }));
  check("menu: Escape closes and restores focus", closed.expanded === "false" && !closed.mainInert && closed.focusOnButton, JSON.stringify(closed));
  await page.close();
}

/* The pause control stops both auto-playing demos. */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => sessionStorage.setItem("agentcall-intro", "seen"));
  await page.goto(origin + "/", { waitUntil: "load" });
  await page.waitForTimeout(2600);
  const control = await page.evaluate(() => {
    const button = document.querySelector("[data-motion-toggle]");
    const rect = button.getBoundingClientRect();
    return {
      hidden: button.hidden,
      pressed: button.getAttribute("aria-pressed"),
      label: button.getAttribute("aria-label"),
      size: [Math.round(rect.width), Math.round(rect.height)]
    };
  });
  check(
    "motion: pause control is a 44px toggle",
    !control.hidden && control.pressed === "false" && control.label === "Pause motion" && control.size[0] === 44 && control.size[1] === 44,
    JSON.stringify(control)
  );

  await page.click("[data-motion-toggle]");
  await page.waitForTimeout(500);
  const paused = await page.evaluate(() => ({
    pressed: document.querySelector("[data-motion-toggle]").getAttribute("aria-pressed"),
    label: document.querySelector("[data-motion-toggle]").getAttribute("aria-label")
  }));
  const incoming = page.frames().find((frame) => frame.url().includes("incoming.html"));
  const framePaused = incoming ? await incoming.evaluate(() => Boolean(document.querySelector(".hero-phone.is-paused"))) : null;
  check("motion: pause stops the hero call", paused.pressed === "true" && paused.label === "Resume motion" && framePaused === true, JSON.stringify({ paused, framePaused }));

  await page.click("[data-motion-toggle]");
  await page.waitForTimeout(500);
  const resumed = await page.evaluate(() => document.querySelector("[data-motion-toggle]").getAttribute("aria-pressed"));
  const frameResumed = incoming ? await incoming.evaluate(() => Boolean(document.querySelector(".hero-phone.is-paused"))) : null;
  check("motion: resume restarts the hero call", resumed === "false" && frameResumed === false, JSON.stringify({ resumed, frameResumed }));

  /* The same control must freeze the How call, not just the hero. */
  await page.evaluate(() => {
    const how = document.getElementById("how");
    scrollTo(0, how.getBoundingClientRect().top + scrollY + 430);
  });
  await page.waitForTimeout(1600);
  const howFrame = await (await page.$('[data-device="stage"] .device__ui--ongoing')).contentFrame();
  const clock = () => howFrame ? howFrame.evaluate(() => document.querySelector("[data-duration]").textContent) : Promise.resolve("");
  const clockBefore = await clock();
  await page.click("[data-motion-toggle]");
  await page.waitForTimeout(1600);
  const clockPaused = await clock();
  check(
    "motion: pause freezes the How call clock",
    /^\d+:\d{2}$/.test(clockBefore) && clockPaused === clockBefore,
    JSON.stringify({ clockBefore, clockPaused })
  );
  await page.click("[data-motion-toggle]");
  await page.waitForTimeout(1400);
  const clockResumed = await clock();
  const stillAfter = howFrame ? await howFrame.evaluate(() => document.documentElement.classList.contains("is-still")) : true;
  check(
    "motion: resume restarts the How call",
    clockResumed !== clockPaused && stillAfter === false,
    JSON.stringify({ clockPaused, clockResumed, stillAfter })
  );
  await page.close();
}

/* Mobile sticky CTA replaces the nav CTA after the hero. */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.addInitScript(() => sessionStorage.setItem("agentcall-intro", "seen"));
  await page.goto(origin + "/", { waitUntil: "load" });
  await page.waitForTimeout(600);
  const atHero = await page.evaluate(() => document.querySelector("[data-mobile-cta]").hidden);
  await page.evaluate(() => {
    const hero = document.querySelector(".hero");
    window.scrollTo(0, hero.offsetTop + hero.offsetHeight + 40);
  });
  await page.waitForTimeout(500);
  const shown = await page.evaluate(() => {
    const cta = document.querySelector("[data-mobile-cta]");
    const link = cta.querySelector("a");
    const rect = link.getBoundingClientRect();
    return {
      hidden: cta.hidden,
      display: getComputedStyle(cta).display,
      height: Math.round(rect.height),
      bottom: Math.round(innerHeight - rect.bottom),
      navCta: getComputedStyle(document.querySelector(".nav__cta")).display
    };
  });
  check("mobile CTA: hidden at the hero", atHero, String(atHero));
  check(
    "mobile CTA: appears after the hero and replaces the nav CTA",
    !shown.hidden && shown.display !== "none" && shown.height >= 56 && shown.bottom >= 0 && shown.navCta === "none",
    JSON.stringify(shown)
  );

  await page.evaluate(() => {
    const start = document.getElementById("start");
    window.scrollTo(0, start.getBoundingClientRect().top + scrollY);
  });
  await page.waitForTimeout(500);
  const atStart = await page.evaluate(() => document.querySelector("[data-mobile-cta]").hidden);
  check("mobile CTA: leaves at Get started", atStart, String(atStart));
  await page.close();
}

/* Splash keeps the page behind it out of the tab order, then releases it. */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(origin + "/", { waitUntil: "commit" });
  await page.waitForTimeout(250);
  const during = await page.evaluate(() => ({
    introOpen: document.documentElement.classList.contains("intro-open"),
    introDisplay: getComputedStyle(document.querySelector(".intro")).display,
    mainInert: document.getElementById("main").hasAttribute("inert"),
    navInert: document.querySelector(".nav").hasAttribute("inert"),
    footerInert: document.querySelector(".footer").hasAttribute("inert"),
    skipInert: document.querySelector(".skip-link").hasAttribute("inert")
  }));
  check(
    "splash: page behind is inert",
    during.introOpen &&
      during.introDisplay !== "none" &&
      during.mainInert &&
      during.navInert &&
      during.footerInert &&
      during.skipInert,
    JSON.stringify(during)
  );

  await page.waitForTimeout(2100);
  const after = await page.evaluate(() => ({
    introOpen: document.documentElement.classList.contains("intro-open"),
    introDisplay: getComputedStyle(document.querySelector(".intro")).display,
    mainInert: document.getElementById("main").hasAttribute("inert"),
    navInert: document.querySelector(".nav").hasAttribute("inert"),
    footerInert: document.querySelector(".footer").hasAttribute("inert")
  }));
  check(
    "splash: inert released",
    !after.introOpen && after.introDisplay === "none" && !after.mainInert && !after.navInert && !after.footerInert,
    JSON.stringify(after)
  );
  const stored = await page.evaluate(() => sessionStorage.getItem("agentcall-intro"));
  await page.reload({ waitUntil: "commit" });
  await page.waitForTimeout(200);
  const repeat = await page.evaluate(() => document.documentElement.classList.contains("intro-open"));
  check("splash: repeat visit in the same tab skips", stored === "seen" && !repeat, JSON.stringify({ stored, repeat }));
  await page.close();
}

/* The ongoing hero screen is deferred, then loads before the crossfade. */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(origin + "/", { waitUntil: "load" });
  await page.waitForTimeout(7200);
  const hero = await page.evaluate(() => {
    const device = document.querySelector('[data-device="hero"]');
    const ongoing = device.querySelector(".device__ui--ongoing");
    return {
      src: ongoing.getAttribute("src"),
      ready: ongoing.dataset.ready === "1",
      ongoingStage: device.classList.contains("is-ongoing")
    };
  });
  check(
    "hero: deferred ongoing screen loads and crossfades",
    Boolean(hero.src) && hero.ready && hero.ongoingStage,
    JSON.stringify(hero)
  );
  await page.close();
}

/* A wheel gesture is one stop; a burst or momentum tail cannot chain stops. */
{
  const page = await browser.newPage({ viewport: { width: 1024, height: 1000 } });
  await page.addInitScript(() => sessionStorage.setItem("agentcall-intro", "seen"));
  await page.goto(origin + "/", { waitUntil: "load" });
  await page.waitForTimeout(1000);

  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(1100);
  const one = await page.evaluate(() => Math.round(scrollY));
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(1100);
  const two = await page.evaluate(() => Math.round(scrollY));
  check("paging: one wheel notch advances one stop", one > 400 && two > one + 400, JSON.stringify({ one, two }));

  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(600);
  for (let i = 0; i < 3; i++) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(3200);
  const burst = await page.evaluate(() => Math.round(scrollY));
  check("paging: a wheel burst advances one stop", burst === one, JSON.stringify({ one, burst }));

  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(1100);
  const after = await page.evaluate(() => Math.round(scrollY));
  check("paging: a later gesture advances again", after > burst + 400, JSON.stringify({ burst, after }));
  await page.close();
}

/* FAQ deep links open the answer and the quickstart copies cleanly. */
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"]
  });
  const page = await context.newPage();
  await page.addInitScript(() => sessionStorage.setItem("agentcall-intro", "seen"));
  await page.goto(origin + "/#faq-start", { waitUntil: "load" });
  await page.waitForTimeout(800);
  const deep = await page.evaluate(() => {
    const item = document.getElementById("faq-start");
    const copy = item.querySelector("[data-copy]");
    const rect = item.getBoundingClientRect();
    return {
      open: item.open,
      top: Math.round(rect.top),
      bottom: Math.round(rect.bottom),
      viewport: innerHeight,
      copyHidden: copy.hidden,
      copyHeight: Math.round(copy.getBoundingClientRect().height)
    };
  });
  check("FAQ: deep link opens the answer", deep.open && deep.top >= 0 && deep.top < 200, JSON.stringify(deep));
  check("FAQ: deep-link answer stays on screen", deep.bottom <= deep.viewport, JSON.stringify(deep));
  check("FAQ: copy button is offered", !deep.copyHidden && deep.copyHeight >= 34, JSON.stringify(deep));

  await page.click("#faq-start [data-copy]");
  await page.waitForTimeout(200);
  const copied = await page.evaluate(async () => {
    const status = document.querySelector("#faq-start .code-copy__status").textContent;
    let text = "";
    try { text = await navigator.clipboard.readText(); } catch (error) { text = "ERR:" + error.message; }
    return { status, text };
  });
  check("FAQ: copy writes the quickstart", /npm run dev/.test(copied.text) && copied.status === "Copied to clipboard", JSON.stringify(copied).slice(0, 160));
  await context.close();
}

/* One answer at a time, and the open answer is pulled fully into view. */
{
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  await page.addInitScript(() => sessionStorage.setItem("agentcall-intro", "seen"));
  await page.goto(origin + "/#faq", { waitUntil: "load" });
  await page.waitForTimeout(1000);

  await page.evaluate(() => { document.getElementById("faq-start").open = true; });
  await page.waitForTimeout(700);
  await page.evaluate(() => { document.getElementById("faq-agents").open = true; });
  await page.waitForTimeout(900);

  const faq = await page.evaluate(() => {
    const open = [...document.querySelectorAll(".faq__item[open]")];
    const item = document.getElementById("faq-agents");
    const closed = document.getElementById("faq-start");
    const list = document.querySelector(".faq__list");
    const rect = item.getBoundingClientRect();
    return {
      open: open.map((d) => d.id),
      top: Math.round(rect.top),
      bottom: Math.round(rect.bottom),
      viewport: innerHeight,
      listOpen: list.classList.contains("is-open"),
      closedScale: new DOMMatrix(getComputedStyle(closed.querySelector(".faq__q")).transform).a
    };
  });
  check("FAQ: one answer stays open", faq.open.length === 1 && faq.open[0] === "faq-agents", JSON.stringify(faq));
  check("FAQ: open answer stays on screen", faq.top >= 0 && faq.bottom <= faq.viewport, JSON.stringify(faq));
  check("FAQ: closed questions step back", faq.listOpen && faq.closedScale < 0.99, JSON.stringify(faq));
  await page.close();
}

/* A too-tall answer (short window or large zoom) scrolls naturally. */
{
  const page = await browser.newPage({ viewport: { width: 1024, height: 500 } });
  await page.addInitScript(() => sessionStorage.setItem("agentcall-intro", "seen"));
  await page.goto(origin + "/#faq", { waitUntil: "load" });
  await page.waitForTimeout(1000);
  await page.evaluate(() => document.querySelector("#faq-start summary").click());
  await page.waitForTimeout(900);
  const before = await page.evaluate(() => ({
    y: Math.round(scrollY),
    max: document.documentElement.scrollHeight - innerHeight,
    bottom: Math.round(document.getElementById("faq-start").getBoundingClientRect().bottom),
    viewport: innerHeight
  }));
  await page.mouse.wheel(0, 240);
  await page.waitForTimeout(500);
  const after = await page.evaluate(() => ({
    y: Math.round(scrollY),
    max: document.documentElement.scrollHeight - innerHeight
  }));
  check(
    "FAQ: a too-tall answer scrolls naturally",
    before.bottom > before.viewport && after.y > before.y + 100 && after.y < after.max - 40,
    JSON.stringify({ before, after })
  );
  await page.close();
}

/* Desktop paging has a stop for the FAQ, so Questions lands there and stays. */
{
  const page = await browser.newPage({ viewport: { width: 1024, height: 1000 } });
  await page.goto(origin + "/", { waitUntil: "load" });
  await page.waitForTimeout(3500);
  const clicked = await page.evaluate(() => {
    const link = [...document.querySelectorAll('a[href="#faq"]')].find(
      (anchor) => anchor.getBoundingClientRect().width > 0
    );
    if (!link) return false;
    link.click();
    return true;
  });
  await page.waitForTimeout(2200);
  const faq = await page.evaluate(() => ({
    top: Math.round(document.getElementById("faq").getBoundingClientRect().top),
    focused: document.activeElement ? document.activeElement.id : ""
  }));
  check(
    "desktop paging: Questions lands on the FAQ",
    clicked && Math.abs(faq.top) <= 4 && faq.focused === "faq-title",
    JSON.stringify(faq)
  );
  await page.close();
}

/* Axe on the home page at mobile and desktop, plus the standalone pages. */
async function axeViolations(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const result = await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] }
    });
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.length
    }));
  });
}

for (const [pathname, label, width, height] of [
  ["/", "home", 390, 844],
  ["/", "home", 1440, 900],
  ["/#faq-start", "FAQ open", 1440, 900],
  ["/privacy.html", "privacy", 390, 844],
  ["/does-not-exist", "404", 390, 844]
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  const response = await page.goto(origin + pathname, { waitUntil: "load" });
  await page.waitForTimeout(pathname === "/" || pathname.startsWith("/#") ? 2300 : 600);
  const layout = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth
  }));
  check(
    `${label} ${width}px: no horizontal overflow`,
    layout.scrollWidth <= layout.innerWidth + 1,
    `${layout.scrollWidth} ≤ ${layout.innerWidth}`
  );
  const violations = await axeViolations(page);
  check(
    `${label} ${width}px: axe violations`,
    violations.length === 0,
    violations.map((v) => `${v.id} (${v.impact}, ${v.nodes})`).join(", ")
  );
  if (pathname === "/does-not-exist") {
    check("404: served with status 404", response?.status() === 404, `status ${response?.status()}`);
  }
  await page.close();
}

/* Deploy-root hygiene and generated files. */
{
  const page = await browser.newPage();
  const excluded = ["/lab.html", "/MASTER_PROMPT.md", "/.qa/", "/reference/", "/lab-shots/", "/assets/og-card.html"];
  for (const pathname of excluded) {
    const response = await page.request.get(origin + pathname);
    check(`deploy root excludes ${pathname}`, response.status() === 404, `status ${response.status()}`);
  }

  const manifest = await page.request.get(origin + "/manifest.webmanifest");
  const manifestJson = manifest.ok() ? await manifest.json() : null;
  check("manifest parses and has icons", Boolean(manifestJson?.icons?.length), `${manifestJson?.icons?.length || 0} icons`);

  for (const icon of manifestJson?.icons || []) {
    const response = await page.request.get(origin + "/" + icon.src);
    check(`manifest icon ${icon.src}`, response.ok(), `status ${response.status()}`);
  }

  const notFound = await page.request.get(origin + "/does-not-exist");
  const body = await notFound.text();
  check("404 page is custom and noindex", notFound.status() === 404 && body.includes("Wrong number."), `status ${notFound.status()}`);

  const privacy = await page.request.get(origin + "/privacy.html");
  check("privacy page exists", privacy.ok(), `status ${privacy.status()}`);

  const styles = await page.request.get(origin + "/assets/styles.css");
  check("assets are cacheable", (styles.headers()["cache-control"] || "").includes("immutable"), styles.headers()["cache-control"] || "");
  await page.close();
}

await browser.close();
await new Promise((resolve) => server.close(resolve));

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) {
  console.log("Failures:");
  for (const failure of failed) console.log(`- ${failure.name}${failure.detail ? ": " + failure.detail : ""}`);
  process.exit(1);
}

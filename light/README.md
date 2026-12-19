# AgentCall website

Static, single-page site for AgentCall. No framework, no build step for local viewing.

## Local preview

Open `index.html` directly for layout and behaviour. Browsers block local font files over `file://`, so the display face falls back to Georgia; serve the folder for the intended typography and iframe behaviour:

```bash
npx serve .
```

## Deploy

The deploy root is `dist/`, not this folder. `light/` contains design references, QA tooling, and a lab page that must not ship.

From the repository root:

```bash
node scripts/build-site.mjs --site-url=https://your-domain.example
```

Then publish `dist/`. `netlify.toml` and `vercel.json` already run the same command and point at `dist/`. On Cloudflare Pages, set the build command to `node scripts/build-site.mjs` and the output directory to `dist`; `_headers` is picked up from the deploy root.

If `SITE_URL` is set, the build rewrites the canonical URL, `og:url`, the Open Graph and Twitter image URLs, the JSON-LD `url`, `robots.txt`, and generates `sitemap.xml`. Netlify and Vercel supply their production URL automatically (`URL` and `VERCEL_PROJECT_PRODUCTION_URL`). On any other host, set `SITE_URL` or pass `--site-url`. Without it, those URLs stay relative and social cards will not render correctly.

### What never ships

`dist/` is built from a whitelist. These are excluded by construction:

- `.qa/` (QA scripts and `node_modules`)
- `lab.html`, `MASTER_PROMPT.md`
- `reference/`, `modules/`, `agentcall-kit-v2/`, `agentcall-kit-v3/`, `lab-shots/`, `.shots/`
- `assets/og-card.html` (source for the social card)
- `light-backup/` (a sibling of this folder)
- `README.md`, `qa/`

Do not drag the `light/` folder into a host.

## Cache busting

Local asset links use a numeric `?v=` placeholder. The build replaces it with a short hash of every shipped asset and versions any unversioned local image reference, so assets under `/assets/` can be cached as immutable. You do not need to bump a version by hand before deploying. Bump the placeholder only when a normal `file://` reload keeps an old script — Chrome caches local assets aggressively.

## QA

Build first, then run the smoke test:

```bash
node scripts/build-site.mjs
cd light/qa
npm install
npm run smoke
```

The smoke test serves `dist/` when it exists (and falls back to `light/` otherwise, where the deploy-root checks will fail on purpose). It uses the locally installed Chrome. Set `CHROME_PATH` if Chrome is somewhere else. It checks console errors, horizontal overflow at 320-1920, anchor targets, splash behavior, mobile-menu focus and Escape, footer target sizes, the hero's ongoing phone screen, desktop paging to the FAQ, single-open FAQ answers that stay on screen, and axe violations on the home page at 390 and 1440 plus privacy and 404 at 390.

The older, longer exploratory scripts live in `.qa/` and are not required for a routine check.

## Notes

- `404.html` is self-contained and links to `/`, so it assumes the site is served from a domain root. If you deploy under a subpath, change that link.
- `_headers` targets Cloudflare Pages and Netlify-compatible hosts. `netlify.toml` and `vercel.json` carry the same policy.
- The CSP allows inline scripts and styles because the splash bootstrap, JSON-LD, and the `ui/` demo pages are inline. It still blocks remote scripts and framing by other origins.

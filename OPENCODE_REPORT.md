# Intro reload investigation — 2026-12-20

## Bottom line

The fix commit `a9518cb` is **not on `origin/main`**. The live site is still the old `881fdcc` build, which contains the `sessionStorage` "seen" flag. That exactly explains "intro only on the first open, not on reload."

Phase 0 step 1's stop condition was met, so no code changes were made and the later headed-browser reproduction steps were not run.

## Evidence

### 1. Git state: commit exists locally only

```text
$ git status --short --branch
## main...origin/main [ahead 1]

$ git log --oneline -2
a9518cb fix(site): replay intro on every full page load
881fdcc ci: add GitHub Pages deployment workflow

$ git ls-remote origin refs/heads/main
881fdcc12c55a19ab7f31216c1ca4e9dbb028153  refs/heads/main
```

The earlier push attempt was rejected by GitHub:

```text
remote: Permission to agentcall-app/agentcall-app.github.io.git denied to patil-shubham-dev.
fatal: unable to access 'https://github.com/agentcall-app/agentcall-app.github.io.git/': The requested URL returned error: 403
```

So `a9518cb` has never reached GitHub, and no deployment could have built it.

### 2. Live site is the old build

Fetched `https://agentcall-app.github.io/` and `https://agentcall-app.github.io/assets/site.js` at approximately 2026-12-20 06:10 UTC.

`index.html` response headers:

```text
HTTP 200
Cache-Control: max-age=600
ETag: "6b277055-be52"
Last-Modified: Sun, 20 Dec 2026 06:06:13 GMT
Age: 0
X-Cache: MISS
```

`site.js` response headers:

```text
HTTP 200
Cache-Control: max-age=600
ETag: "6b277055-c29a"
Last-Modified: Sun, 20 Dec 2026 06:06:13 GMT
Age: 0
X-Cache: MISS
```

Live HTML contains the old persistence logic:

```text
L18: try { seen = window.sessionStorage.getItem("agentcall-intro") === "seen"; } catch (err) {}
L25: try { window.sessionStorage.setItem("agentcall-intro", "seen"); } catch (err) {}
```

Live HTML asset version:

```text
L80:  <link rel="stylesheet" href="assets/styles.css?v=bfd61012">
L841: <script src="assets/site.js?v=bfd61012"></script>
```

Live `site.js` contains `syncIntroInert` but **no** `pageshow`/`persisted` replay handler, no `INTRO_MS`, and no `removeItem`.

GitHub Actions run #3 (`50589259959`) was a manual `workflow_dispatch` on `881fdcc`, completed successfully at 06:06:19 UTC. Its `Last-Modified` matches the live files. It redeployed the old commit.

### 3. Local commit contains the intended fix

Local `light/index.html` line 13:

```js
try { window.sessionStorage.removeItem("agentcall-intro"); } catch (err) {}
```

There is no `getItem`/`setItem` seen-flag logic. Local `light/assets/site.js` has the `pageshow` + `event.persisted` replay path. The local rebuilt `dist/` uses asset version `3798cf1a`, not the live `bfd61012`, confirming the live build is from different source.

## Hypothesis check

| Hypothesis | Result | Evidence |
| --- | --- | --- |
| (a) Early-dismiss input listeners close the intro instantly | Not tested | Stop condition met. Live old code skips on reload via the seen flag before any input listener matters. |
| (b) A cached old `index.html` or `site.js` is served | Not the root cause | Origin itself is old: `Age: 0`, `X-Cache: MISS`, and the response body contains the old code. A 10-minute cache could compound it, but a fresh fetch still gets old code. |
| (c) The "seen" decision still exists somewhere | **TRUE on live** | Live HTML lines 18 and 25 read/write `sessionStorage["agentcall-intro"] = "seen"`. |
| (d) Scroll restoration or hash causes the skip | Not tested | Stop condition met. |
| (e) Save-Data or reduced-motion fires wrongly | Not tested | Stop condition met. |

## Conclusion

No new source fix is justified by this evidence. The correct action is to get `a9518cb` deployed, which requires write access to `agentcall-app/agentcall-app.github.io` (the configured `patil-shubham-dev` credential gets HTTP 403). Until then, the live site will keep using the old first-visit-only behavior.

## Limits

- Live HTTP content and headers were tested (yes).
- Headed Chrome reload sequences, held-key/wheel input, and live browser runtime were **not** tested because the stop condition in Phase 0 step 1 was met.
- No code was changed; no new fix commit was created.

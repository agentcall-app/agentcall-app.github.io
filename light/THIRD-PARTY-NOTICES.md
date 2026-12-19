# Third-party notices

The AgentCall website ships the following third-party assets.

## GSAP

- Files: `assets/vendor/gsap.min.js`, `ScrollTrigger.min.js`, `Observer.min.js`, `MotionPathPlugin.min.js`, `DrawSVGPlugin.min.js`
- Version: 3.13.0
- License: GSAP Standard "No Charge" license — https://gsap.com/community/standard-license/
- Note: as of GSAP 3.13, all plugins, including DrawSVGPlugin and MotionPathPlugin, are free to use under the standard license.

## Typefaces

- **Instrument Serif** — SIL Open Font License 1.1. https://github.com/Instrument/instrument-serif
- **Geist** and **Geist Mono** — SIL Open Font License 1.1. https://github.com/vercel/geist-font
- **Inter** — SIL Open Font License 1.1. https://github.com/rsms/inter

The font files are embedded in `assets/fonts.css` as base64 data URIs so the site also works from `file://`. Inter is served as separate `.woff2` files to the `ui/` demo pages.

## Development-only

- **Playwright** (`playwright-core`) — Apache License 2.0. Used by `qa/` and `.qa/` only; not shipped.
- **axe-core** — Mozilla Public License 2.0. Used by `qa/` only; not shipped.

## AgentCall

The AgentCall name, mark, and site copy are part of the AgentCall project. The application source is MIT licensed: https://github.com/patil-shubham-dev/AgentCall

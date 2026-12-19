# Brand spec (verified from AgentCall-Branding-Assets)

Assets copied read-only into `assets/`:

| File | Source | Use |
|---|---|---|
| `assets/logo.svg` | `agentcall_logo_transparent.svg` (1024×1024) | nav mark, footer, favicon source |
| `assets/wordmark.svg` | `agentcall_wordmark.svg` (2104×560, cream text — for dark grounds) | not used in nav; site sets live type next to the mark |
| `assets/icon.png` | `agentcall_icon_1024.png` | app-icon/social preview, apple-touch-icon |

## Palette (sampled from the master artwork)

| Token | Value | Role |
|---|---|---|
| Cream | `#EFE9DF` | the mark's body; all primary type |
| Violet | `#7967DE` | the mark's two dots; the only accent |
| Ink | `#08070B` | site ground (matches icon tile, near-black with a violet cast) |

Derived, labelled as derived: `--violet-lt #A79BF2` (hover/links), `--live #4ADE9B`
(status only), `--amber #E8B15A` (priority only), `--paper #FAF9F7` / `--ink-ui #111111`
(the Android app's own light theme, used strictly inside phone mockups per
`docs/DESIGN.md`).

## Typography

Archivo (display) + Inter (body) + JetBrains Mono (data). JetBrains Mono matches the
app's `MonoBody/MonoLabel` voice; the display face is site-only, deliberately not the
app's Fraunces, so marketing and product don't blur together.

## Rules

- No gradients on violet, no glow beyond ring pulses.
- Status is always dot + word, never color alone.
- Cream type on ink only; the phone mockups are the only light surfaces on the page.
- Anything not in the repo (customers, benchmarks, uptime) is not to be invented.

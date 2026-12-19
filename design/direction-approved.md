# Direction decision

The huashu-design skill asks for three real directions and a user choice. In this
session the user delegated that gate explicitly:

> "make a story board first then decide what you can improve untill you are statisfied
> from it when you are statisfied start working on website"

and, on scope:

> "The unforgatable rule is down make changes in this main app folder also the app is in
> working by another agent so don't do anything that will make the working on the app
> difficult for other agent."

So: no changes inside `../AgentCall` (read-only analysis only), and this project lives
entirely in `AgentCall-Website/`.

Directions considered (full notes in `storyboard.md` §3): a call-log documentary, a
dark signaling instrument panel, and a warm-paper handoff. The build merges them —
instrument-panel frame, call-timeline spine, warm paper reserved for the phone UI —
which is the direction that best carries the product's actual thesis (machine on one
side, person on the other).

## Redesign selection — 2026-11-07

The three full drafts were reviewed side by side in `design-demos/thumbs.html`.
The user chose **03 / The Switchboard**.

- **Chosen:** bright paper grid, Archivo + Inter, a live handoff panel, a
  without/with comparison, one solid violet principle band, a four-step cord,
  a call-slip product view, and a trust ledger.
- **Why:** it best matches the "professional product by a big corporate company"
  brief, keeps the story legible without developer language, and gives the
  points of difference (the handoff and the call) a clear visual form.
- **Not chosen:** 01 The Handoff (warm editorial) and 02 The Signal (dark
  cinematic). Both remain in `design-demos/` for reference.
- **Implementation:** `index.html`, `assets/styles.css`, `assets/main.js`, and
  `assets/logo-ink.svg`. The previous site is preserved in
  `design/archive-v1/`.

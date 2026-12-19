# AgentCall — Website Storyboard

Built from the product truth in `../AgentCall` (README, PRODUCT.md, ARCHITECTURE.md,
MCP_API_SPEC.md, VERSION.md, ROADMAP.md, docs/DESIGN.md) and the official mark in
`../AgentCall-Branding-Assets`. Nothing in `AgentCall/` is modified by this project.

## 1. What the product actually is (extracted, not invented)

| Fact | Source | Used on site |
|---|---|---|
| AI agents reach a human by ringing a real phone call | README | Hero, Why, How |
| Open, AI-agnostic bridge — not an assistant, not a chatbot, not an MCP client | PRODUCT.md | Manifesto, nav positioning |
| "AI owns intelligence. AgentCall owns communication. Humans own decisions." | README | Pull quote |
| Agent interface: MCP server at `POST /mcp`, 6 tools, plus REST and WebSocket | MCP_API_SPEC.md | Tools section, Quickstart |
| Tools: `create_call`, `send_message`, `get_transcript`, `send_message_and_wait`, `complete_call`, `cancel_call` | MCP_API_SPEC.md | Tools grid |
| Call reasons: `clarification`, `approval`, `error`, `input_required`; priorities low→urgent | MCP_API_SPEC.md | Incoming call card |
| Owner-scoped calls: one AI identity cannot touch another's call | MCP_API_SPEC.md §4 | Trust section |
| Human side: Android 12+, Kotlin/Compose; answer / decline / later (5–60 min); quiet hours; transcript; quick replies | PRODUCT.md, docs/DESIGN.md | Human side |
| Speech is on-device (sherpa-onnx ASR + Piper TTS) — no cloud STT/TTS | README | Privacy |
| Self-hostable: Docker Compose, Caddy, coturn, PostgreSQL modes | README, ARCHITECTURE.md | Self-host |
| v1.0.0 "Solo Bridge", MIT, Node 20, single user, Android only, no iOS | VERSION.md | Meta strip, honest status |
| Roadmap: multi-device routing, provider isolation, multi-user auth, iOS | README, ROADMAP.md | Roadmap line |

Deliberately **not** used: testimonials, customer logos, latency/uptime numbers, user
counts, "trusted by" claims. None exist in the repo, so none appear.

## 2. The story (why → what → how → who it's for → prove it → try it)

1. **Hook** — an agent is blocked, and the phone rings. The product's single strongest
   moment is an incoming call about a real decision.
2. **Why** — the handoff is broken today: the agent waits, you poll dashboards, urgency
   gets buried under notifications. A call is the one notification that insists.
3. **How** — five timestamped beats along one real call, each paired with the actual
   MCP request/response that drives it.
4. **What you code against** — the six tools, treated as the technical spine, not a
   feature list. Plus the auth and rate-limit reality.
5. **The other half** — the phone: paper-warm call UI, on-device speech, quiet hours,
   decline/later templates, presence.
6. **Under the hood** — one process: MCP + REST + WebSocket + VoiceBridge + persistence.
7. **Control** — speech stays on device; keys are hashed; calls are owner-scoped;
   the human can decline, delay, or silence.
8. **Try it** — three commands to a ringing phone, with copyable blocks.
9. **Honest status** — what v1.0 is and is not. Credibility over marketing.

## 3. Three directions considered

**A. "Call log" documentary** — the whole page is a call timeline: mono timestamps in a
left rail, hairline stems, sections as events (`00:00 RING` … `00:38 DECISION`).
Editorial, restrained, extremely legible. Risk: static without the artifact.

**B. "Signal room" instrument panel** *(chosen)* — near-black ground, one violet accent
from the mark, cream type, oversized concentric rings, monospace telemetry and a live
incoming-call artifact in the hero. The page behaves like the product's own signaling
surface: corners, hairlines, status dots, waveform. Risk: could drift into dashboard
cosplay, so body copy stays editorial and generous.

**C. "Warm paper handoff"** — light cream site, phone mockups as the only dark objects,
call cards like printed forms. Beautiful, but it abandons the darkness of a ringing
phone at 2 a.m., which is the actual emotional setting.

**Decision (user delegated):** B as the frame, A's timeline as the spine of the "How it
works" section, C's warm paper preserved *inside* the phone mockups. So the dark site is
the network, and the bright rectangles are the human's device — the contrast carries the
product's whole thesis: machine on one side, person on the other.

## 4. Beats, and what each one must accomplish

| # | Section | Job | Signature element |
|---|---|---|---|
| 0 | Nav | Orient, offer GitHub + spec | wordmark + mono "v1.0.0" chip |
| 1 | Hero | Make the ringing undeniable | pulsing dial, live call card, transcript slip |
| 2 | Why | Name the broken handoff in three lines | three hairline columns |
| 3 | Manifesto | The positioning sentence, alone, huge | violet rule, no imagery |
| 4 | How | Prove the loop with real payloads | 5 timestamp tabs + JSON panel |
| 5 | Tools | The contract an engineer scans | 6 cards, mono signatures |
| 6 | Human side | Show the person's end | two paper phones, real controls |
| 7 | Architecture | One process, three doors | animated SVG/CSS flow |
| 8 | Control | Answer the "is this safe / private / mine" question | four short claims |
| 9 | Quickstart | Remove all friction | tabs of copyable config |
| 10 | Status | Be honest about scope | "is / isn't" two-column |
| 11 | Footer | Close the loop | mark + links |

## 5. Visual system

- Ground `#08070B`, panels `#12101A`, hairlines `rgba(239,233,223,.10)`.
- Brand cream `#EFE9DF` for type, violet `#7967DE` for the single accent, plus
  status-only mint/amber/red. No violet gradients.
- Display: Archivo 700, tight tracking, `clamp()` scale. Body: Inter. Data: JetBrains
  Mono — matching the app's mono voice for timers, hosts, tool names.
- Motif: concentric rings + thin line work; rings only where a call is ringing.
- Paper `#FAF9F7` / ink `#111` reserved for phone UI so the devices read as another world.
- No exclusive reliance on color for status: dot + word everywhere.

## 6. Motion

Ring pulse (2.2s, matching the app's `ringPulse`), waveform bars, dashed signal flow,
scroll reveals at 40ms stagger. All disabled under `prefers-reduced-motion`. No parallax
scroll-jacking, no cursor gimmicks.

## 7. Content risks handled

- Avoid "AI does everything for you" framing — the product exists so a *human decides*.
- Avoid implying iOS, multi-user, or managed SaaS maturity; v1.0 is one human, one phone.
- Say "self-hosted" and "MIT" where true; do not imply a paid tier.

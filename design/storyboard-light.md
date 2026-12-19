# AgentCall — Light Site Storyboard

**Status:** proposed, for approval before build  
**Date:** 2026-11-12  
**Scope:** a new light-theme marketing site, separate from the existing dark site  
**Working concept:** *The Human Line*  
**Visual source of truth for the product:** `../AgentCall/.ui-verify/redesign/topline-v2.html` (incoming call) and `ongoing-call.html` (ongoing call)  
**Animation sources in this folder:** `answer-call.html`, `ongoing-call.html`  
**Copy skill installed:** `copywriting` v2.3.5, `coreyhaines31/marketingskills`, MIT

This storyboard is a fresh narrative for a new light site. It does not revise
`design/storyboard.md` and it does not touch the existing dark `index.html`.
The old site stays exactly where it is. The new site will live in its own
`light/` folder so the two can be compared, deployed, or discarded separately.

---

## 0. The one-line brief

> Make a product story for people who do not write code. Show what AgentCall
> is, why a phone call is the right shape for the moment, and what it feels
> like to answer. Let the dark app UI be the bright object on a paper page.

The page has one job: after ten seconds, a visitor should be able to say
"AgentCall lets an AI agent call my phone when it needs a decision from me."
Everything else supports that sentence.

---

## 1. What AgentCall actually is

Extracted read-only from `../AgentCall`. Nothing in the app folder is modified.

| Fact | Source | Where it appears on the new site |
|---|---|---|
| AI agents can reach a human by ringing a real phone call | `README.md`, `PRODUCT.md` | Hero, 01 |
| AgentCall is an AI-agnostic communication bridge, not an assistant or chatbot | `PRODUCT.md` | Hero, 07 |
| The call screen shows who is calling and why, with answer, decline, and "Remind me" | `PRODUCT.md`, `.ui-verify/redesign/topline-v2.html` | 02 |
| Call-back options are 5, 15, or 60 minutes | `.ui-verify/redesign/topline-v2.html` | 02, 05 |
| During a call the person can speak or type, see a live transcript, mute, switch audio, repeat the last line, and end the call | `ongoing-call.html`, `PRODUCT.md` | 03 |
| A finished call shows its duration and can be replayed | `ongoing-call.html` | 04 |
| The home screen shows agent profiles with Online, Busy, or Offline presence | `HomeScreen.kt`, `PRODUCT.md` | 05 |
| Quiet hours make incoming rings silent in a chosen window | `SettingsScreen.kt`, `PRODUCT.md` | 05 |
| Decline and call-back-later messages can be edited | `SettingsScreen.kt`, `PRODUCT.md` | 05 |
| Speech recognition and spoken replies use the phone's built-in engine | `PRODUCT.md`, `SettingsScreen.kt` | 06 |
| Call records live on the phone and on the backend the user runs | `PRODUCT.md`, `ARCHITECTURE.md` | 06 |
| Open source under MIT | `LICENSE` | 06, footer |
| Works with MCP-capable tools such as Claude, ChatGPT, Gemini, Ollama, and OpenCode | `ARCHITECTURE.md`, `SettingsScreen.kt` | 07 |
| Current product scope is one person and one Android phone | `PRODUCT.md` | Footer |
| Android app, Kotlin and Compose | `build.gradle.kts`, `VERSION.md` | Hero microcopy, footer |

### What we will not claim

- No customers, testimonials, logos, benchmarks, uptime numbers, or ratings.
- No "works with every AI." The accurate phrase is "MCP-capable agents."
- No iOS, multi-user, team, or enterprise claims. v1.0 is one person, one phone.
- No "100% private," "end-to-end encrypted," or "your voice never leaves the
  phone." The app uses the device speech engine, and some device engines may
  process audio under their own settings.
- No specific Android version in marketing copy. `VERSION.md` says Android 12+
  while `build.gradle.kts` sets `minSdk 26`; the conflict is unresolved, so the
  site says "Android" and avoids a version number.
- No "free forever." The software is MIT-licensed; self-hosting has its own costs.

---

## 2. Audience and the one job

**Primary reader:** a founder, operator, or product lead putting AI to work in
a real business. They are not evaluating protocols. They are asking:

1. What is this?
2. Why would I let an AI call me?
3. Will it respect my time and my data?
4. Can I try it without handing my business to a vendor?

**Secondary reader:** the technically curious person who will click through to
GitHub. They need the facts to be accurate, but the page should not lead with
architecture.

**The one job of the page:** make the visitor understand the product and click
"Get AgentCall." The secondary path is "See a call happen," which keeps them on
the page long enough to understand the product before they leave for GitHub.

**The five-second test:** the hero must answer what it is, who it is for, and
why it matters before the visitor scrolls.

---

## 3. The concept: *The Human Line*

The page is a paper field. The phone is a dark window. The line is the call,
the connection, and the human side of the work.

The whole page follows **one call**, from the moment it rings to the moment the
work resumes. Then it zooms out to the things that make the call trustworthy:
control, privacy, and openness. The page ends in ink, like the phone screen,
with a final invitation to let the work reach you.

This is deliberately different from the old dark site:

| Old dark site | New light site |
|---|---|
| A signal room at night | A quiet desk in daylight |
| The page is dark; the phone is a light object inside it | The page is paper; the phone is the only dark object |
| A call timeline spine | One call, told in chapters |
| Technical proof near the hero | Product story first; technical facts in the footer and GitHub |
| The tone is instrument-panel | The tone is editorial and human |

**Why light works:** the app's call UI is near-black with violet AI accents and
warm human accents. On a dark page, that UI disappears into the background. On
warm paper, it becomes the focal point without needing glow, gradients, or
fake screenshots. The contrast is the design.

**What keeps it out of AI-slop territory:**

- No purple gradients, glass panels, floating orbs, or generic "AI" imagery.
- Real app UI, built in HTML and CSS, not a stock mockup.
- One accent color (violet), one dark object (the phone), one motion signature
  (the answer/decline loop).
- Editorial type, generous margins, and a visible grid.
- Specific, falsifiable copy. No invented proof.
- The page looks like a product monograph, not a startup landing page.

---

## 4. What the references taught us

Web search was unavailable in this session (HTTP 402), so the references below
were fetched directly. The lessons are structural, not visual imitation.

### Apple iPhone and AirPods Pro pages

Sources: `https://www.apple.com/iphone/`, `https://www.apple.com/airpods-pro/`

- **One promise per viewport.** The iPhone page gives each model a two-word
  promise ("Hello, hello.", "Pro further.") and one product image. The AirPods
  page opens with one sentence and one number.
- **A feature index before the deep sections.** "Get the highlights" lists six
  short benefits, then "Take a closer look" goes deeper. This lets a reader
  scan before committing to the story.
- **Short headline, specific subcopy.** The headline carries the emotion; the
  next line carries the fact. Example: "The world's best in-ear Active Noise
  Cancellation" followed by "Up to 2x more than AirPods Pro 2."
- **The object is the hero.** Huge whitespace, few competing elements, and a
  product shown at a scale that feels physical.
- **Numbers only when true.** Apple can use "2x" and "8 hours" because it has
  the evidence. We do not have benchmarks, so our specific facts are product
  facts: 5, 15, or 60 minutes; on-device speech; MIT; one person, one phone.

**What we borrow:** one idea per section, a feature index near the top, short
headlines, specific subcopy, a large product object, and progressive disclosure.

**What we reject:** the product-lineup grid (we have one product), video-heavy
heroes, and any statistic we cannot support.

### Linear

Source: `https://linear.app/`

- **The product UI is the hero.** Linear does not illustrate collaboration with
  abstract shapes; it shows the actual interface, with real issue titles and
  activity.
- **Labeled figures.** "Fig 0.1 Purpose-built", "Fig 0.2 Powered by agents",
  and "Fig 0.3 Designed for speed" turn the page into a guided tour.
- **Category-defining language.** "The product development system for teams and
  agents" tells the reader what shelf the product belongs on.
- **Proof after the product.** Customer quotes and team counts come after the
  reader understands the product, not before.

**What we borrow:** show the real call UI, use small labels to guide the eye,
and put the category sentence in the hero subhead. Keep proof for later, and
only use proof we actually have.

### Stripe

Source: `https://stripe.com/`

- **A category sentence above the fold.** "Financial infrastructure to grow
  your revenue" does a lot of work in one line.
- **Proof near the claim.** The payment volume, uptime, and subscription numbers
  sit directly under the category sentence.
- **Modules, not a feature dump.** Products are grouped by job, each with a
  clear next step.
- **One clear action.** "Start now" and "Contact sales" are the only competing
  paths in the hero.

**What we borrow:** the category sentence, one primary action, and a clear
next step for the technical reader. We replace Stripe's scale numbers with the
facts we can support: open source, self-hosted, Android, on-device speech.

### CXL, landing page optimization

Source: `https://cxl.com/blog/landing-page-best-practices/`

- **The first screen has to earn the rest.** Visitors often leave within 10 to
  20 seconds. The hero must be self-contained.
- **Clear value proposition above the fold:** what it is, who it is for, and why
  it beats the alternative, readable in five seconds.
- **One page, one goal.** A single call to action, with competing links reduced.
- **Proof near the claim.** Put the evidence next to the promise it supports.
- **Mobile CTA visible without zooming.** The nav CTA must work at 390px.

**What we borrow:** a self-contained hero, one primary goal, a visible mobile
CTA, and proof placed next to the claim. Our proof is the live phone UI and the
MIT license, not invented social proof.

### The synthesis

Apple gives us **discipline and scale**. Linear gives us **the product as the
hero**. Stripe gives us **the category sentence and the clear action**. CXL
gives us **the five-second test and the one-page goal**. The result is an
editorial product story with a live device, not an Apple clone and not another
dark AI landing page.

---

## 5. Page architecture at a glance

```
Nav
Hero .................... the ring
01 The pause ............ why the call exists
Quote ................... a notification asks; a call answers
02 The answer ........... who, why, and the choice
03 The conversation ..... speak or type, live transcript
04 The decision ......... the call ends, the work resumes
05 The control .......... quiet hours, presence, later
06 The trust ............ speech, records, open source
07 The open line ........ any compatible AI, one number
Footer .................. final CTA, ink bookend
```

**Rhythm:** paper, paper, paper-2 quote band, paper, paper, paper-2 control
band, paper, paper, ink footer. The dark phone appears in the hero, 02, 03, and
04. Sections 05 and 06 use small dark UI fragments and a line drawing, so the
phone stays the main object.

**Reading time:** about 2 minutes at a normal scroll. The page is long enough to
tell the story, short enough to finish.

---

## 6. The story, chapter by chapter

### Hero — The ring

**Purpose:** show the product's signature moment before explaining it. The
visitor sees a real incoming call and understands the shape of the product in
one glance.

**Copy**

- Eyebrow: `AgentCall · Android`
- Headline:

  > When the work needs a person,  
  > it calls one.

  Set "person" in Newsreader italic. The line break is intentional at desktop;
  at mobile it can break naturally.

- Subhead:

  > AgentCall is a direct line between AI agents and your phone. They call when
  > they need a decision. You answer, and the work keeps moving.

- Primary CTA: `Get AgentCall`
- Secondary CTA: `See a call happen` (anchor to 02)
- Microcopy: `Open source · Runs on your server · Built for Android`

**Visual**

- Left column (5/12): eyebrow, headline, subhead, CTAs, microcopy.
- Right column (7/12): the incoming-call phone, 390px wide at 1440, centered
  vertically. A 1px violet ring sits behind it at 1.25x the phone width, at 30%
  opacity. A soft elliptical shadow grounds the phone on the paper. No other
  decoration.
- The phone screen shows the real incoming-call UI:
  - Status bar: 9:41, signal, Wi-Fi, battery.
  - Timer: `0:42`.
  - Agent mark, name `Claude`, caption `AgentCall · AI voice call`.
  - Reason: `Friday delivery costs €180 more. Monday is standard. Which should I confirm?`
  - `Remind me` button.
  - Slider with `Decline` and `Answer`, thumb at rest.
- The phone is straight, not tilted. The object is calm; the animation supplies
  the life.
- Background: warm paper with a 2% grain overlay. A single hairline runs across
  the bottom of the hero, aligned to the grid.

**Motion**

- On load: the copy rises 12px and fades in over 600ms; the phone rises 24px
  and settles over 900ms; the violet ring draws over 1.2s. No bounce.
- The answer/decline loop starts after 1.2s and repeats every 6s:
  - 0–4%: rest.
  - 18–26%: thumb at the answer end, green fill, green ring, label hidden.
  - 36–42%: rest.
  - 56–64%: thumb at the decline end, red fill, red ring, icon rotated 135°,
    label hidden.
  - 74–100%: rest.
- The loop runs only while the phone is in view. `prefers-reduced-motion`
  shows the rest state with both labels visible and no animation.
- The phone does not pause on hover. The loop is slow and subtle enough to read
  through. If usability testing shows distraction, add a small "Pause" control
  in the caption, not on the phone.

**Layout notes**

- Hero min-height: `calc(100svh - 72px)` at desktop, with 96px top padding.
- The phone must be fully visible at 1440×900 and 390×844. At 900px height, the
  phone is 760px tall including the frame; the hero has 60px of breathing room
  above and below.
- At 980px, the hero stacks: copy first, phone below, centered. The phone is
  340px wide. At 520px, it is 300px wide.
- The hero CTA row wraps at 390px; the primary button goes full width, the
  secondary link sits below it.

**Alt text**

> Incoming AgentCall from Claude. The reason reads: Friday delivery costs €180
> more, Monday is standard, which should I confirm? The answer thumb slides
> right and the track turns green, then the decline thumb slides left and the
> track turns red.

**Why this copy works:** the headline makes the work the actor and the person
the destination. It is plain language, it passes the swap test (a notification
tool could not truthfully say "it calls one"), and it sets up the rest of the
page. The subhead defines the category in one sentence and states the outcome.

---

### 01 · The pause

**Purpose:** name the problem without jargon. The visitor should recognize the
gap between an agent doing work and an agent needing a person.

**Copy**

- Kicker: `01 · The pause`
- Headline:

  > The work stops at the question.

- Body:

  > AI agents can plan, write, book, check, and build. Then they reach something
  > only you can decide: a refund, a launch, a customer reply. Without a way to
  > reach you, the work waits. Or the agent guesses.

- Diagram labels: `Working` / `Needs you` / `Waiting`
- Caption:

  > The agent can keep working. The decision still needs you.

**Visual**

- A 7/12 diagram on the right, drawn in SVG and CSS:
  - A horizontal hairline runs from left to right.
  - Node 1: a small pulsing dot and the label `Working`.
  - Node 2: a violet ring with a phone glyph and the label `Needs you`.
  - Node 3: a dimmed bar and the label `Waiting`.
  - The line between node 2 and node 3 is dashed. The line before node 2 is
    solid.
- The diagram sits directly on the paper, no card. Labels are 11px mono,
  uppercase, muted.
- A small caption below the diagram in 13px Inter.

**Motion**

- On scroll into view: the solid line draws over 900ms, the `Working` dot
  pulses twice, the violet ring scales from 0.9 to 1 and holds. The dashed line
  and the `Waiting` node stay dim. No loop.
- Reduced motion: the final state appears immediately.

**Layout**

- 5/7 split: copy left, diagram right. At 980px, the diagram stacks below the
  copy and spans the full width. At 520px, the diagram becomes a vertical stack
  of three rows with a vertical hairline, so the labels stay legible.

**Why this copy works:** "The work stops at the question" is a concrete image,
not an abstraction. The body uses verbs a non-technical reader knows and names
three real decision types. The last two sentences state the cost without
exaggerating it.

---

### Quote band — the difference

**Purpose:** a breath between the problem and the product. One line, set large,
on a slightly darker paper band.

**Copy**

> A notification asks for attention.  
> A call asks for an answer.

Set in Newsreader italic, 48–64px, centered, max-width 18ch per line. No
attribution. A 1px hairline above and below the quote, aligned to the grid.

**Visual**

- Full-width `--paper-2` band, 120px top and bottom padding.
- A single violet dot before the first line, 6px, aligned to the baseline. This
  is the only accent in the band.
- No phone, no diagram. The quote is the visual.

**Motion**

- The two lines fade in with a 100ms stagger. No movement. Reduced motion shows
  them immediately.

**Why this copy works:** it explains the product's core insight in one
comparison. It is not a negation list and it does not name a competitor. It also
sets up the call screen that follows.

---

### 02 · The answer

**Purpose:** show that the call is not an interruption without context. The
person knows who is calling and why before they answer.

**Copy**

- Kicker: `02 · The answer`
- Headline:

  > Your phone rings. You know why.

- Body:

  > The call screen shows who is calling and what they need before you answer.
  > Slide right to answer. Slide left to decline. Or ask for a few more minutes.

- Callouts:
  - `01 / Who's calling` — The agent's name, mark, and presence.
  - `02 / Why they're calling` — The decision, in one line.
  - `03 / What you can do` — Answer, decline, or ask for 5, 15, or 60 minutes.
- Slider caption: `Slide right to answer. Slide left to decline.`

**Visual**

- A large phone crop on the right (7/12). The crop shows the top 60% of the
  incoming-call screen: status bar, timer, mark, `Claude`, caption, reason. The
  bottom edge fades into the paper with a mask, so the phone feels like an
  object emerging from the page.
- Below the crop, a full-width slider detail at 1:1 scale: a dark rounded
  track, `Decline` on the left, `Answer` on the right, the thumb at rest. This
  is a separate element, not a second phone.
- On the left, three callout rows with mono numbers, a title, and one sentence.
  Hairline separators between rows.
- The reason on the phone is the same supplier scenario as the hero, so the
  reader recognizes the call. The crop makes the text larger and easier to read
  than the hero phone.

**Motion**

- The phone crop fades in and rises 12px. The callout rows stagger 70ms.
- The slider detail has a gentle hover: the thumb nudges 4px toward answer and
  returns. This is a hint, not a loop. On touch, no hover state.
- No answer/decline loop here. The hero already carries the signature motion;
  repeating it would make the page feel like a carousel.

**Layout**

- 5/7 split: callouts left, phone crop right. The slider detail spans the full
  content width below, with 64px of space above and below.
- At 980px, the phone crop goes full width, the callouts become a 3-column row
  below it, and the slider detail follows.
- At 520px, the callouts stack, the slider detail stays full width, and the
  labels remain 13px.

**Alt text**

> The top of an incoming AgentCall screen from Claude. The reason reads: Friday
> delivery costs €180 more, Monday is standard, which should I confirm? Below,
> a close-up of the slide control with Decline on the left and Answer on the
> right.

**Why this copy works:** "You know why" is the benefit of the call screen in
three words. The body explains the interaction with verbs the reader already
knows from using a phone. The callouts turn the screen into an anatomy lesson
without sounding like documentation.

---

### 03 · The conversation

**Purpose:** show the human side of the call. This is the longest section and
the emotional center. The visitor should feel what it is like to talk to an
agent and see the conversation in front of them.

**Copy**

- Kicker: `03 · The conversation`
- Headline:

  > Talk it through. Or type it out.

- Body:

  > Answer in your own words. The agent hears you, replies, and shows the
  > conversation as it happens. If you can't talk, type instead. Mute the agent,
  > switch to speaker, or ask it to repeat the last line.

- Transcript:
  - Claude: `Friday delivery costs €180 more. Monday is standard. Which should I confirm?`
  - You: `Take Monday. We can wait.`
  - Claude: `Monday it is. I'll confirm the order and update the schedule.`
- Composer placeholder: `Message Claude`
- Controls: `Mute`, `Audio`, `More`, `End`
- Caption: `Live transcript. Speak or type. The call stays in one place.`

**Visual**

- A large phone on the right (7/12), 420px wide, bleeding 40px off the right
  edge of the content grid. The top of the phone aligns with the section
  headline. The screen shows the ongoing-call stage from
  `ongoing-call.html`:
  - Status bar.
  - Header: AgentCall mark, `Claude`, `AI speaking`, timer `1:24`.
  - Dithered voice field behind the header, soft and low-contrast.
  - Live transcript: previous line dim, current line bright, speaker label.
  - Composer hidden by default; the transcript carries the typed reply.
  - Controls: Mute, Audio, More, End.
- A small paper label floats at the bottom left of the phone:
  `Live transcript · Speak or type`. It is a paper chip with a hairline, not a
  dark card.
- The phone's dark screen is the only high-contrast area. The paper around it
  is empty except for the copy.

**Motion**

- The transcript cycles through the three lines every 4.5s. The previous line
  fades to 40% and lifts slightly; the current line fades in at full contrast.
  No typing effect, no cursor blink.
- The dithered voice field breathes over 3.2s: a subtle scale and opacity
  change, never a flash.
- The presence dot pulses over 2.4s, 1.0 to 0.45 opacity.
- All loops pause when the phone is offscreen. Reduced motion shows the full
  three-line transcript statically and stops the field and dot.
- The controls do not animate. They are part of the illustration, not a demo.

**Layout**

- 5/7 split: copy left, phone right. The phone's right edge is clipped by the
  viewport, which makes the section feel like a window into a live call.
- At 1200px, reduce the bleed to 16px. At 980px, center the phone and remove the
  bleed. At 520px, the phone is 300px wide and the transcript text is 13px.
- The section is taller than the others: 900px at desktop, with the phone
  extending below the copy. This gives the conversation room to breathe.

**Alt text**

> An ongoing AgentCall with Claude. The live transcript reads: Friday delivery
> costs €180 more, Monday is standard, which should I confirm? You reply: Take
> Monday, we can wait. Claude answers: Monday it is, I'll confirm the order and
> update the schedule. The screen shows Mute, Audio, More, and End controls.

**Why this copy works:** the headline gives the reader two modes in four words.
The body explains the interaction without naming a single protocol. The
transcript is a complete decision in three lines, so the reader sees the product
working rather than reading a feature list.

**Build note:** port the stage from `ongoing-call.html`; do not iframe the
85KB study page. Keep the phone frame, header, voice field, transcript,
composer, controls, and ended state. Remove the study chrome, QA panels, sheets,
and controls that are not part of the marketing story. The app's dark tokens
stay exact.

---

### 04 · The decision

**Purpose:** close the loop. The call is not the outcome; the outcome is the
work continuing. This section answers the reader's unspoken question: "So what
happens after I answer?"

**Copy**

- Kicker: `04 · The decision`
- Headline:

  > You decide. The work moves.

- Body:

  > Say yes. Say no. Ask for another option. The agent takes your answer and
  > continues. The call ends with a record you can replay.

- Outcome card:
  - `Decision` — `Monday delivery · Standard price`
  - `Agent` — `Claude · resumed`
  - `Record` — `Call ended · 1:24 · Transcript saved`
- Phone ended state: `Call ended`, `Duration 1:24`, `Replay`

**Visual**

- A 5/7 split: left phone (320px) showing the ended state, right outcome card.
- The phone is tilted -2 degrees and has a softer shadow than the hero. The
  call is over; the object can relax. The screen is dim, with `Call ended` in
  the center, the duration below it, and a `Replay` button.
- The outcome card is `--paper-3` with a 1px hairline, 24px radius, 32px
  padding. It has a small violet `resumed` dot at the top. Three rows, each with
  a mono label and a 17px value. Hairline separators.
- A 1px violet line runs from the phone's top right to the card's left edge,
  with a 4px dot at each end. It is a diagram of continuity, not decoration. On
  mobile, the line becomes vertical or is hidden.
- Behind the card, a very light paper-2 rectangle offset 12px down and right,
  like a second sheet. This gives the card physical depth without a heavy
  shadow.

**Motion**

- The phone fades in first. The connecting line draws over 600ms. The card rows
  fade in with a 70ms stagger. The violet dot pulses once. No loop.
- Reduced motion: all elements appear in their final state.

**Layout**

- At 980px, the phone and card stack: phone first, card below, connecting line
  hidden.
- At 520px, the card's rows stack label over value; the phone is 280px wide.

**Alt text**

> A call-ended screen showing a duration of 1:24 and a Replay button. Beside it,
> a decision record: Monday delivery at the standard price, Claude resumed, and
> the transcript saved.

**Why this copy works:** "You decide. The work moves." is the product's promise
in six words. The body answers the practical question with three short
sentences. The outcome card makes the result concrete without showing code or
logs.

---

### Quote band — the handoff

**Purpose:** a second breath, after the call has ended. This is the emotional
close of the call story before the page zooms out to control and trust.

**Copy**

> The call ends.  
> The work doesn't.

Set in Newsreader italic, 48–64px, centered, on paper. No band, no rule. Just
type and whitespace. A single violet dot after the second line.

**Motion**

- The two lines fade in with a 100ms stagger. No movement.

**Why this copy works:** it is short, true, and completes the arc. It also
sets up the control section: if the work continues, the phone should not ring
at the wrong time.

---

### 05 · The control

**Purpose:** answer the reader's objection about being interrupted. The product
is not a firehose of calls; the person sets the terms.

**Copy**

- Kicker: `05 · The control`
- Headline:

  > The phone rings on your terms.

- Body:

  > Set quiet hours. See which agents are online. Decline with a message that
  > tells the agent when to try again. Take the call now, later, or not at all.

- Cards:
  - `Quiet hours` — `22:00 – 07:00` — `Rings silent.`
  - `Presence` — `Claude Online`, `ChatGPT Busy`, `OpenCode Offline`
  - `Later` — `5 min`, `15 min`, `1 hour`
- Closing line:

  > You are always one tap from silence.

**Visual**

- A full-width `--paper-2` band with a 3-column grid of `--paper-3` cards.
- Each card has a 1px hairline, 20px radius, 28px padding, and a small dark UI
  fragment at the top:
  1. A dark toggle pill with a moon icon, switched on.
  2. A dark presence list with three rows and status dots.
  3. A dark bottom-sheet crop with `Remind me` and three pills.
- The dark fragments are 100% width and 120–150px tall. They are not full
  phones, so the main phone stays the hero.
- The card copy sits below the fragment: a 13px mono label, a 20px title, and a
  15px sentence.
- The closing line sits below the grid, right-aligned, in Newsreader italic,
  28px. A 24px violet hairline runs to its left.

**Motion**

- On scroll: the cards fade in with a 90ms stagger. The quiet-hours toggle
  switches on once. The presence dots breathe slowly. The remind pills stagger
  in. No loops after the initial reveal, except the presence dots at a very low
  amplitude.
- Reduced motion: all final states, no dot animation.

**Layout**

- 3 columns at 1200px, 2 columns at 980px, 1 column at 520px.
- The dark fragments keep their aspect ratio; the text below never overlaps.

**Why this copy works:** "On your terms" is the promise, and the body lists
four concrete controls. The cards show the controls instead of describing them
in the abstract. The closing line is the emotional takeaway: the product
respects the person's attention.

---

### 06 · The trust

**Purpose:** answer the privacy and ownership objection without making a
technical argument. The reader should feel that the product is honest about
where things live.

**Copy**

- Kicker: `06 · The trust`
- Headline:

  > Your voice stays close.

- Body:

  > Speech recognition and spoken replies run on your phone. AgentCall doesn't
  > use a cloud speech service. Call records stay on your phone and the server
  > you run. The code is open source under MIT.

- Receipt rows:
  - `Speech` — `Your phone's built-in engine` — `On device`
  - `Call records` — `Your phone and your server` — `Yours`
  - `Source` — `MIT licensed` — `Open`
- Footnote:

  > Your phone maker's speech engine may process audio under its own settings.

**Visual**

- A two-column section: copy left (5/12), a privacy receipt card right (6/12).
- The receipt card is `--paper-3`, 1px hairline, 24px radius, 32px padding.
  At the top, a small SVG line drawing: a phone outline and a server outline
  connected by a solid line, with a violet dot on the phone. No cloud, no
  crossed-out icon. The absence is the point.
- Below the drawing, three rows with mono labels and 17px values. A small `MIT`
  stamp in the bottom right, rotated -6 degrees, violet outline, 1px.
- The card sits on a paper-2 offset rectangle, like a document on a desk.
- A thin vertical violet line runs from the copy column to the card, aligned
  with the `Speech` row. It is 1px and 30% opacity.

**Motion**

- The drawing's connecting line draws over 700ms. The rows fade in with a 70ms
  stagger. The stamp fades in last. No loop.
- Reduced motion: final state immediately.

**Layout**

- At 980px, the copy stacks above the card; the card goes full width.
- At 520px, the card's rows stack label over value; the stamp stays but is
  smaller.

**Why this copy works:** "Your voice stays close" is warm and cautious. The body
makes three specific claims, each of which is supported by the app's docs. The
footnote is the honesty move: it admits the device engine's own behavior
instead of pretending the phone is a sealed box.

**Claim note:** the copy says AgentCall does not use a cloud speech service. It
does not say the audio never leaves the phone. That distinction is deliberate
and must survive editing.

---

### 07 · The open line

**Purpose:** widen the product from one example to the reader's own tools. Then
hand them the final CTA.

**Copy**

- Kicker: `07 · The open line`
- Headline:

  > The AI you use can call. You choose who gets the number.

- Body:

  > AgentCall works with the AI tools you already use, including Claude,
  > ChatGPT, Gemini, Ollama, and OpenCode. Add an agent, give it a name, and
  > decide when it can reach you.
- Note: `Examples, not endorsements.`

**Visual**

- A 6/6 split: copy left, agent chips right.
- The chips are `--paper-3` pills with a 1px hairline, 999px radius, 16px
  padding, and a status dot. They are text only, no logos:
  `Claude · Online`, `ChatGPT · Busy`, `Gemini · Online`, `Ollama · Offline`,
  `OpenCode · Online`.
- The chips are arranged like a contact list, two columns on desktop, one
  column on mobile. A small `Your agents` mono label sits above them.
- The note sits below the chips in 12px muted text.
- No phone in this section. The reader has seen enough of the device; this is
  about their tools.

**Motion**

- The chips fade in with an 80ms stagger. The status dots breathe at a low
  amplitude. No loop after the reveal.
- Reduced motion: final state.

**Layout**

- At 980px, the copy stacks above the chips. At 520px, the chips are one column.

**Why this copy works:** it makes the product's agnosticism concrete without
naming a protocol. The second sentence gives the reader a sense of control:
add an agent, name it, decide when it can reach you. The note keeps the brand
references honest.

---

### Footer — the back cover

**Purpose:** end the story in ink, repeat the CTA, and give the reader the
practical links. The dark footer bookends the dark phone.

**Copy**

- Wordmark: the existing cream `wordmark.svg` at 180px wide.
- Headline:

  > Give the work a way to reach you.

- Body:

  > AgentCall is open source and runs on Android. Set it up on your phone,
  > connect your server, add an agent, and let it call you.

- Primary CTA: `Get AgentCall` (paper button, ink text)
- Secondary CTA: `Read the setup guide` (cream link)
- Microcopy: `MIT licensed · Android · One person, one phone`
- Footer columns:
  - `The call` — The pause, The answer, The conversation, The decision
  - `Product` — Control, Privacy, Open source, License
  - `Get started` — Get AgentCall, Setup guide, GitHub
- Bottom line:

  > A communication bridge between AI and humans.

  > © 2026 AgentCall. Open source under MIT.

  > Example agent shown: Claude. Names are examples, not endorsements.

**Visual**

- Full-width `--ink` band, 120px top and 48px bottom padding.
- Cream type. The wordmark sits at the top left. The headline is Newsreader,
  56–72px, cream. The body is cream at 70% opacity, max-width 52ch.
- The primary button is paper with ink text. The secondary link is cream with a
  1px underline.
- A 1px violet hairline runs across the top of the footer at 40% opacity. This
  is the only violet in the footer.
- The footer columns use 12px mono labels and 14px Inter links. Hairline
  separators between the top and bottom blocks.
- No phone, no illustration. The footer is a flat ink field.

**Motion**

- The footer content fades in on scroll. No movement. The final CTA button has
  the same hover as the other buttons: 1px lift and a slight darkening.

**Layout**

- At 980px, the CTA block stacks above the columns. At 520px, the columns stack
  into a single list; the wordmark is 140px; the headline is 40px.

**Why this copy works:** "Give the work a way to reach you" echoes the hero
without repeating it. The body gives the reader the three-step shape of setup
without turning the footer into documentation. The microcopy sets the scope
honestly.

---

## 7. Copy deck

This is the final copy in one place. Use it as the source of truth during build.
Do not rewrite lines in the HTML without updating this deck.

### Navigation

- Links: `The call`, `Control`, `Privacy`, `Open source`
- CTA: `Get AgentCall`
- Mobile menu label: `Menu`
- Skip link: `Skip to content`

### Hero

- Eyebrow: `AgentCall · Android`
- H1: `When the work needs a person, it calls one.`
- Subhead: `AgentCall is a direct line between AI agents and your phone. They call when they need a decision. You answer, and the work keeps moving.`
- Primary CTA: `Get AgentCall`
- Secondary CTA: `See a call happen`
- Microcopy: `Open source · Runs on your server · Built for Android`

### 01

- Kicker: `01 · The pause`
- H2: `The work stops at the question.`
- Body: `AI agents can plan, write, book, check, and build. Then they reach something only you can decide: a refund, a launch, a customer reply. Without a way to reach you, the work waits. Or the agent guesses.`
- Diagram labels: `Working`, `Needs you`, `Waiting`
- Caption: `The agent can keep working. The decision still needs you.`

### Quote

- `A notification asks for attention. A call asks for an answer.`

### 02

- Kicker: `02 · The answer`
- H2: `Your phone rings. You know why.`
- Body: `The call screen shows who is calling and what they need before you answer. Slide right to answer. Slide left to decline. Or ask for a few more minutes.`
- Callout 01: `Who's calling` / `The agent's name, mark, and presence.`
- Callout 02: `Why they're calling` / `The decision, in one line.`
- Callout 03: `What you can do` / `Answer, decline, or ask for 5, 15, or 60 minutes.`
- Slider caption: `Slide right to answer. Slide left to decline.`

### 03

- Kicker: `03 · The conversation`
- H2: `Talk it through. Or type it out.`
- Body: `Answer in your own words. The agent hears you, replies, and shows the conversation as it happens. If you can't talk, type instead. Mute the agent, switch to speaker, or ask it to repeat the last line.`
- Transcript line 1: `Friday delivery costs €180 more. Monday is standard. Which should I confirm?`
- Transcript line 2: `Take Monday. We can wait.`
- Transcript line 3: `Monday it is. I'll confirm the order and update the schedule.`
- Composer: `Message Claude`
- Controls: `Mute`, `Audio`, `More`, `End`
- Caption: `Live transcript. Speak or type. The call stays in one place.`

### 04

- Kicker: `04 · The decision`
- H2: `You decide. The work moves.`
- Body: `Say yes. Say no. Ask for another option. The agent takes your answer and continues. The call ends with a record you can replay.`
- Outcome rows: `Decision` / `Monday delivery · Standard price`; `Agent` / `Claude · resumed`; `Record` / `Call ended · 1:24 · Transcript saved`
- Phone ended state: `Call ended`, `Duration 1:24`, `Replay`

### Quote

- `The call ends. The work doesn't.`

### 05

- Kicker: `05 · The control`
- H2: `The phone rings on your terms.`
- Body: `Set quiet hours. See which agents are online. Decline with a message that tells the agent when to try again. Take the call now, later, or not at all.`
- Card 1: `Quiet hours` / `22:00 – 07:00` / `Rings silent.`
- Card 2: `Presence` / `Claude Online` / `ChatGPT Busy` / `OpenCode Offline`
- Card 3: `Later` / `5 min` / `15 min` / `1 hour`
- Closing line: `You are always one tap from silence.`

### 06

- Kicker: `06 · The trust`
- H2: `Your voice stays close.`
- Body: `Speech recognition and spoken replies run on your phone. AgentCall doesn't use a cloud speech service. Call records stay on your phone and the server you run. The code is open source under MIT.`
- Receipt rows: `Speech` / `Your phone's built-in engine` / `On device`; `Call records` / `Your phone and your server` / `Yours`; `Source` / `MIT licensed` / `Open`
- Footnote: `Your phone maker's speech engine may process audio under its own settings.`

### 07

- Kicker: `07 · The open line`
- H2: `The AI you use can call. You choose who gets the number.`
- Body: `AgentCall works with the AI tools you already use, including Claude, ChatGPT, Gemini, Ollama, and OpenCode. Add an agent, give it a name, and decide when it can reach you.`
- Note: `Examples, not endorsements.`
- Chips: `Claude · Online`, `ChatGPT · Busy`, `Gemini · Online`, `Ollama · Offline`, `OpenCode · Online`

### Footer

- H2: `Give the work a way to reach you.`
- Body: `AgentCall is open source and runs on Android. Set it up on your phone, connect your server, add an agent, and let it call you.`
- Primary CTA: `Get AgentCall`
- Secondary CTA: `Read the setup guide`
- Microcopy: `MIT licensed · Android · One person, one phone`
- Columns: `The call` / `The pause`, `The answer`, `The conversation`, `The decision`; `Product` / `Control`, `Privacy`, `Open source`, `License`; `Get started` / `Get AgentCall`, `Setup guide`, `GitHub`
- Bottom line: `A communication bridge between AI and humans.`
- Copyright: `© 2026 AgentCall. Open source under MIT.`
- Disclaimer: `Example agent shown: Claude. Names are examples, not endorsements.`

### Meta

- Title: `AgentCall — When the work needs a person, it calls one.`
- Description: `AgentCall gives AI agents a direct line to your phone. They call when they need a decision. You answer, and the work keeps moving. Open source for Android.`
- OG title: `AgentCall — When the work needs a person, it calls one.`
- OG description: `A direct line between AI agents and your phone. Open source, self-hosted, built for Android.`
- Theme color: `#F4F0E8`
- Favicon: `assets/logo.svg`
- Canonical: omit until a production domain is confirmed.

### Headline alternatives, for the record

- A (selected): `When the work needs a person, it calls one.` The work is the
  actor; the person is the destination; the product is the verb.
- B: `The work can reach you now.` Shorter, but it loses the phone call and the
  human decision.
- C: `AI has a question. Your phone rings.` A clear scene, but it narrows the
  product to questions and makes the AI the subject.

### CTA alternatives, for the record

- A (selected): `Get AgentCall`. Action plus the product; it matches the GitHub
  destination.
- B: `Put AgentCall on your phone`. More concrete, but longer and more
  instructional than the hero needs.
- C: `Start with a call`. A nice narrative fit, but it sounds like a demo rather
  than a download.

### Copy rules used

- No exclamation points.
- No em dashes in headlines, subheads, CTAs, or short copy.
- No "it's not X, it's Y," "not just X," or negation lists.
- No "seamless," "robust," "powerful," "unlock," "streamline," "revolutionary,"
  "game-changing," "supercharge," "AI-powered," "next-generation," "reimagine,"
  or "say goodbye."
- One idea per section. One fragment per section at most.
- Every claim is supportable from the app's docs or code. If a claim is not
  supportable, it does not ship.
- Read every sentence over 20 words aloud during the copy edit. Split it if it
  runs out of breath.

---

## 8. Visual system

### 8.1 Palette

The page is paper, ink, and one violet signal. The app's green and red live
only inside the phone UI. The footer is the only full ink band.

| Token | Value | Role |
|---|---|---|
| `--paper` | `#F4F0E8` | page ground, warm and slightly aged |
| `--paper-2` | `#EDE7DC` | alternate band, quote and control sections |
| `--paper-3` | `#FBF9F4` | cards, receipts, raised paper |
| `--ink` | `#17141A` | primary type, footer ground |
| `--ink-2` | `#3D3842` | strong secondary type |
| `--muted` | `#6B6570` | body secondary, captions |
| `--line` | `#D8D1C4` | hairlines, dividers |
| `--line-strong` | `#C4BBAA` | card borders on paper-3 |
| `--violet` | `#7967DE` | brand accent, graphics, ring behind phone |
| `--violet-deep` | `#5546B8` | links, focus rings, small text on paper |
| `--violet-wash` | `#E8E4F8` | rare tint, hover fill |
| `--green` | `#2E8F68` | answer, inside phone only |
| `--red` | `#B94046` | decline, inside phone only |
| `--phone-bg` | `#100E18` | phone screen ground |
| `--phone-surface` | `#17141F` | phone cards and track |
| `--phone-text` | `#F4F0E6` | phone primary type |
| `--phone-muted` | `#A7A2B2` | phone secondary type |
| `--phone-green` | `#4FD1A1` | answer fill and ring |
| `--phone-red` | `#FF6B6B` | decline fill and ring |

**Contrast notes:** `--ink` on `--paper` is roughly 13:1. `--muted` on `--paper`
is roughly 4.9:1. `--violet-deep` on `--paper` is roughly 6.3:1. `--violet` on
`--paper` is roughly 3.7:1, so it is used for graphics and large text only, not
body copy. The phone's cream text on near-black is high contrast; the muted
phone text is for secondary labels only.

**Rules**

- No gradients on the page. The phone screen may use the app's own subtle
  surface treatments.
- No glows. The only ring is the 1px violet circle behind the hero phone and
  the phone's own answer/decline ring.
- No color-only status. Every dot has a word next to it.
- The answer green and decline red never appear outside the phone UI.
- The footer is the only full ink band. Cards are paper, not dark.

### 8.2 Typography

| Role | Face | Weight | Size | Notes |
|---|---|---|---|---|
| Display | Newsreader | 300–400 | `clamp(3.2rem, 7vw, 6.5rem)` | H1, line-height 0.98, tracking -0.03em |
| Section display | Newsreader | 300–400 | `clamp(2.4rem, 4.5vw, 4.2rem)` | H2, line-height 1.02, tracking -0.02em |
| Pull quote | Newsreader italic | 300 | `clamp(1.8rem, 3.4vw, 3rem)` | line-height 1.15, max-width 20ch |
| Body | Inter | 400 | `1.0625rem` / 1.65 | max-width 58ch |
| Lead | Inter | 400 | `1.25rem` / 1.55 | hero subhead, max-width 52ch |
| UI / nav | Inter | 500–600 | `0.875rem`–`0.9375rem` | buttons, links |
| Kicker / data | JetBrains Mono | 400–500 | `0.6875rem`–`0.75rem` | uppercase, tracking 0.12em |
| Caption | Inter | 400 | `0.8125rem` / 1.5 | muted |

**Pairing rationale:** Newsreader gives the page a human, editorial voice that
contrasts with the dark product UI. Inter keeps the body neutral and legible.
JetBrains Mono echoes the app's data labels and gives the kickers a precise,
instrument-like feel without turning the page into a terminal. The old site
uses Instrument Serif and Instrument Sans; Newsreader and Inter make the new
site feel like a different publication, not a re-skin.

**Type rules**

- H1 uses one italic word, "person." No other H1 italics.
- H2s stay roman. Italic is reserved for pull quotes and the H1.
- Body copy never uses all caps. Mono labels do.
- No text shadows, no gradient text, no outlined type.
- Links are underlined, not colored-only. The underline is 1px, offset 4px,
  `--violet-deep` on paper, cream on ink.

### 8.3 Grid and spacing

- Max content width: 1240px.
- 12 columns, 24px gutter, side padding `clamp(20px, 5vw, 64px)`.
- Base spacing unit: 8px.
- Section padding: `clamp(96px, 12vw, 180px)` top and bottom.
- Section heading block max-width: 720px.
- Body max-width: 58ch. Lead max-width: 52ch.
- Asymmetric splits: 5/7 for copy and visual, 6/6 for the open line, 5/7 for
  the trust section.
- Hairlines are 1px, `--line`, and align to the grid. They are functional, not
  decorative.
- Cards use 20–24px radii. Buttons use 999px. The phone uses 44px outer radius
  and 36px screen radius.

### 8.4 Surfaces and depth

- The page is flat paper. Depth comes from the phone's shadow and the offset
  paper rectangles behind cards, not from drop shadows on every element.
- Phone shadow: `0 40px 80px -30px rgba(23,20,26,.35), 0 12px 24px -12px rgba(23,20,26,.18)`.
- A soft elliptical shadow under the phone: `radial-gradient(ellipse, rgba(23,20,26,.18), transparent 70%)`,
  blurred and placed at the base. This is a functional ground shadow, not a
  decorative gradient.
- Cards: 1px `--line-strong` border, `--paper-3` fill, no shadow. The offset
  paper-2 rectangle behind the card provides the physicality.
- Buttons: primary ink fill, paper text, 999px radius, 14px 22px padding.
  Secondary: transparent, 1px `--line-strong`, ink text. Hover: 1px lift,
  background shifts to `--paper-3` or `--ink-2`.
- Focus: 2px `--violet-deep` outline, 3px offset on paper; 2px `--phone-text`
  on ink.

### 8.5 Iconography

- Site icons: 1.5px stroke, 24px grid, round caps and joins. Inline SVG only.
- Phone UI icons: the app's filled Material-style icons, copied from the
  prototypes. Do not redraw them in the site's line style; the phone should
  look like the app, not like the marketing page.
- Icon set: arrow-down, arrow-right, phone, phone-off, check, moon, mic,
  keyboard, speaker, clock, shield, github, android, menu, close.
- No icon fonts. No emoji as icons. No decorative icon rows.

### 8.6 Phone art direction

- The phone is a dark Android device, not an iPhone. Use a subtle punch-hole
  camera at the top center and Android-style status icons.
- Frame: 390px wide at desktop, 44px outer radius, 3px bezel, 1px outer
  highlight. Screen: 360px logical width, 36px radius, near-black `#100E18`.
- The phone is built in HTML and CSS, not an image. Text stays crisp, the
  animation stays smooth, and the same markup can be reused for the incoming,
  ongoing, and ended states.
- The phone's dark tokens are the app's tokens, not site tokens. Do not warm
  the phone's black or tint its cream. The contrast between the warm paper and
  the cool near-black is the point.
- The phone appears in four states:
  1. Hero: incoming call, full phone, answer/decline loop.
  2. 02: incoming call, top crop, static.
  3. 03: ongoing call, full phone, transcript loop.
  4. 04: call ended, smaller phone, static.
- Do not show the phone in sections 05, 06, or 07. The small dark fragments in
  05 are enough.

### 8.7 Paper grain

- A 2% opacity SVG noise overlay on the body, `position: fixed`, `pointer-events: none`.
- The grain must not sit above text; use a pseudo-element with `z-index: 0` and
  keep content at `z-index: 1`.
- The grain is subtle enough to disappear on low-quality screens. It is a
  texture, not a filter.

---

## 9. Motion system

### 9.1 Tokens

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(.16, 1, .3, 1)` | reveals, phone rise, call loop |
| `--ease-soft` | `cubic-bezier(.22, .61, .36, 1)` | hover, small transitions |
| `--dur-hover` | `180ms` | buttons, links |
| `--dur-reveal` | `600ms` | section reveals |
| `--dur-hero` | `900ms` | phone rise |
| `--dur-call` | `6000ms` | answer/decline loop |
| `--stagger` | `70ms` | list and card reveals |

### 9.2 Signature loop: answer and decline

Port the existing loop from `answer-call.html` and `assets/styles.css` exactly.
Do not retime it.

- 6s duration, 1.2s delay, infinite.
- 0–4%: rest.
- 18–26%: answer end. Thumb at `translateX(var(--call-travel))`, fill green,
  ring green, answer label hidden.
- 36–42%: rest.
- 56–64%: decline end. Thumb at `translateX(calc(var(--call-travel) * -1))`,
  fill red, ring red, icon rotated 135°, decline label hidden.
- 74–100%: rest.
- The thumb tint interpolates over the travel, not at the ends.
- The icon rotates gradually with the decline drag.
- The ring uses two concentric shadows: an inner hairline and a faint outer
  tint. The outer grey ring stays neutral.
- The loop runs only when the phone is in view. Use `IntersectionObserver` to
  add `is-live`.
- Reduced motion: no loop, rest state, both labels visible, thumb neutral.

### 9.3 Ongoing call

- Transcript lines crossfade every 4.5s. The previous line dims to 40% and
  lifts 4px; the current line fades in at full contrast. No typing effect.
- Voice field: a slow 3.2s breathe, scale 1 to 1.03 and opacity 0.85 to 1.0.
  Use the prototype's canvas field, not a generic blob.
- Presence dot: 2.4s pulse, opacity 1.0 to 0.45.
- Pause all loops when the phone is offscreen.
- Reduced motion: show the full three-line transcript statically; stop the
  field and dot.

### 9.4 Reveals

- Sections: opacity 0 to 1, translateY 18px to 0, 600ms `--ease-out`, once,
  threshold 0.15.
- Cards and chips: same, with `--stagger`.
- Hero: copy rises 12px over 600ms; phone rises 24px over 900ms; violet ring
  draws over 1.2s.
- No parallax. No scroll-jacking. No cursor effects. No auto-playing video.
- All reveals are additive: the final state is the default for no-JS and
  reduced motion. Use a `.js` class on the root to enable the initial hidden
  state, so the page is readable if JS fails.

### 9.5 What not to animate

- The nav. It can change background on scroll, but it should not slide.
- The footer. It can fade in once.
- The phone frame itself. Only the screen content moves.
- The page background. No gradient shifts, no floating shapes.
- The text. No letter-by-letter reveals, no typewriter effects.

---

## 10. Responsive behavior

### Breakpoints

| Breakpoint | Layout |
|---|---|
| ≥1200px | Full 12-column grid, 5/7 splits, phone 390px |
| 980–1199px | 6/6 splits, phone 360px, reduced bleed in 03 |
| 760–979px | Hero stacks, sections stack, phone 340px, nav collapses |
| 520–759px | Single column, phone 320px, H1 56px, cards stack |
| <520px | Phone 300px, H1 44px, body 16px, callouts stack |

### Rules

- No horizontal scroll at 320px. Test `document.documentElement.scrollWidth`.
- The hero phone must be fully visible at 1440×900 and 390×844. If it is not,
  reduce the phone width before reducing the type.
- The ongoing-call phone at 300px keeps the transcript at 13px and the controls
  at 11px labels. Do not hide the controls; they are part of the story. If they
  do not fit, reduce the gaps, not the labels.
- The nav CTA is always visible. At <760px, the nav shows the logo, the CTA, and
  a menu button. The menu opens a full-screen paper sheet with large serif
  links and a CTA. Focus is trapped; Escape closes; the body scroll locks.
- The hero CTA row: primary button full width at <520px, secondary link below.
- The footer columns stack at <760px. The wordmark shrinks to 140px.
- The phone's internal text uses `clamp()` and relative units, not a CSS
  `transform: scale()` on the whole phone. Scaling the whole phone blurs text
  and breaks focus targets.
- Test at 200% browser zoom. The phone may crop, but the caption and body copy
  must remain readable. Essential information never lives only inside the
  phone.

---

## 11. Accessibility

- Semantic landmarks: `header`, `nav`, `main`, `section`, `footer`.
- One `h1`. Each section has an `h2`. No heading levels skipped.
- Skip link: `Skip to content`, visible on focus.
- The phone illustrations are `role="img"` with descriptive `aria-label`s. The
  animated slider and transcript inside are `aria-hidden="true"` so screen
  readers do not hear a loop.
- Each phone has a visible caption or adjacent body copy that carries the same
  information. The page never depends on reading the phone's small text.
- The live transcript is not an `aria-live` region. It is decorative. The
  static alt text carries the content.
- All interactive elements are real links or buttons. The phone is not a
  functional demo; do not give it a `role="slider"` or keyboard handlers unless
  it actually works. If we add an interactive slider later, it needs arrow-key
  support, `aria-valuenow`, and a visible focus state.
- Focus visible: 2px `--violet-deep`, 3px offset on paper; 2px cream on ink.
  Never `outline: none` without a replacement.
- Touch targets: minimum 44×44px. The nav links and footer links get 8px
  vertical padding.
- Contrast: body text ≥ 4.5:1; large text ≥ 3:1; borders ≥ 3:1 where they carry
  meaning. Run axe and a manual contrast check.
- Color is never the only signal: status dots have words; answer/decline have
  labels and icons; links are underlined.
- Reduced motion: all loops stop; reveals become instant; the phone shows the
  rest state; the transcript shows all three lines.
- No autoplay audio, no flashing, no rapid movement. The call loop is slow and
  low-amplitude.
- The mobile menu traps focus, returns focus to the menu button on close, and
  closes on Escape and on link click.
- The page works without JS: all content is visible, the phone shows a static
  state, and the nav links work.

---

## 12. Asset list

### Existing assets to reuse

| Asset | Source | Use |
|---|---|---|
| `logo.svg` | `assets/logo.svg` | nav mark, favicon |
| `wordmark.svg` | `assets/wordmark.svg` | footer wordmark (cream) |
| `icon.png` | `assets/icon.png` | apple-touch-icon, OG fallback |
| App mark SVG | `.ui-verify/redesign/topline-v2.html` sprite | phone header mark |
| Incoming call markup and keyframes | `answer-call.html` | hero phone, 02 crop |
| Ongoing call markup, canvas field, transcript | `ongoing-call.html` | 03 phone |

### New assets to make

| Asset | Format | Notes |
|---|---|---|
| Paper grain | inline SVG data URI | 2% opacity, seamless |
| Workline diagram | inline SVG + CSS | 01, no raster |
| Privacy phone/server drawing | inline SVG | 06, 1px hairlines |
| MIT stamp | inline SVG | 06, violet outline, rotated -6° |
| OG image | PNG 1200×630 | paper ground, phone crop, headline; build as HTML and screenshot |
| Favicon | SVG + PNG fallback | use `logo.svg` and `icon.png` |

No stock photography. No AI-generated people. No fake logos. No video files.

---

## 13. Build plan and file structure

### File structure

```
AgentCall-Website/
  index.html                 ← old dark site, untouched
  assets/                    ← old site assets, untouched
  answer-call.html           ← standalone animation, untouched
  ongoing-call.html          ← provided prototype, untouched
  design/
    storyboard-light.md      ← this document
  light/
    index.html
    assets/
      site.css
      site.js
      phone.css
      phone.js
      logo.svg
      wordmark.svg
      icon.png
      og.png
```

The new site is self-contained in `light/`. Copy the three brand files into
`light/assets/` so the folder can be deployed on its own. Do not edit the old
site's files.

### Build sequence

1. **Scaffold.** Create `light/`, copy brand assets, set up the HTML skeleton,
   fonts, tokens, and grid. No animation yet.
2. **Static layout.** Build the hero, sections 01–07, and the footer at 1440px.
   Verify the reading order and the five-second test before adding motion.
3. **Phone components.** Build the incoming, ongoing, and ended phone states in
   HTML/CSS. Port the app's dark tokens. Get the static states pixel-clean at
   390px and 300px.
4. **Motion.** Add the hero rise, answer/decline loop, transcript cycle, voice
   field, reveals, and hover states. Add `IntersectionObserver` and reduced
   motion.
5. **Responsive.** Tune 1200, 980, 760, 520, and 320. Check the phone at every
   breakpoint. No horizontal scroll.
6. **Accessibility.** Keyboard pass, focus states, alt text, headings, contrast,
   reduced motion, no-JS fallback.
7. **Copy edit.** Run the copywriting skill's self-check. Search for banned
   patterns, read every sentence over 20 words aloud, and check the claims
   ledger.
8. **QA.** Screenshot at 1440×900, 1024×768, 768×1024, 390×844, 320×568.
   Check the call loop timing against the standalone. Check console errors.
9. **Review.** Compare the rendered page to this storyboard. Fix what one look
   shows before taking another screenshot.
10. **Approval.** Present the rendered page and the QA notes. Do not deploy until
    the storyboard and the build are approved.

### Technical choices

- Static HTML, CSS, and vanilla JS. No framework. The old site is static; a
  marketing page does not need React. Fewer dependencies, faster load, easier
  to maintain.
- Google Fonts: Newsreader, Inter, JetBrains Mono. Preconnect and
  `font-display: swap`.
- No build step. No npm. No bundler. The page should open from `file://` and
  work on any static host.
- `site.js` under 200 lines: mobile menu, IntersectionObserver, transcript
  cycle, reduced-motion guard.
- `phone.js` only if the phone needs shared state; otherwise keep the phone
  markup static and drive the loops with CSS.
- No analytics by default. If analytics are added later, use a privacy-friendly
  tool and disclose it.

### Performance targets

- Total page weight under 500KB, excluding fonts.
- No layout shift from fonts or images. Preload the two most important font
  files if needed.
- Lighthouse mobile performance ≥ 90, accessibility ≥ 95, best practices ≥ 95,
  SEO ≥ 95.
- No console errors or warnings.

---

## 14. Claims ledger

Use this table during the copy edit. If a line is not supported here, cut it or
flag it.

| Claim in copy | Support | Location |
|---|---|---|
| AI agents can call a real phone | `README.md`, `PRODUCT.md` | Hero, 01 |
| The call screen shows who is calling and why | `PRODUCT.md`, `topline-v2.html` | 02 |
| Answer, decline, or ask for 5, 15, or 60 minutes | `topline-v2.html` | 02, 05 |
| Live transcript, speak or type, mute, speaker, repeat | `ongoing-call.html`, `PRODUCT.md` | 03 |
| Call ended with duration and replay | `ongoing-call.html` | 04 |
| Quiet hours, presence, decline and callback messages | `SettingsScreen.kt`, `PRODUCT.md` | 05 |
| Speech recognition and spoken replies run on the phone | `PRODUCT.md`, `SettingsScreen.kt` | 06 |
| AgentCall does not use a cloud speech service | `PRODUCT.md`, `design/redesign-brief.md` | 06 |
| Call records stay on the phone and the server you run | `PRODUCT.md`, `ARCHITECTURE.md` | 06 |
| Open source under MIT | `LICENSE` | 06, footer |
| Works with Claude, ChatGPT, Gemini, Ollama, OpenCode | `ARCHITECTURE.md`, `SettingsScreen.kt` | 07 |
| One person, one phone | `PRODUCT.md` | Footer |
| Android | `build.gradle.kts`, `VERSION.md` | Hero, footer |

**Known conflict:** `VERSION.md` says Android 12+ (API 31+), while
`build.gradle.kts` sets `minSdk 26` (Android 8.0). The site avoids a version
number until the product team resolves it.

**Known nuance:** the device speech engine may process audio under its own
settings. The footnote in section 06 must stay. Do not upgrade the copy to
"your voice never leaves your phone."

---

## 15. Acceptance criteria

The new site is done when:

- A first-time visitor can explain AgentCall in one sentence after ten seconds.
- The page reads as one story, not a feature inventory.
- The dark phone is the clear focal point at every breakpoint.
- The answer/decline loop matches the standalone timing and looks smooth at
  1440×900 and 390×844.
- The ongoing-call transcript cycles without layout shift and pauses offscreen.
- Reduced motion shows a complete, readable static page with no loops.
- No horizontal scroll at 320px.
- All text meets contrast; keyboard focus is visible everywhere.
- The mobile menu traps focus and closes on Escape.
- No invented customers, metrics, testimonials, logos, or claims.
- The old dark site is untouched.
- Lighthouse mobile performance ≥ 90 and accessibility ≥ 95.
- No console errors.
- The page looks like a product monograph, not a generic AI landing page.

---

## 16. Open decisions

These need a yes or a no before build, or the build will guess.

1. **Agent name in the demo.** Recommended: `Claude`, with the footer
   disclaimer. Alternative: a generic `Atlas` to avoid implying a partnership.
2. **Tool names in section 07.** Recommended: text-only examples with the
   "Examples, not endorsements" note. Alternative: omit names and say "the AI
   tools you already use."
3. **Where the new site lives.** Recommended: `light/` for now, with the old
   dark site at the root. Alternative: a new `index-light.html` at the root.
4. **Dark footer.** Recommended: yes, as the bookend. Alternative: paper footer
   with a hairline, if the page feels too dark at the end.
5. **Hero loop on mobile.** Recommended: keep it, but slow it to 8s on screens
   under 520px to reduce distraction. Alternative: static rest state on mobile.
6. **Interactive slider.** Recommended: no, the phone is an illustration.
   Alternative: a real keyboard-accessible slider demo, which adds scope and
   accessibility work.
7. **OG image.** Recommended: build it from the hero composition and screenshot
   it. Alternative: a simple paper card with the headline and logo.
8. **Setup guide link.** Recommended: link to the repo's README or docs. Confirm
   the exact URL before build.

---

## 17. What happens next

If this storyboard is approved, the build starts with `light/` and proceeds in
the order above. The old dark site stays untouched. The first review will be a
static, unanimated page at 1440px and 390px, so we can judge the story and the
type before the motion goes in. The second review adds the phone animations.
The third review is the full QA pass.

The page should feel like a quiet, confident product monograph: paper, ink, one
dark phone, and a call that answers.

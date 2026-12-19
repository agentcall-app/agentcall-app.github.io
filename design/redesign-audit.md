# Audit of the current site (unslop pass 2)

## Heavy slop: technical surface, not a product story

The current page is not a template with purple gradients everywhere, but it
fails the brief in a more fundamental way: it is written for the engineer who
will integrate it, not the person who will buy it.

### Developer language and code

- Hero: "MCP-native", "MCP tool", "backend", "Android 12+", release/protocol/
  license facts, "works with any MCP-capable client".
- How it works: five tool names (`create_call`, `send_message`, …) and a live
  JSON payload panel.
- Tools: six tool cards with argument names, priorities, and return shapes.
- Architecture: Node, TypeScript, Fastify, REST, WebSocket, event bus,
  persistence modes, probes.
- Self-host: terminal commands, `SERVICE_TOKEN`, JSON client config, spec links.
- Footer: a "Developers" column.
- This is the whole middle of the page, so a non-technical reader leaves.

### Copy

- Headlines describe the implementation: "One loop, five beats.", "Six tools.
  Nothing else to learn.", "One process, three doors."
- The actual story — a blocked agent, a person, a decision — is present but
  buried in the hero.
- The strongest line ("AI owns intelligence…") appears once, in passing.

### Color and depth

- Radial violet washes behind the hero, phone section, and closing.
- Gradient progress bar, colored shadows, glass cards.
- Violet is the brand, so it stays; the washes and glows go.

### Type

- Archivo at 700 for every heading, JetBrains Mono for labels and data.
- Uppercase tracked meta labels in hero facts and footer.
- Nine sizes and many roles; the mono voice reads developer, not corporate.

### Layout and motion

- Six equal tool cards and four equal control cards: template rhythm.
- Infinite ring pulses, waveform loops, a traveling dot, hover lifts, and
  staggered reveals on every section.
- No single memorable product moment beyond the small hero card.

### Verdict

Full redesign, not a polish. Keep the brand mark and violet. Remove every code
surface and every technical noun that a buyer does not need. Rebuild the page
around one story: an AI reaches a decision, a phone rings, a human answers,
the work continues.

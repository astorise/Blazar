# Proposal: Blazar Streaming Engine & Core UI

## Context

Blazar's FaaS delivery architecture has been validated. The interface now needs
to communicate with the Pulsar agent swarm through the Tachyon-Mesh host. Graph
RAG and LLM workloads require displaying responses before the complete answer is
available; waiting for the full response would severely degrade the support user
experience.

## Proposed Solution

Implement the Vanilla JS streaming engine using the `fetch` API and
`ReadableStream`. This engine will process UTF-8 text chunks incrementally to
produce a smooth typewriter effect.

In parallel, this change introduces the base chat layout in TailwindCSS JIT and
initializes GSAP integration for intelligent auto-scroll while data is received
continuously.

### Key Benefits

- **Minimal Time to First Interaction (TTFI):** Users start reading the answer
  within the first milliseconds of inference.
- **Frugality:** The implementation relies strictly on native web APIs such as
  `TextDecoder` and `ReadableStream`, without pulling in heavier external
  libraries such as RxJS.
- **Smooth UX:** GSAP smooths auto-scroll so reading is not disrupted by
  continuous DOM updates.

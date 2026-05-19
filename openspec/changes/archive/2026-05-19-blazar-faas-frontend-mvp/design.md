# Design: Blazar FaaS Frontend MVP

## Overview

Blazar is delivered as a small monorepo with a Vite-powered Vanilla JS UI and a
Node.js FaaS middleware. The build compiles the UI first, then copies the
generated static files into `faas/static` so the FaaS image can serve local
embedded assets.

## UI

- Vite handles bundling and hashed production assets.
- TailwindCSS JIT generates the stylesheet from classes used in `ui/index.html`
  and `ui/src`.
- GSAP is imported from `gsap/gsap-core` to keep the animation dependency scoped.
- `ui/src/streaming.js` exposes a `ReadableStream` consumer that appends decoded
  tokens with an optional delay for typewriter output.

## FaaS

- The Node.js HTTP server serves `/` from `faas/static/index.html`.
- HTML responses use `Cache-Control: no-cache, must-revalidate` and an ETag.
- Static assets use `Cache-Control: public, max-age=31536000, immutable`.
- Session replay injection replaces `<!-- INJECT_SESSION_REPLAY -->` when
  `SESSION_REPLAY_ENABLED=true` or `x-session-replay: 1` is present and
  `SESSION_REPLAY_SRC` is configured.

## Deployment

The Knative manifest defines a scale-to-zero service on port 8080, with session
replay configuration supplied through environment variables and an optional
secret-backed source URL.

## Verification

- `npm run build` validates the UI build and FaaS static embedding step.
- `npm test` validates injection, cache policy, and local static serving.
- `npm run lint` validates JavaScript and formatting.

# Blazar

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-F7DF1E?logo=javascript&logoColor=black)](#)

Blazar is a zero-bloat chatbot frontend designed for Graph RAG and LLM streaming
architectures.

The UI is compiled with Vite and TailwindCSS, copied into a Node.js FaaS
middleware, and served from local embedded statics. The FaaS can inject a
session replay ES module into `index.html` before returning it.

## Key Features

- Pure Vanilla JavaScript UI.
- TailwindCSS JIT styling.
- Strict GSAP core import for UI motion.
- Native `ReadableStream` adapter for typewriter-style LLM output.
- FaaS-native delivery with dynamic session replay injection.
- Explicit cache headers for HTML and hashed assets.

## Project Layout

```text
.
├── faas       # Node.js static delivery middleware
├── manifests  # Knative deployment manifests
├── openspec   # OpenSpec workflow artifacts
├── specs      # Project-facing spec notes
└── ui         # Vite/Tailwind/Vanilla JS frontend
```

## Quick Start

```bash
npm install
npm run dev
```

Build the UI and copy it into the FaaS static directory:

```bash
npm run build
```

Run the embedded FaaS locally:

```bash
npm --workspace @blazar/faas start
```

Enable session replay injection:

```bash
SESSION_REPLAY_ENABLED=true SESSION_REPLAY_SRC=https://example.test/replay.js npm --workspace @blazar/faas start
```

## Verification

```bash
npm run lint
npm test
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file
for details.

# Blazar ☄️

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-F7DF1E?logo=javascript&logoColor=black)](#)

Blazar is a hyper-optimized, zero-bloat chatbot frontend designed specifically for Graph RAG and LLM streaming architectures. 

Part of the Tachyon/Pulsar ecosystem, Blazar is built to be served directly from a Function-as-a-Service (FaaS) layer, embedding its static assets for near-zero cold starts and allowing dynamic, on-the-fly injection of external modules (like Session Replays) via HTTP response manipulation.

## 🚀 Key Features

* **Ultra-Lightweight Core:** Pure Vanilla JavaScript architecture. No heavy frameworks (React/Vue), eliminating unnecessary runtime overhead.
* **Aggressive Tree-Shaking:** Uses [GSAP](https://greensock.com/gsap/) for fluid UI animations (like graph traversal visualizers) with strict module imports to keep the bundle size minimal.
* **JIT Styling:** Styled with [Tailwind CSS](https://tailwindcss.com/) in Just-In-Time mode for a micro-footprint stylesheet containing only the classes actively used.
* **Native Stream Handling:** Built-in capabilities to consume `ReadableStream` from LLM backends, providing a smooth, real-time typewriter effect.
* **FaaS-Native Delivery:** Engineered to be compiled as embedded statics inside a FaaS middleware, allowing precise control over `Cache-Control` headers and dynamic DOM injection before reaching the client.

## 🏗️ Architecture & Deployment

Blazar is not designed to be served by a traditional static web server (like Nginx) or a standard CDN volume. It is optimized for the **Embedded FaaS Pattern**:

1. The build process compiles JS (esbuild/vite), CSS (Tailwind), and minifies the HTML.
2. The output is embedded directly into the FaaS deployment artifact.
3. Upon request, the FaaS reads the file from local memory, dynamically injects contextual scripts (e.g., `<!-- INJECT_SESSION_REPLAY -->`), attaches strict caching headers, and serves the response with zero network I/O latency.

## 🛠️ Quick Start

```bash
# Clone the repository
git clone [https://github.com/astorise/blazar.git](https://github.com/astorise/blazar.git)
cd blazar

# Install build dependencies (dev only)
npm install

# Run the development server
npm run dev

# Build for FaaS embedding (outputs to /dist)
npm run build
```

## 🤝 Ecosystem

Blazar works seamlessly with:
* **[Tachyon-Mesh]** - WebAssembly native host for blazing-fast inference routing.
* **[Pulsar]** - Autonomous agent swarm.
* **[Nebula]** - Graph Knowledge ingestion engine.
* **[Qazar]** / **[Wormhole]** - Core infrastructure and tunneling.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
# Proposal: Blazar - FaaS-Embedded Graph RAG Frontend

## Context

As part of the development of our Graph RAG support chatbot, within the
Tachyon / Pulsar / Nebula ecosystem, we need an ultra-responsive user interface.
Traditional solutions, such as heavy SPAs or classic CDN hosting, add latency,
make dynamic dependency injection more complex, and can create drift between
frontend delivery logic and the frontend lifecycle.

## Proposed Solution

Create **Blazar**, a zero-bloat frontend built with Vanilla JS, Tailwind JIT,
and tree-shaken GSAP, designed specifically to consume streamed LLM backend
responses.

This frontend will not be distributed through a classic static hosting path. It
will be compiled and then statically embedded inside a Function-as-a-Service
(FaaS).

### Key Benefits

- **Cold Starts & Latency:** Embedding the UI inside the FaaS removes network
  I/O latency to external storage volumes.
- **Dynamic Injection:** The FaaS acts as an intelligent middleware layer that
  can inspect incoming requests and dynamically inject ES modules, such as a
  Session Replay SDK, into the HTML before serving it.
- **Immutability:** Each FaaS deployment contains the exact matching UI version,
  making rollbacks reliable and immediate.
- **Cache Management:** `Cache-Control` headers are managed granularly and
  programmatically from the FaaS code.

# Proposal: Decoupled FaaS Inference Gateway & Preheating

## Context

To interact with the Graph RAG engine (Tachyon / Pulsar), the Blazar web
interface needs a Backend-for-Frontend (BFF) API. This was initially considered
as an extension of the Delivery FaaS that serves static assets, but that
monolithic approach risks introducing bottlenecks and tying the UI lifecycle to
backend integration concerns. In addition, network logic toward Tachyon-Mesh can
introduce a cold start penalty on the user's first question.

## Proposed Solution

Decouple the architecture into two distinct serverless functions:

1. **FaaS Delivery (UI):** Serves the Vanilla JS/HTML frontend.
2. **FaaS Inference (BFF):** Owns `/api/chat`, the secure connection to
   Tachyon-Mesh, and stream formatting.

To ensure low perceived latency, the Delivery FaaS will trigger an asynchronous
preheating warmup request to the Inference FaaS whenever a user loads the home
page.

### Key Benefits

- **Zero Perceived Cold Start:** The inference FaaS instance is woken while the
  user loads the UI and writes the first message.
- **Separation of Concerns (SoC):** Static delivery code is not burdened with
  network dependencies, such as gRPC/HTTP clients, required to communicate with
  Tachyon.
- **Independent Scalability:** Static delivery, which is high-volume and
  short-lived, scales differently from the inference gateway, which has moderate
  volume and long streaming connections.

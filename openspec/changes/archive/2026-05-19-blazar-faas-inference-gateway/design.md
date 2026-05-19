# Design: Blazar FaaS Inference Gateway

## Overview

Blazar now separates static UI delivery from long-lived inference streaming. The
existing Delivery FaaS continues to serve HTML and static assets, while a new
`faas-inference` workspace owns `/api/warmup` and `/api/chat`.

## Delivery Warmup

The Delivery FaaS triggers a non-blocking `GET /api/warmup` request when serving
`index.html`. The request is fire-and-forget and uses a short timeout, so a cold
or unavailable inference service cannot delay HTML delivery.

## Inference Gateway

The inference FaaS exposes:

- `GET /api/warmup`: returns `200 OK` immediately.
- `POST /api/chat`: validates JSON payloads containing `prompt` and
  `sessionId`, then streams normalized NDJSON chunks.

The default Tachyon client calls `TACHYON_STREAM_URL` when configured. Without
that environment variable, the service emits a local mock stream so development
and tests stay self-contained.

## Stream Contract

Tachyon output is parsed incrementally from newline-delimited raw chunks and
normalized into:

- `{ "type": "node", "data": "..." }`
- `{ "type": "text", "data": "..." }`
- `{ "type": "done" }`

Responses use `application/x-ndjson`, `Cache-Control: no-cache`, and chunked
transfer semantics.

## Resilience

Inference calls are capped at 10 seconds. Timeout or backend errors are converted
into a streamed text fallback followed by `done`, so the UI receives a graceful
terminal response instead of a broken connection.

## Deployment

`manifests/inference` defines the Knative service for inference. The gateway
route sends `/api/chat` and `/api/warmup` to inference, while `/` remains routed
to the Delivery FaaS.

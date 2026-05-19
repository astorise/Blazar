# Tasks: Decoupled Inference Gateway Implementation

## Phase 1: Gateway Initialization & Warmup

- [x] Create the `/faas-inference` directory in the Blazar monorepo, or use a separate repository depending on CI/CD needs.
- [x] Implement the base handler and `GET /api/warmup` route to return an instant 200 OK response.
- [x] Update **FaaS Delivery** (MVP) so it triggers an asynchronous warmup request when `index.html` is requested.

## Phase 2: Core Chat Route & Tachyon Integration

- [x] Create the `POST /api/chat` route and configure payload validation.
- [x] Configure HTTP headers for continuous streaming, such as `Transfer-Encoding: chunked` and `Cache-Control: no-cache`.
- [x] Implement the internal network client (HTTP/gRPC) that forwards the prompt and `sessionId` to Tachyon-Mesh / Pulsar.

## Phase 3: Stream Parsing & Formatting

- [x] Implement the parser that reads the raw outbound Tachyon-Mesh stream incrementally.
- [x] Transform raw data into standardized chunks (`node`, `text`, `done`).
- [x] Write formatted chunks directly to the FaaS response stream (Response Writer) toward the web client.

## Phase 4: Error Handling & Deployment

- [x] Implement timeout handling that cuts off Tachyon calls after 10 seconds and streams an error message back to the client.
- [x] Write Kubernetes/Knative manifests under `/manifests/inference` to deploy the new inference FaaS.
- [x] Update Ingress/API Gateway rules to route `/api/chat` to the inference FaaS and `/` to the Delivery FaaS.

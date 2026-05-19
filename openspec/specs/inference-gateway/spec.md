# Inference Gateway

## Purpose

The inference gateway defines Blazar's Backend-for-Frontend function for Graph
RAG chat streaming, including warmup preheating, payload validation, Tachyon
forwarding, stream normalization, timeout handling, and deployment routing.

## Requirements

### Requirement: Decoupled inference FaaS

Blazar SHALL provide a separate inference FaaS deployment unit for backend chat
streaming.

#### Scenario: Repository is inspected

- **WHEN** a developer reviews the repository
- **THEN** a `faas-inference` workspace SHALL exist
- **AND** it SHALL be separate from the static Delivery FaaS

### Requirement: Inference warmup route

The inference FaaS SHALL expose `GET /api/warmup` for preheating.

#### Scenario: Warmup is requested

- **WHEN** `GET /api/warmup` is called
- **THEN** the inference FaaS SHALL return HTTP 200 immediately
- **AND** the response SHALL avoid cache storage

### Requirement: Delivery-triggered preheating

The Delivery FaaS SHALL trigger inference preheating when serving the root HTML
document.

#### Scenario: Index document is requested

- **WHEN** the Delivery FaaS serves `/`
- **THEN** it SHALL issue a non-blocking request to the configured inference
  warmup URL
- **AND** HTML delivery SHALL NOT wait on successful warmup completion

### Requirement: Chat streaming route

The inference FaaS SHALL expose `POST /api/chat` for Graph RAG chat streaming.

#### Scenario: Valid chat payload is submitted

- **WHEN** a request contains JSON with non-empty `prompt` and `sessionId`
- **THEN** the inference FaaS SHALL accept the request
- **AND** start a streamed response

#### Scenario: Invalid chat payload is submitted

- **WHEN** the request body is invalid or required fields are missing
- **THEN** the inference FaaS SHALL return HTTP 400 with a JSON error

### Requirement: Continuous stream headers

Chat responses SHALL use headers suitable for continuous streaming.

#### Scenario: Chat stream starts

- **WHEN** `POST /api/chat` returns successfully
- **THEN** the response SHALL include `Cache-Control: no-cache`
- **AND** use `application/x-ndjson; charset=utf-8`
- **AND** use chunked transfer semantics

### Requirement: Tachyon forwarding client

The inference FaaS SHALL forward accepted prompts and session identifiers to the
configured Tachyon-Mesh or Pulsar backend.

#### Scenario: Tachyon endpoint is configured

- **WHEN** `TACHYON_STREAM_URL` is set
- **THEN** the inference FaaS SHALL POST `prompt` and `sessionId` to that
  endpoint
- **AND** read the backend response as a stream

### Requirement: Raw stream parser

The inference FaaS SHALL parse raw backend stream output incrementally.

#### Scenario: Backend emits newline-delimited chunks

- **WHEN** the backend stream yields newline-delimited JSON or text
- **THEN** the parser SHALL yield each chunk as soon as its line is complete

### Requirement: Standardized stream chunks

The inference FaaS SHALL normalize backend chunks to Blazar stream chunk types.

#### Scenario: Backend emits graph and text chunks

- **WHEN** a backend chunk represents a graph node
- **THEN** it SHALL be emitted as `{ "type": "node", "data": "..." }`
- **AND** text chunks SHALL be emitted as `{ "type": "text", "data": "..." }`
- **AND** completion SHALL be emitted as `{ "type": "done" }`

### Requirement: Response writer streaming

The inference FaaS SHALL write formatted chunks directly to the client response.

#### Scenario: Formatted chunk is produced

- **WHEN** a normalized chunk is available
- **THEN** the inference FaaS SHALL write it to the HTTP response as NDJSON
  without buffering the full answer

### Requirement: Inference timeout fallback

The inference FaaS SHALL cut off backend calls that exceed 10 seconds and return
a graceful streamed fallback.

#### Scenario: Tachyon call times out

- **WHEN** the backend call exceeds 10 seconds
- **THEN** the inference FaaS SHALL write a fallback text chunk
- **AND** terminate with a `done` chunk

### Requirement: Inference deployment manifests

Blazar SHALL include deployment manifests for the inference FaaS.

#### Scenario: Deployment manifests are inspected

- **WHEN** a deployer reviews `/manifests/inference`
- **THEN** a Knative service manifest for inference SHALL exist

### Requirement: Gateway routing

Blazar SHALL include gateway routing that sends chat traffic to inference and
root traffic to Delivery.

#### Scenario: Gateway routes are applied

- **WHEN** requests target `/api/chat` or `/api/warmup`
- **THEN** they SHALL route to the inference FaaS
- **AND** requests for `/` SHALL route to the Delivery FaaS

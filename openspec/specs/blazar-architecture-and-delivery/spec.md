# Blazar Architecture & Delivery

## Purpose

Blazar defines a lightweight Graph RAG chat frontend that is built as static
assets and embedded inside a FaaS middleware for low-latency delivery, dynamic
Session Replay injection, and explicit cache control.

## Requirements

### Requirement: Monorepo project structure

The repository SHALL separate project specifications, frontend code, FaaS
middleware, and deployment manifests into dedicated top-level directories.

#### Scenario: Developer inspects the repository

- **WHEN** a developer opens the repository root
- **THEN** `specs/`, `ui/`, `faas/`, and `manifests/` SHALL exist
- **AND** OpenSpec workflow artifacts SHALL remain under `openspec/`

### Requirement: Vanilla streaming chat UI

The UI SHALL provide a Vanilla JavaScript chat layout built with Vite,
TailwindCSS JIT, strict GSAP core imports, and native `ReadableStream`
consumption.

#### Scenario: UI is built for production

- **WHEN** the UI build runs
- **THEN** Vite SHALL emit a production `dist` directory
- **AND** generated JavaScript and CSS assets SHALL be content-hashed

#### Scenario: Stream output is consumed

- **WHEN** a response exposes a `ReadableStream` body
- **THEN** the UI stream service SHALL decode chunks incrementally
- **AND** callers SHALL be able to append tokens as they arrive

### Requirement: Embedded FaaS static delivery

The FaaS middleware SHALL serve the built UI from local embedded static files.

#### Scenario: Root path is requested

- **WHEN** a GET or HEAD request targets `/`
- **THEN** the FaaS SHALL read `index.html` from the local static directory
- **AND** return it with `Cache-Control: no-cache, must-revalidate`
- **AND** include an ETag

#### Scenario: Static asset is requested

- **WHEN** a GET or HEAD request targets an existing static asset
- **THEN** the FaaS SHALL stream the local file
- **AND** return `Cache-Control: public, max-age=31536000, immutable`

### Requirement: Session replay injection

The FaaS middleware SHALL support dynamic Session Replay injection through the
`<!-- INJECT_SESSION_REPLAY -->` marker.

#### Scenario: Injection is enabled

- **WHEN** session replay is enabled by environment variable or request header
- **AND** `SESSION_REPLAY_SRC` is configured
- **THEN** the FaaS SHALL replace the marker with a module script tag

#### Scenario: Injection is disabled

- **WHEN** session replay is not enabled
- **THEN** the FaaS SHALL return the HTML without adding a replay script

### Requirement: Unified build and deployment packaging

The project SHALL provide a unified build that compiles the UI and copies the
result into the FaaS static directory, plus deployment packaging artifacts.

#### Scenario: Unified build runs

- **WHEN** `npm run build` is executed
- **THEN** the UI SHALL be built first
- **AND** the UI `dist` output SHALL be copied to `faas/static`

#### Scenario: Deployment assets are inspected

- **WHEN** a deployer reviews the repository
- **THEN** a FaaS Dockerfile SHALL be available
- **AND** Knative deployment manifests SHALL be available under `manifests/`

# Chat Stream Interface

## Purpose

The chat stream interface defines Blazar's client-side streaming behavior,
including semantic layout, incremental UTF-8 stream decoding, cancellation,
safe DOM updates, intelligent auto-scroll, and local mock streaming.

## Requirements

### Requirement: Semantic streaming chat layout

The UI SHALL expose a semantic chat shell with a header, central chat area, and
sticky footer composer sized for dynamic viewport height.

#### Scenario: User opens the chat UI

- **WHEN** the application renders
- **THEN** the page SHALL include a header, a main chat conversation area, and a
  footer input composer
- **AND** the shell SHALL use `100dvh`-based layout behavior

### Requirement: Message bubble styling

The UI SHALL distinguish user messages from bot messages through separate
message bubble styles.

#### Scenario: Messages are displayed

- **WHEN** a user prompt and bot response are present
- **THEN** the user message SHALL be right-aligned
- **AND** the bot message SHALL be left-aligned

### Requirement: Streaming service

The UI SHALL provide a Vanilla JavaScript stream service that fetches a chat
stream and decodes UTF-8 chunks incrementally.

#### Scenario: Chat stream is fetched

- **WHEN** `fetchChatStream(prompt, onChunk, onComplete, onError)` is called
- **THEN** the service SHALL POST the prompt to the chat endpoint
- **AND** read the response with `response.body.getReader()`
- **AND** decode chunks using `TextDecoder("utf-8")`
- **AND** invoke `onChunk` for each decoded chunk

#### Scenario: Chat stream completes

- **WHEN** the stream reader reports completion
- **THEN** the service SHALL invoke `onComplete`

#### Scenario: Chat stream fails

- **WHEN** the fetch request or stream reader fails
- **THEN** the service SHALL invoke `onError` with the error

### Requirement: Stream cancellation

The streaming service SHALL support aborting an active stream request.

#### Scenario: User cancels generation

- **WHEN** a stream is active
- **AND** cancellation is requested
- **THEN** the service SHALL abort the underlying fetch via `AbortController`

### Requirement: DOM chat controller

The UI SHALL provide a chat controller that wires user input to streamed bot
responses.

#### Scenario: User submits a prompt

- **WHEN** the user submits non-empty text through the composer
- **THEN** the controller SHALL append a user message bubble
- **AND** create a new bot response bubble
- **AND** call the streaming service with the submitted prompt

#### Scenario: Stream chunk arrives

- **WHEN** the streaming service calls `onChunk`
- **THEN** the controller SHALL append the chunk to the active bot bubble with
  `textContent`

### Requirement: Intelligent GSAP auto-scroll

The chat controller SHALL auto-scroll smoothly only when the user is near the
bottom of the message history.

#### Scenario: User is at the bottom

- **WHEN** a new stream chunk is appended
- **AND** the user has not scrolled away from the bottom
- **THEN** the controller SHALL animate the message container `scrollTop` with
  `gsap.to()`

#### Scenario: User reads history

- **WHEN** the user has scrolled away from the bottom
- **THEN** incoming chunks SHALL NOT force the message container back to the
  bottom

### Requirement: Local streaming mock

The UI SHALL provide a local mock endpoint for development-time streaming
validation.

#### Scenario: Local mock receives chat request

- **WHEN** the UI sends `POST /api/chat`
- **THEN** the mock SHALL return a `ReadableStream`
- **AND** chunks SHALL be delayed to simulate inference latency

### Requirement: Minimal production bundle

The UI build SHALL preserve tree-shaking and produce a compact JavaScript
bundle suitable for FaaS embedding.

#### Scenario: Production build runs

- **WHEN** Vite builds the UI
- **THEN** the generated JavaScript bundle SHALL include only used GSAP core
  functionality and local UI modules

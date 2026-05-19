# Tasks: Blazar Streaming Engine Implementation

## Phase 1: Base UI & Tailwind Setup

- [x] Initialize `index.html` with the semantic structure (header, main chat area, footer input).
- [x] Create Tailwind JIT utility classes for the layout (`100dvh` handling, basic dark/light theme).
- [x] Implement message bubble styling (user vs bot).

## Phase 2: The Vanilla JS Streaming Service

- [x] Create `src/services/StreamService.js`.
- [x] Implement `fetchChatStream(prompt, onChunk, onComplete, onError)` using `getReader()` and `TextDecoder`.
- [x] Add `AbortController` support for request cancellation.

## Phase 3: DOM Controller & Integration

- [x] Create `src/controllers/ChatController.js`.
- [x] Wire the user input (text retrieval and Enter-key submission).
- [x] Implement creation of a new response bubble when the service is called.
- [x] Connect the `onChunk` callback to update the active bubble `textContent`.

## Phase 4: GSAP Scroll Management

- [x] Implement scroll position detection (whether the user is at the bottom).
- [x] Integrate `gsap-core` to animate the chat container `scrollTop` when a chunk is received, only if the user has not scrolled up through history.

## Phase 5: Testing & Validation

- [x] Write a local backend mock, as a simple route or script, that returns a `ReadableStream` with artificial delays to simulate inference latency.
- [x] Validate that Vite/esbuild tree-shaking produces a minimal `.js` file before FaaS embedding.

# Design: Blazar Streaming Engine

## Overview

The streaming engine splits UI concerns into a small service/controller pair:

- `StreamService` owns `fetch`, `ReadableStream` decoding, completion/error
  callbacks, and request cancellation.
- `ChatController` owns DOM event handling, message bubble creation, chunk
  appending, and scroll behavior.
- `mockChatBackend` installs a local `/api/chat` fetch handler for development
  and validation without requiring Tachyon-Mesh.

## Stream Service

`fetchChatStream(prompt, onChunk, onComplete, onError)` posts JSON to
`/api/chat`, reads `response.body.getReader()`, decodes UTF-8 chunks with
`TextDecoder`, and calls `onChunk` additively. A new request aborts any active
request via `AbortController`.

## DOM Controller

The controller uses `document.createElement` and `DocumentFragment` for message
creation. All streamed content is assigned through `textContent`, so raw HTML
from the backend is escaped by the browser.

## Auto-scroll

The controller tracks whether the user is near the bottom of the message list.
If the user is still pinned to the bottom, incoming chunks animate `scrollTop`
with `gsap.to()`. If the user has scrolled up, auto-scroll pauses.

## Mock Backend

The mock backend replaces `window.fetch` only for `POST /api/chat` and returns a
delayed `ReadableStream`. Other requests fall through to the browser-native
`fetch`.

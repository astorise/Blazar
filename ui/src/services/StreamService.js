export class StreamService {
  constructor({ endpoint = "/api/chat" } = {}) {
    this.endpoint = endpoint;
    this.abortController = null;
    this.sessionId = getSessionId();
  }

  async fetchChatStream(prompt, onChunk, onComplete, onError) {
    this.cancel();
    this.abortController = new AbortController();

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt, sessionId: this.sessionId }),
        signal: this.abortController.signal
      });

      if (!response.ok) {
        throw new Error(`Chat stream failed with HTTP ${response.status}.`);
      }

      await readUtf8Stream(response, onChunk, this.abortController.signal);
      onComplete?.();
    } catch (error) {
      if (error.name === "AbortError") {
        onComplete?.({ aborted: true });
        return;
      }

      onError?.(error);
    } finally {
      this.abortController = null;
    }
  }

  cancel() {
    this.abortController?.abort();
  }
}

function getSessionId() {
  const key = "blazar.sessionId";
  const existing = window.localStorage.getItem(key);
  if (existing) {
    return existing;
  }

  const next = window.crypto?.randomUUID?.() ?? `session-${Date.now()}`;
  window.localStorage.setItem(key, next);
  return next;
}

export async function readUtf8Stream(response, onChunk, signal) {
  if (!response.body) {
    throw new Error("Response does not expose a ReadableStream body.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");

  while (true) {
    if (signal?.aborted) {
      await reader.cancel();
      throw new DOMException("Stream aborted", "AbortError");
    }

    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    onChunk?.(decoder.decode(value, { stream: true }));
  }

  const trailing = decoder.decode();
  if (trailing) {
    onChunk?.(trailing);
  }
}

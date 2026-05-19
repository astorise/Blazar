export async function streamText(response, { onToken, delay = 0, signal } = {}) {
  if (!response.body) {
    throw new Error("Response does not expose a ReadableStream body.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    if (signal?.aborted) {
      await reader.cancel();
      throw signal.reason ?? new DOMException("Stream aborted", "AbortError");
    }

    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    const token = decoder.decode(value, { stream: true });
    onToken?.(token);

    if (delay > 0) {
      await wait(delay);
    }
  }

  const trailing = decoder.decode();
  if (trailing) {
    onToken?.(trailing);
  }
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

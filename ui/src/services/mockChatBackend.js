const defaultChunks = [
  "Blazar receives the prompt and forwards it to Tachyon-Mesh. ",
  "The Graph RAG pipeline expands entities, ranks supporting facts, ",
  "and streams answer tokens back as soon as the first inference chunks arrive. ",
  "The UI appends UTF-8 chunks directly into the active response bubble."
];

export function installMockChatBackend({ latencyMs = 120 } = {}) {
  const nativeFetch = window.fetch.bind(window);

  window.fetch = async (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url;
    const method = init.method ?? "GET";

    if (url === "/api/chat" && method.toUpperCase() === "POST") {
      const payload = JSON.parse(init.body ?? "{}");
      if (!payload.prompt || !payload.sessionId) {
        return Response.json({ error: "invalid_payload" }, { status: 400 });
      }

      return createMockResponse(init.signal, latencyMs);
    }

    return nativeFetch(input, init);
  };
}

function createMockResponse(signal, latencyMs) {
  return new Response(
    new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        for (const chunk of defaultChunks) {
          if (signal?.aborted) {
            controller.error(new DOMException("Stream aborted", "AbortError"));
            return;
          }

          await wait(latencyMs);
          controller.enqueue(encoder.encode(chunk));
        }

        controller.close();
      },
      cancel() {}
    }),
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8"
      }
    }
  );
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

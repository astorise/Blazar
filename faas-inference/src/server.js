import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

const port = Number.parseInt(process.env.PORT ?? "8081", 10);
const defaultTimeoutMs = 10_000;

export function createInferenceServer(options = {}) {
  const tachyonUrl = options.tachyonUrl ?? process.env.TACHYON_STREAM_URL;
  const timeoutMs = options.timeoutMs ?? defaultTimeoutMs;
  const tachyonClient = options.tachyonClient ?? createTachyonClient({ tachyonUrl });

  return createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", "http://localhost");

      if (request.method === "GET" && url.pathname === "/api/warmup") {
        handleWarmup(response);
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/chat") {
        await handleChat({ request, response, tachyonClient, timeoutMs });
        return;
      }

      response.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: "not_found" }));
    } catch (error) {
      console.error(error);
      if (!response.headersSent) {
        response.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      }
      response.end(JSON.stringify({ error: "internal_error" }));
    }
  });
}

export function handleWarmup(response) {
  response.writeHead(200, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8"
  });
  response.end(JSON.stringify({ ok: true }));
}

export async function handleChat({ request, response, tachyonClient, timeoutMs }) {
  const payload = await readJsonBody(request);
  const validationError = validateChatPayload(payload);

  if (validationError) {
    response.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ error: validationError }));
    return;
  }

  response.writeHead(200, streamHeaders());

  const timeout = AbortSignal.timeout(timeoutMs);
  try {
    const rawStream = await tachyonClient({
      prompt: payload.prompt.trim(),
      sessionId: payload.sessionId.trim(),
      signal: timeout
    });

    for await (const rawChunk of parseTachyonStream(rawStream, timeout)) {
      response.write(toNdjson(formatChunk(rawChunk)));
    }

    response.write(toNdjson({ type: "done" }));
  } catch (error) {
    response.write(
      toNdjson({
        type: "text",
        data:
          error.name === "TimeoutError"
            ? "The inference service timed out before completing the answer."
            : "The inference service is unavailable."
      })
    );
    response.write(toNdjson({ type: "done" }));
  } finally {
    response.end();
  }
}

export function streamHeaders() {
  return {
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Content-Type": "application/x-ndjson; charset=utf-8",
    "Transfer-Encoding": "chunked",
    "X-Accel-Buffering": "no"
  };
}

export async function* parseTachyonStream(stream, signal) {
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    if (signal?.aborted) {
      await reader.cancel();
      throw signal.reason ?? new DOMException("Inference timed out", "TimeoutError");
    }

    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (line.trim()) {
        yield parseRawChunk(line);
      }
    }
  }

  buffer += decoder.decode();
  if (buffer.trim()) {
    yield parseRawChunk(buffer);
  }
}

export function formatChunk(rawChunk) {
  if (rawChunk.type === "graph_node" || rawChunk.type === "node") {
    return { type: "node", data: String(rawChunk.data ?? rawChunk.node ?? "") };
  }

  if (rawChunk.type === "done") {
    return { type: "done" };
  }

  return {
    type: "text",
    data: String(rawChunk.data ?? rawChunk.text ?? rawChunk)
  };
}

function createTachyonClient({ tachyonUrl }) {
  if (!tachyonUrl) {
    return async ({ prompt }) => mockTachyonStream(prompt);
  }

  return async ({ prompt, sessionId, signal }) => {
    const response = await fetch(tachyonUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Blazar-Session": sessionId
      },
      body: JSON.stringify({ prompt, sessionId }),
      signal
    });

    if (!response.ok || !response.body) {
      throw new Error(`Tachyon request failed with HTTP ${response.status}.`);
    }

    return response.body;
  };
}

function mockTachyonStream(prompt) {
  const chunks = [
    { type: "graph_node", data: "Graph RAG" },
    { type: "text_chunk", data: `Received "${prompt}". ` },
    { type: "text_chunk", data: "Tachyon-Mesh streaming proxy is ready." }
  ];

  return new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(`${JSON.stringify(chunk)}\n`));
      }
      controller.close();
    }
  });
}

async function readJsonBody(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 16_384) {
      throw new Error("Payload too large.");
    }
  }

  try {
    return JSON.parse(body || "{}");
  } catch {
    return null;
  }
}

function validateChatPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return "invalid_json";
  }

  if (typeof payload.prompt !== "string" || payload.prompt.trim().length === 0) {
    return "prompt_required";
  }

  if (typeof payload.sessionId !== "string" || payload.sessionId.trim().length === 0) {
    return "session_id_required";
  }

  return null;
}

function parseRawChunk(line) {
  try {
    return JSON.parse(line);
  } catch {
    return { type: "text_chunk", data: line };
  }
}

function toNdjson(value) {
  return `${JSON.stringify(value)}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createInferenceServer().listen(port, () => {
    console.log(`Blazar inference FaaS listening on :${port}`);
  });
}

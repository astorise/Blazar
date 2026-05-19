import assert from "node:assert/strict";
import test from "node:test";
import {
  createInferenceServer,
  formatChunk,
  parseTachyonStream,
  streamHeaders
} from "../src/server.js";

test("warmup route returns instant ok response", async () => {
  const server = createInferenceServer();
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/api/warmup`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("chat route validates payload", async () => {
  const server = createInferenceServer();
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "" })
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "prompt_required" });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("chat route streams standardized ndjson chunks", async () => {
  const tachyonClient = async () =>
    new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();
        controller.enqueue(encoder.encode('{"type":"graph_node","data":"Billing"}\n'));
        controller.enqueue(
          encoder.encode('{"type":"text_chunk","data":"Reset payment."}\n')
        );
        controller.close();
      }
    });

  const server = createInferenceServer({ tachyonClient });
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Help", sessionId: "session-1" })
    });
    const lines = (await response.text()).trim().split("\n").map(JSON.parse);

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-cache");
    assert.deepEqual(lines, [
      { type: "node", data: "Billing" },
      { type: "text", data: "Reset payment." },
      { type: "done" }
    ]);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("formats raw Tachyon chunks", () => {
  assert.deepEqual(formatChunk({ type: "graph_node", data: "Node" }), {
    type: "node",
    data: "Node"
  });
  assert.deepEqual(formatChunk({ type: "text_chunk", data: "Text" }), {
    type: "text",
    data: "Text"
  });
  assert.deepEqual(formatChunk({ type: "done" }), { type: "done" });
});

test("parses newline-delimited Tachyon stream", async () => {
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();
      controller.enqueue(encoder.encode('{"type":"text_chunk","data":"A"}\n'));
      controller.enqueue(encoder.encode("plain text\n"));
      controller.close();
    }
  });

  const chunks = [];
  for await (const chunk of parseTachyonStream(stream)) {
    chunks.push(chunk);
  }

  assert.deepEqual(chunks, [
    { type: "text_chunk", data: "A" },
    { type: "text_chunk", data: "plain text" }
  ]);
});

test("stream headers enable continuous delivery", () => {
  assert.equal(streamHeaders()["Content-Type"], "application/x-ndjson; charset=utf-8");
  assert.equal(streamHeaders()["Transfer-Encoding"], "chunked");
});

import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  cacheHeaders,
  createBlazarServer,
  injectSessionReplay,
  triggerInferenceWarmup
} from "../src/server.js";

test("injects session replay when enabled by request header", () => {
  process.env.SESSION_REPLAY_SRC = "https://example.test/replay.js";
  const html = "<html><!-- INJECT_SESSION_REPLAY --></html>";

  assert.equal(
    injectSessionReplay(html, { "x-session-replay": "1" }),
    '<html><script type="module" src="https://example.test/replay.js"></script></html>'
  );

  delete process.env.SESSION_REPLAY_SRC;
});

test("uses expected cache policies", () => {
  assert.equal(
    cacheHeaders({ kind: "html", etag: '"abc"' })["Cache-Control"],
    "no-cache, must-revalidate"
  );
  assert.equal(
    cacheHeaders({ kind: "asset" })["Cache-Control"],
    "public, max-age=31536000, immutable"
  );
});

test("serves embedded index from local static root", async () => {
  const root = await mkdtemp(join(tmpdir(), "blazar-static-"));
  await mkdir(join(root, "assets"));
  await writeFile(
    join(root, "index.html"),
    "<!doctype html><!-- INJECT_SESSION_REPLAY --><h1>Blazar</h1>"
  );

  const server = createBlazarServer({ staticRoot: root });
  await new Promise((resolve) => server.listen(0, resolve));

  try {
    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/`);
    const body = await response.text();

    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control"), /no-cache/);
    assert.match(body, /Blazar/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("triggers inference warmup without blocking the response path", async () => {
  let called = false;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    called = url === "http://inference.test/api/warmup";
    return new Response("ok");
  };

  try {
    triggerInferenceWarmup("http://inference.test/api/warmup");
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.equal(called, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

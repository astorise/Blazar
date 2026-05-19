import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const staticRoot = resolve(
  process.env.BLAZAR_STATIC_ROOT ?? fileURLToPath(new URL("../static", import.meta.url))
);
const port = Number.parseInt(process.env.PORT ?? "8080", 10);

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".map", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"]
]);

export function createBlazarServer(options = {}) {
  const root = options.staticRoot ?? staticRoot;

  return createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", "http://localhost");

      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { Allow: "GET, HEAD" });
        response.end();
        return;
      }

      if (url.pathname === "/") {
        await serveIndex({ request, response, root });
        return;
      }

      await serveAsset({ request, response, root, pathname: url.pathname });
    } catch (error) {
      console.error(error);
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Internal Server Error");
    }
  });
}

export async function serveIndex({ request, response, root }) {
  triggerInferenceWarmup();

  const filePath = join(root, "index.html");
  const original = await readFile(filePath, "utf8");
  const html = injectSessionReplay(original, request.headers);
  const etag = createEtag(html);

  if (request.headers["if-none-match"] === etag) {
    response.writeHead(304, cacheHeaders({ etag, kind: "html" }));
    response.end();
    return;
  }

  response.writeHead(200, {
    ...cacheHeaders({ etag, kind: "html" }),
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": Buffer.byteLength(html)
  });

  response.end(request.method === "HEAD" ? undefined : html);
}

export async function serveAsset({ request, response, root, pathname }) {
  const filePath = resolveAssetPath(root, pathname);
  if (!filePath) {
    response.writeHead(404);
    response.end();
    return;
  }

  let stats;
  try {
    stats = await stat(filePath);
  } catch {
    response.writeHead(404);
    response.end();
    return;
  }

  if (!stats.isFile()) {
    response.writeHead(404);
    response.end();
    return;
  }

  response.writeHead(200, {
    ...cacheHeaders({ kind: "asset" }),
    "Content-Type": contentTypes.get(extname(filePath)) ?? "application/octet-stream",
    "Content-Length": stats.size
  });

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  createReadStream(filePath).pipe(response);
}

export function injectSessionReplay(html, headers = {}) {
  const marker = "<!-- INJECT_SESSION_REPLAY -->";
  const enabled =
    process.env.SESSION_REPLAY_ENABLED === "true" ||
    headers["x-session-replay"] === "1";
  const src = process.env.SESSION_REPLAY_SRC;

  if (!enabled || !src || !html.includes(marker)) {
    return html;
  }

  const script = `<script type="module" src="${escapeAttribute(src)}"></script>`;
  return html.replace(marker, script);
}

export function cacheHeaders({ etag, kind }) {
  if (kind === "html") {
    return {
      "Cache-Control": "no-cache, must-revalidate",
      ETag: etag
    };
  }

  return {
    "Cache-Control": "public, max-age=31536000, immutable"
  };
}

export function triggerInferenceWarmup(warmupUrl = process.env.INFERENCE_WARMUP_URL) {
  if (!warmupUrl) {
    return;
  }

  fetch(warmupUrl, {
    method: "GET",
    signal: AbortSignal.timeout(1_000)
  }).catch(() => {});
}

function resolveAssetPath(root, pathname) {
  const safePath = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
  const filePath = resolve(root, `.${safePath}`);
  return filePath.startsWith(root) ? filePath : null;
}

function createEtag(value) {
  return `"${createHash("sha256").update(value).digest("base64url")}"`;
}

function escapeAttribute(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  createBlazarServer().listen(port, () => {
    console.log(`Blazar FaaS listening on :${port}`);
  });
}

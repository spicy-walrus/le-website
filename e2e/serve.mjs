// Serves a build folder (default dist/; Playwright uses dist-test/) for Playwright the way Netlify does: /path/ → /path/index.html, unknown → 404.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const port = Number(process.argv[2] ?? 4321);
const root = join(import.meta.dirname, "..", process.argv[3] ?? "dist");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".xml": "application/xml", ".woff2": "font/woff2", ".wasm": "application/wasm", ".pf_meta": "application/octet-stream" };

const fileFor = (url) => {
  const path = normalize(decodeURIComponent(new URL(url, "http://x").pathname));
  if (path.includes("..")) return null;
  const full = join(root, path);
  try {
    return statSync(full).isDirectory() ? join(full, "index.html") : full;
  } catch {
    return null;
  }
};

createServer((req, res) => {
  const file = fileFor(req.url ?? "/");
  try {
    if (!file || !statSync(file).isFile()) throw new Error("missing");
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" }).end("not found");
  }
}).listen(port, "127.0.0.1", () => console.log(`serving dist on http://localhost:${port}`));

// ONE server: serves the website and stores the shared public message board.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "messages.json");
const MAX_MESSAGES = 5000;
const MAX_BODY = 12000;

fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf8");

function readMessages() {
  try {
    const value = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
function send(res, status, data, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
  res.end(JSON.stringify(data));
}
function contentType(file) {
  return ({ ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8" })[path.extname(file)] || "application/octet-stream";
}
function serveFile(req, res) {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const requested = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const file = path.resolve(ROOT, requested);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT, "index.html")) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(file, (err, contents) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": contentType(file), "X-Content-Type-Options": "nosniff" });
    res.end(contents);
  });
}
const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/messages") && req.method === "GET") {
    const messages = readMessages().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return send(res, 200, { messages });
  }
  if (req.url === "/api/messages" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > MAX_BODY) {
        send(res, 413, { error: "Message is too large." });
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        const parsed = JSON.parse(body || "{}");
        const text = typeof parsed.text === "string" ? parsed.text.trim() : "";
        if (!text) return send(res, 400, { error: "Write a message first." });
        if (text.length > 1000) return send(res, 400, { error: "Messages must be 1000 characters or fewer." });
        const messages = readMessages();
        messages.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text, createdAt: new Date().toISOString() });
        const kept = messages.slice(-MAX_MESSAGES);
        fs.writeFileSync(DATA_FILE, JSON.stringify(kept, null, 2), "utf8");
        return send(res, 201, { messages: kept.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
      } catch {
        return send(res, 400, { error: "Invalid message. Please try again." });
      }
    });
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405); return res.end("Method not allowed");
  }
  serveFile(req, res);
});
server.listen(PORT, "0.0.0.0", () => {
  console.log(`ONE is running at http://localhost:${PORT}`);
});

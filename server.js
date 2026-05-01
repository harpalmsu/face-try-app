import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { LOOKS, MODEL_SLUG, getLookById } from "./src/looks.js";
import { OpenRouterError, generateBeautyPreview, validateImageDataUrl } from "./src/openrouter.js";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const PUBLIC_DIR = join(__dirname, "public");

function loadEnvFile() {
  try {
    const envText = readFileSync(join(__dirname, ".env"), "utf8");
    for (const line of envText.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;

      const separator = trimmed.indexOf("=");
      if (separator === -1) continue;

      const key = trimmed.slice(0, separator).trim();
      const value = trimmed.slice(separator + 1).trim().replace(/^["']|["']$/g, "");
      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  } catch {
    // .env is optional. Production hosts usually provide environment variables directly.
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT || 5173);
const HOST = process.env.HOST || "127.0.0.1";
const MAX_BODY_BYTES = 14 * 1024 * 1024;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("Request is too large. Use an image under 10 MB."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error("Invalid JSON request."));
      }
    });

    req.on("error", reject);
  });
}

async function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const safePath = normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const file = await readFile(filePath);
    const type = MIME_TYPES[extname(filePath)] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": type,
      "Cache-Control": "no-store"
    });
    res.end(file);
  } catch {
    const fallback = await readFile(join(PUBLIC_DIR, "index.html"));
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[".html"],
      "Cache-Control": "no-store"
    });
    res.end(fallback);
  }
}

async function handleApi(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    sendJson(res, 200, {
      ok: true,
      model: MODEL_SLUG,
      apiKeyConfigured: Boolean(process.env.OPENROUTER_API_KEY)
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/looks") {
    sendJson(res, 200, {
      model: MODEL_SLUG,
      looks: LOOKS
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/generate") {
    try {
      const body = await readJsonBody(req);
      const look = getLookById(body.lookId);

      if (!look) {
        sendJson(res, 400, { error: "Choose a valid look." });
        return;
      }

      validateImageDataUrl(body.imageDataUrl);

      const result = await generateBeautyPreview({
        apiKey: process.env.OPENROUTER_API_KEY,
        look,
        imageDataUrl: body.imageDataUrl,
        siteUrl: process.env.OPENROUTER_SITE_URL,
        appName: process.env.OPENROUTER_APP_NAME
      });

      sendJson(res, 200, {
        look,
        model: result.model,
        imageDataUrl: result.imageUrl,
        text: result.text
      });
    } catch (error) {
      const status = error instanceof OpenRouterError ? error.status : 400;
      const response = {
        error: error instanceof Error ? error.message : "Could not generate this preview."
      };

      if (error instanceof OpenRouterError) {
        response.provider = error.provider;
        response.code = error.code;
        response.upstreamError = error.upstreamError;
      }

      console.error("Generate error:", response);
      sendJson(res, status >= 400 && status < 600 ? status : 502, response);
    }
    return;
  }

  sendJson(res, 404, { error: "API route not found." });
}

const server = createServer(async (req, res) => {
  try {
    if (req.url?.startsWith("/api/")) {
      await handleApi(req, res);
      return;
    }
    await serveStatic(req, res);
  } catch (error) {
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : "Server error."
    });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`FaceTry running at http://${HOST}:${PORT}`);
  console.log(`OpenRouter model: ${MODEL_SLUG}`);
  if (!process.env.OPENROUTER_API_KEY) {
    console.log("OPENROUTER_API_KEY is not set. Generation will show a setup error.");
  }
});

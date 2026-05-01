import { MODEL_SLUG, buildBeautyPrompt } from "./looks.js";
import { request } from "node:https";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export class OpenRouterError extends Error {
  constructor(message, { status = 502, code, provider, upstreamError } = {}) {
    super(message);
    this.name = "OpenRouterError";
    this.status = status;
    this.code = code;
    this.provider = provider;
    this.upstreamError = upstreamError;
  }
}

export function validateImageDataUrl(imageDataUrl) {
  if (typeof imageDataUrl !== "string") {
    throw new Error("Image is required.");
  }

  const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error("Upload a valid JPEG, PNG, or WebP image.");
  }

  const mimeType = match[1].toLowerCase();
  if (!SUPPORTED_IMAGE_TYPES.has(mimeType)) {
    throw new Error("Only JPEG, PNG, and WebP images are supported.");
  }

  const approxBytes = Math.floor((match[2].length * 3) / 4);
  if (approxBytes > 10 * 1024 * 1024) {
    throw new Error("Image is too large. Please use an image under 10 MB.");
  }

  return { mimeType, approxBytes };
}

export function extractImageUrl(openRouterResult) {
  const message = openRouterResult?.choices?.[0]?.message;
  const images = message?.images || message?.image_urls || [];

  for (const image of images) {
    const url = image?.image_url?.url || image?.imageUrl?.url || image?.url;
    if (typeof url === "string" && url.startsWith("data:image/")) {
      return url;
    }
  }

  const content = message?.content;
  if (Array.isArray(content)) {
    for (const part of content) {
      const url = part?.image_url?.url || part?.imageUrl?.url || part?.url;
      if (typeof url === "string" && url.startsWith("data:image/")) {
        return url;
      }
    }
  }

  return null;
}

function extractUpstreamError(raw) {
  if (raw === undefined || raw === null) return "";
  if (typeof raw === "string") return raw;

  if (typeof raw === "object") {
    const direct =
      raw.message ||
      raw.error?.message ||
      raw.error ||
      raw.detail ||
      raw.details ||
      raw.reason ||
      raw.status;

    if (typeof direct === "string") return direct;

    try {
      return JSON.stringify(raw);
    } catch {
      return "";
    }
  }

  return String(raw);
}

export function buildOpenRouterError(response) {
  const error = response?.data?.error || {};
  const metadata = error.metadata || {};
  const provider = metadata.provider_name || response?.data?.provider;
  const upstreamError = extractUpstreamError(metadata.raw);
  const numericCode = Number(error.code);
  const status = Number.isFinite(numericCode) ? numericCode : Number(response?.status || 502);
  const baseMessage = error.message || response?.data?.message || "OpenRouter request failed.";

  const message =
    upstreamError && upstreamError !== baseMessage
      ? `${baseMessage}: ${upstreamError}`
      : baseMessage;

  return new OpenRouterError(message, {
    status,
    code: error.code,
    provider,
    upstreamError
  });
}

export function createOpenRouterPayload({ look, imageDataUrl, imageConfig = null }) {
  const payload = {
    model: MODEL_SLUG,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: buildBeautyPrompt(look)
          },
          {
            type: "image_url",
            image_url: {
              url: imageDataUrl
            }
          }
        ]
      }
    ],
    modalities: ["image", "text"],
    stream: false
  };

  if (imageConfig) {
    payload.image_config = imageConfig;
  }

  return payload;
}

function postJson(url, headers, payload) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const body = JSON.stringify(payload);

    const req = request(
      {
        method: "POST",
        hostname: target.hostname,
        path: `${target.pathname}${target.search}`,
        headers: {
          ...headers,
          "Content-Length": Buffer.byteLength(body)
        }
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf8");
          let data;
          try {
            data = raw ? JSON.parse(raw) : {};
          } catch {
            data = { raw };
          }
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            data
          });
        });
      }
    );

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

export async function generateBeautyPreview({
  apiKey,
  look,
  imageDataUrl,
  siteUrl,
  appName,
  imageConfig = null,
  requestImpl = postJson
}) {
  if (!apiKey) {
    throw new Error("Missing OPENROUTER_API_KEY. Add it to your environment and restart the server.");
  }

  validateImageDataUrl(imageDataUrl);

  const payload = createOpenRouterPayload({ look, imageDataUrl, imageConfig });

  const response = await requestImpl(
    OPENROUTER_URL,
    {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": siteUrl || "http://localhost:5173",
      "X-Title": appName || "FaceTry"
    },
    payload
  );

  if (!response.ok || response.data?.error) {
    throw buildOpenRouterError(response);
  }

  const imageUrl = extractImageUrl(response.data);
  if (!imageUrl) {
    throw new Error("OpenRouter did not return an edited image for this look.");
  }

  return {
    imageUrl,
    text: response.data?.choices?.[0]?.message?.content || "",
    model: MODEL_SLUG
  };
}

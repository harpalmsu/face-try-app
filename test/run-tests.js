import assert from "node:assert/strict";
import { LOOKS, buildBeautyPrompt, MODEL_SLUG } from "../src/looks.js";
import {
  buildOpenRouterError,
  createOpenRouterPayload,
  extractImageUrl,
  validateImageDataUrl
} from "../src/openrouter.js";

const tests = [
  [
    "uses requested OpenRouter model slug",
    () => {
      assert.equal(MODEL_SLUG, "google/gemini-3.1-flash-image-preview");
    }
  ],
  [
    "defines 20 predefined looks",
    () => {
      assert.equal(LOOKS.length, 20);
      assert.equal(new Set(LOOKS.map((look) => look.id)).size, 20);
    }
  ],
  [
    "beauty prompt preserves identity and avoids aggressive edits",
    () => {
      const prompt = buildBeautyPrompt(LOOKS[0]);
      assert.match(prompt, /Preserve the same person/);
      assert.match(prompt, /not aggressive/);
      assert.match(prompt, /Do not add text/);
    }
  ],
  [
    "validates supported image data urls",
    () => {
      assert.doesNotThrow(() => validateImageDataUrl("data:image/jpeg;base64,AAAA"));
      assert.throws(() => validateImageDataUrl("data:image/bmp;base64,AAAA"), /Only JPEG/);
      assert.throws(() => validateImageDataUrl("not-an-image"), /valid JPEG/);
    }
  ],
  [
    "extracts generated image urls from OpenRouter message images",
    () => {
      const result = {
        choices: [
          {
            message: {
              images: [
                {
                  image_url: {
                    url: "data:image/png;base64,abc"
                  }
                }
              ]
            }
          }
        ]
      };

      assert.equal(extractImageUrl(result), "data:image/png;base64,abc");
    }
  ],
  [
    "preserves OpenRouter provider error metadata",
    () => {
      const error = buildOpenRouterError({
        ok: false,
        status: 502,
        data: {
          error: {
            code: 502,
            message: "Provider returned error",
            metadata: {
              provider_name: "Google",
              raw: {
                error: {
                  message: "The image input was rejected."
                }
              }
            }
          }
        }
      });

      assert.equal(error.status, 502);
      assert.equal(error.provider, "Google");
      assert.match(error.message, /Provider returned error/);
      assert.match(error.message, /image input was rejected/);
    }
  ],
  [
    "builds a safe image editing payload without image_config by default",
    () => {
      const payload = createOpenRouterPayload({
        look: LOOKS[0],
        imageDataUrl: "data:image/jpeg;base64,AAAA"
      });

      assert.equal(payload.model, MODEL_SLUG);
      assert.deepEqual(payload.modalities, ["image", "text"]);
      assert.equal(payload.image_config, undefined);
      assert.equal(payload.messages[0].content[0].type, "text");
      assert.equal(payload.messages[0].content[1].type, "image_url");
    }
  ],
  [
    "keeps numeric HTTP status when OpenRouter code is a string",
    () => {
      const error = buildOpenRouterError({
        ok: false,
        status: 400,
        data: {
          error: {
            code: "INVALID_ARGUMENT",
            message: "Request contains an invalid argument."
          }
        }
      });

      assert.equal(error.status, 400);
      assert.equal(error.code, "INVALID_ARGUMENT");
    }
  ]
];

let passed = 0;
for (const [name, run] of tests) {
  try {
    run();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    console.error(error);
    process.exitCode = 1;
    break;
  }
}

if (process.exitCode !== 1) {
  console.log(`${passed} tests passed`);
}

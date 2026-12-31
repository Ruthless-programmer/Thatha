import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

// Audio TTS requires v1beta for gemini-3.8-flash-lite-tts.
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Shared text/multimodal client for optional translation checks.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const ALLOWED_VOICES = new Set(["Kore", "Puck", "Charon", "Fenrir", "Zephyr"]);

interface CachedAudio {
  audioBase64: string;
  mimeType: string;
}

const ttsCache = new Map<string, CachedAudio>();
const MAX_CACHE_ENTRIES = 24;

function setCache(key: string, value: CachedAudio) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, value);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // Health endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Server-side Gemini TTS for Telugu comic narration
  app.post("/api/tts", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "తెలుగు వాయిస్ సేవ అందుబాటులో లేదు. దయచేసి API కీని తనిఖీ చేయండి.",
          errorEn: "Telugu voice service is unavailable. Please configure GEMINI_API_KEY in Settings > Secrets.",
        });
      }

      const requestedLang = req.body?.language === "en-US" ? "en-US" : "te-IN";
      const rawSegments: unknown[] | null = Array.isArray(req.body?.segments)
        ? req.body.segments
        : null;
      const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";

      if (rawSegments && rawSegments.length > 0) {
        interface RawSegment {
          text: string;
          speaker?: string;
          style?: string;
        }
        interface SanitizedSegment {
          speaker: "Narrator" | "Thatha";
          text: string;
          style: string;
        }

        const sanitizedSegments: SanitizedSegment[] = rawSegments
          .filter(
            (seg: unknown): seg is RawSegment =>
              Boolean(seg) &&
              typeof seg === "object" &&
              typeof (seg as RawSegment).text === "string" &&
              (seg as RawSegment).text.trim().length > 0,
          )
          .slice(0, 32)
          .map((seg: RawSegment): SanitizedSegment => ({
            speaker: seg.speaker === "Thatha" ? "Thatha" : "Narrator",
            text: seg.text.trim(),
            style:
              typeof seg.style === "string" && seg.style.trim()
                ? seg.style.trim()
                : seg.speaker === "Thatha"
                  ? requestedLang === "en-US"
                    ? "Warm, lovable, witty grandfather with joyful energy"
                    : "Warm, lovable, witty Telugu grandfather with joyful energy"
                  : requestedLang === "en-US"
                    ? "Expressive, heartfelt storyteller reading a family birthday tribute comic"
                    : "Expressive, warm Telugu storyteller reading a family birthday tribute comic",
          }));

        const totalLen = sanitizedSegments.reduce((acc: number, s: SanitizedSegment) => acc + s.text.length, 0);
        if (sanitizedSegments.length === 0) {
          return res.status(400).json({
            error: "చదవడానికి వచనం అవసరం.",
            errorEn: "Text is required for speech generation.",
          });
        }
        if (totalLen > 5000) {
          return res.status(400).json({
            error: "వచనం చాలా పొడవుగా ఉంది.",
            errorEn: "Text exceeds the 5000 character limit.",
          });
        }

        const cacheKey = `v3-multi::${requestedLang}::${JSON.stringify(sanitizedSegments)}`;
        const cached = ttsCache.get(cacheKey);
        if (cached) {
          return res.json({
            audioBase64: cached.audioBase64,
            mimeType: cached.mimeType,
            cached: true,
          });
        }

        const interaction = await audioAi.interactions.create({
          model: "gemini-3.8-flash-tts",
          input: sanitizedSegments.map((seg) => ({
            type: "text" as const,
            text: `${seg.speaker}: ${seg.text}`,
            annotations: [
              {
                type: "speech_metadata" as const,
                speaker: seg.speaker,
                style: seg.style,
              },
            ],
          })),
          response_format: { type: "audio" },
          generation_config: {
            speech_config: {
              speakers: [
                { speaker: "Narrator", voice: "Kore" },
                { speaker: "Thatha", voice: "Charon" },
              ],
            },
          },
          store: false,
        });

        const audio = interaction.output_audio;
        if (!audio?.data) {
          return res.status(502).json({
            error: "ఆడియోను రూపొందించలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.",
            errorEn: "No audio data was returned by the voice service. Please try again.",
          });
        }

        const payload: CachedAudio = {
          audioBase64: audio.data,
          mimeType: audio.mime_type || "audio/wav",
        };
        setCache(cacheKey, payload);
        return res.json(payload);
      }

      if (!rawText) {
        return res.status(400).json({
          error: "చదవడానికి తెలుగు వచనం అవసరం.",
          errorEn: "Text is required for speech generation.",
        });
      }

      if (rawText.length > 2500) {
        return res.status(400).json({
          error: "వచనం చాలా పొడవుగా ఉంది.",
          errorEn: "Text exceeds the 2500 character limit.",
        });
      }

      const requestedVoice = typeof req.body?.voice === "string" ? req.body.voice : "Kore";
      const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : "Kore";
      const cacheKey = `v3-single::${requestedLang}::${voice}::${rawText}`;

      const cached = ttsCache.get(cacheKey);
      if (cached) {
        return res.json({
          audioBase64: cached.audioBase64,
          mimeType: cached.mimeType,
          cached: true,
        });
      }

      const stylePrompt =
        requestedLang === "en-US"
          ? "Warm, expressive, heartfelt narrator reading a grandfather's 82nd birthday tribute comic about his 42 years at Bhilai Steel Plant with lively pacing."
          : "Warm, expressive, affectionate Telugu storyteller reading a grandfather's 82nd birthday tribute comic about his 42 years at Bhilai Steel Plant with clear pronunciation and lively pacing.";

      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-tts",
        input: [
          {
            type: "text",
            text: rawText,
            annotations: [
              {
                type: "speech_metadata",
                style: stylePrompt,
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language: requestedLang,
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        return res.status(502).json({
          error: "ఆడియోను రూపొందించలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.",
          errorEn: "No audio data was returned by the voice service. Please try again.",
        });
      }

      const payload: CachedAudio = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
      };
      setCache(cacheKey, payload);

      return res.json(payload);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.error("TTS API error:", message);

      if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
        return res.status(429).json({
          error: "వాయిస్ పరిమితి ముగిసింది. కొద్దిసేపు ఆగి మళ్లీ ప్రయత్నించండి.",
          errorEn: "Rate limit reached. Please wait a moment and try again.",
        });
      }

      if (message.includes("403") || message.includes("API_KEY_INVALID")) {
        return res.status(403).json({
          error: "API కీ తప్పుగా ఉంది. దయచేసి సెట్టింగ్‌లలో తనిఖీ చేయండి.",
          errorEn: "Invalid API key. Please check Settings > Secrets.",
        });
      }

      return res.status(500).json({
        error: "తెలుగు వాయిస్ ప్లే చేయడంలో సమస్య ఎదురైంది. దయచేసి మళ్లీ ప్రయత్నించండి.",
        errorEn: "Failed to generate Telugu narration. Please try again.",
      });
    }
  });

  // Server-side comic image reader & Telugu translator verification endpoint
  app.post("/api/read-comic", async (_req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "అనువాద సేవ అందుబాటులో లేదు.",
          errorEn: "Translation service unavailable. Please configure GEMINI_API_KEY in Settings > Secrets.",
        });
      }

      const comicPath = path.resolve(__dirname, "public/assets/aistudio/image_f75ac0d0.png");
      if (!fs.existsSync(comicPath)) {
        return res.status(404).json({
          error: "కామిక్ చిత్రం కనుగొనబడలేదు.",
          errorEn: "Comic image file not found on the server.",
        });
      }

      const imageBase64 = fs.readFileSync(comicPath).toString("base64");
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: [
          {
            type: "image",
            mime_type: "image/png",
            data: imageBase64,
          },
          {
            type: "text",
            text:
              "Read every panel of this 3x3 (9-panel) comic image in reading order (row by row, left to right, panels 1 to 9). " +
              "Return a JSON array of objects, each with keys: panelNumber (integer), english (exact English text in that panel), " +
              "and telugu (accurate, warm, natural Telugu translation of that panel's text).",
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "array",
            items: {
              type: "object",
              properties: {
                panelNumber: { type: "integer" },
                english: { type: "string" },
                telugu: { type: "string" },
              },
              required: ["panelNumber", "english", "telugu"],
            },
          },
        },
        store: false,
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || "[]");
      return res.json({ panels: parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.error("Read comic API error:", message);
      return res.status(500).json({
        error: "కామిక్‌ను అనువదించడంలో సమస్య వచ్చింది.",
        errorEn: "Could not read and translate the comic right now.",
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal server startup error:", err);
  process.exit(1);
});

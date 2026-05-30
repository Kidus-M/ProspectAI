import { cleanMarkdown } from "@/lib/utils";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string } }
      >;
};

export class OpenRouterError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "OpenRouterError";
    this.status = status;
  }
}

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const textModel = process.env.OPENROUTER_TEXT_MODEL || "deepseek/deepseek-v4-flash:free";
const fallbackTextModels = (process.env.OPENROUTER_FALLBACK_TEXT_MODELS || "moonshotai/kimi-k2.6:free,nvidia/nemotron-nano-9b-v2:free")
  .split(",")
  .map((model) => model.trim())
  .filter(Boolean);
const visionModel = process.env.OPENROUTER_VISION_MODEL || "google/gemma-4-26b-a4b-it:free";

function apiKey() {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is missing. Add it to .env.local to use AI features.");
  }
  return process.env.OPENROUTER_API_KEY;
}

async function openRouter(messages: ChatMessage[], model = textModel) {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.BETTER_AUTH_URL || "http://localhost:3000",
      "X-Title": "ProspectAI"
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.75
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    let message = detail;
    try {
      const parsed = JSON.parse(detail);
      message = parsed.error?.message ?? detail;
    } catch {
      message = detail;
    }
    throw new OpenRouterError(`${model}: ${message}`, response.status);
  }

  const data = await response.json();
  return cleanMarkdown(data.choices?.[0]?.message?.content ?? "");
}

export async function generateMessage(systemPrompt: string, context: string, conversationHistory: string[] = []) {
  const history = conversationHistory.length
    ? `\n\nConversation history:\n${conversationHistory.map((item, index) => `${index + 1}. ${item}`).join("\n")}`
    : "";

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: `${context}${history}` }
  ];
  const models = Array.from(new Set([textModel, ...fallbackTextModels]));
  let lastError: unknown;

  for (const model of models) {
    try {
      return await openRouter(messages, model);
    } catch (error) {
      lastError = error;
      if (!(error instanceof OpenRouterError) || !canTryNextModel(error)) {
        throw error;
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error("All OpenRouter text models failed.");
}

function canTryNextModel(error: OpenRouterError) {
  if ([404, 429, 502, 503].includes(error.status)) return true;
  const message = error.message.toLowerCase();
  return message.includes("no endpoints found") || message.includes("no allowed providers") || message.includes("rate-limited");
}

export async function synthesizeProspectContext(sources: { sourceType: string; extractedContent: string }[]) {
  if (!sources.length) return "";
  return openRouter([
    {
      role: "system",
      content:
        "Synthesize a prospect research brief for personalized outreach. Extract role, priorities, proof points, recent work, likely pains, and safe personalization hooks. Avoid unsupported claims."
    },
    {
      role: "user",
      content: sources.map((source) => `## ${source.sourceType}\n${source.extractedContent}`).join("\n\n")
    }
  ]);
}

export async function synthesizeProspectContextSafe(sources: { sourceType: string; extractedContent: string }[]) {
  const fallback = cleanMarkdown(
    sources
      .filter((source) => source.extractedContent)
      .map((source) => `## ${source.sourceType}\n${source.extractedContent}`)
      .join("\n\n")
  );

  try {
    return {
      synthesizedContext: await synthesizeProspectContext(sources),
      warning: null
    };
  } catch (error) {
    const message =
      error instanceof OpenRouterError && error.status === 429
        ? "OpenRouter is temporarily rate-limited. Saved the prospect with extracted source text; retry synthesis shortly or switch OPENROUTER_TEXT_MODEL."
        : error instanceof Error
          ? `AI synthesis failed: ${error.message}`
          : "AI synthesis failed.";

    return {
      synthesizedContext: fallback,
      warning: message
    };
  }
}

export async function extractFromScreenshot(imageBase64: string) {
  const imageUrl = imageBase64.startsWith("data:") ? imageBase64 : `data:image/png;base64,${imageBase64}`;
  const result = await openRouter(
    [
      {
        role: "system",
        content:
          "Extract structured public profile information from this screenshot. Return compact JSON with name, title, company, location, summary, experienceHighlights, educationHighlights, and notableSignals."
      },
      {
        role: "user",
        content: [
          { type: "text", text: "Read this LinkedIn/profile screenshot and extract useful outreach context." },
          { type: "image_url", image_url: { url: imageUrl } }
        ]
      }
    ],
    visionModel
  );

  try {
    return JSON.parse(result);
  } catch {
    return { raw: result };
  }
}

export async function explainConcept(concept: "offering" | "prompt") {
  const fallback =
    concept === "offering"
      ? "An offering is the product, service, or collaboration angle you want to introduce."
      : "A prompt tells the AI the voice, structure, and boundaries it should follow.";

  try {
    return await openRouter([
      { role: "system", content: "Explain SaaS workflow concepts in one short, practical paragraph." },
      { role: "user", content: `Explain what a ${concept} is in ProspectAI.` }
    ]);
  } catch {
    return fallback;
  }
}

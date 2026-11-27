import { GoogleGenerativeAI } from "@google/generative-ai";
import { resolveApiKey } from "../store/useSettingsStore";
import type { AIEnhanceOptions, AIStyle } from "../constants/aiStyles";

export const MODEL_NAME =
  import.meta.env.VITE_GEMINI_MODEL || "gemini-3.1-flash-image";

const createPlaceholder = (
  width: number,
  height: number,
  color: string = "#374151",
): string => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
  }
  return canvas.toDataURL("image/png");
};

export const buildEnhancePrompt = (
  style: AIStyle,
  options?: AIEnhanceOptions,
): string => {
  let finalPrompt = style.prompt;

  if (options?.layout) {
    finalPrompt += ` ${options.layout.instruction}`;
  }

  const textParts: string[] = [];

  if (options?.title) {
    textParts.push(`title: "${options.title}"`);
  }
  if (options?.dj) {
    textParts.push(`artist/DJ name: "${options.dj}"`);
  }
  if (options?.extra) {
    textParts.push(`additional info: "${options.extra}"`);
  }

  if (textParts.length > 0) {
    const textInstruction = options?.fontStyle
      ? options.fontStyle.instruction
      : style.textInstructions;

    let placementInstruction =
      "Ensure all provided text is clearly legible, integrated naturally into the design, and follows the style's typical placement.";

    const layout = options?.layout;
    if (layout) {
      placementInstruction = `Place the primary text INSIDE the ${layout.placementTarget} created above.`;
    }

    const strictTextRule =
      "CRITICAL: Do NOT add any text, words, or labels to the image other than the exact values provided. Do not invent subtitles, tracklists, or release years.";

    finalPrompt += ` Add the following text elements to the image: ${textParts.join(", ")}. ${textInstruction} ${placementInstruction} ${strictTextRule}`;
  }

  return finalPrompt;
};

interface GeminiResponseLike {
  candidates?: {
    finishReason?: string;
    content?: {
      parts?: {
        text?: string;
        inlineData?: { mimeType: string; data: string };
      }[];
    };
  }[];
  promptFeedback?: { blockReason?: string };
}

/**
 * Finds the generated image in a Gemini response. The image part is not
 * guaranteed to be first; models may emit a text part before it.
 */
export const extractImageDataUrl = (response: GeminiResponseLike): string => {
  if (response.promptFeedback?.blockReason) {
    throw new Error(
      `Gemini blocked the request: ${response.promptFeedback.blockReason}`,
    );
  }

  const candidate = response.candidates?.[0];
  if (!candidate) {
    throw new Error("No candidates returned from Gemini");
  }

  const imagePart = candidate.content?.parts?.find((part) => part.inlineData);
  if (!imagePart?.inlineData) {
    const reason = candidate.finishReason
      ? ` (finish reason: ${candidate.finishReason})`
      : "";
    throw new Error(
      `No image data found in response${reason}. The model '${MODEL_NAME}' may not support image-to-image output. Ensure you are using a model that supports image generation/multimodal output.`,
    );
  }

  const { mimeType, data } = imagePart.inlineData;
  return `data:${mimeType};base64,${data}`;
};

/** True when no usable Gemini key is configured and results are simulated. */
export const isMockMode = (): boolean => !resolveApiKey("gemini");

/** Resolves after `ms`, or rejects with an AbortError if `signal` fires. */
const abortableDelay = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

export const AIService = {
  enhanceMosaic: async (
    base64Image: string,
    style: AIStyle,
    options?: AIEnhanceOptions,
    signal?: AbortSignal,
  ): Promise<string> => {
    const apiKey = resolveApiKey("gemini");
    const mockMode = !apiKey;

    const finalPrompt = buildEnhancePrompt(style, options);

    if (mockMode) {
      console.log("AI Service: Running in MOCK mode with prompt:", finalPrompt);
      await abortableDelay(2000, signal);
      if (style.kind === "mixtape") {
        const { createMockCassette } = await import("./mockCassette");
        return createMockCassette(style.id, options);
      }
      return base64Image;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });

    const base64Data = base64Image.split(",")[1];

    const result = await model.generateContent(
      [
        finalPrompt,
        {
          inlineData: {
            data: base64Data,
            mimeType: "image/png",
          },
        },
      ],
      { signal },
    );

    return extractImageDataUrl(result.response);
  },

  generateMixtape: async (
    style: AIStyle,
    options?: AIEnhanceOptions,
    signal?: AbortSignal,
  ): Promise<string> => {
    const placeholder = createPlaceholder(600, 400);
    return AIService.enhanceMosaic(placeholder, style, options, signal);
  },
};

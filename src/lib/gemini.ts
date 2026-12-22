export interface InlineImageInput {
  mimeType: string;
  base64: string;
}

interface GeminiGenerateParams {
  prompt: string;
  images?: InlineImageInput[];
  responseSchema: unknown;
  temperature?: number;
}

/**
 * Calls Google Gemini REST API with structured JSON output.
 * Uses native fetch so no extra SDK version conflicts occur.
 */
export async function callGeminiStructured<T>({
  prompt,
  images = [],
  responseSchema,
  temperature = 0.2,
}: GeminiGenerateParams): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("MISSING_GEMINI_API_KEY");
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const parts: Array<
    | { text: string }
    | { inline_data: { mime_type: string; data: string } }
  > = [{ text: prompt }];

  for (const img of images) {
    const cleanBase64 = img.base64.includes(",")
      ? img.base64.split(",")[1]
      : img.base64;
    parts.push({
      inline_data: {
        mime_type: img.mimeType || "image/jpeg",
        data: cleanBase64,
      },
    });
  }

  const requestBody = JSON.stringify({
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const retryDelaysMs = [0, 1200, 2500];
  let response: Response | null = null;
  let lastErrorText = "";

  for (let attempt = 0; attempt < retryDelaysMs.length; attempt++) {
    if (retryDelaysMs[attempt] > 0) {
      await new Promise((resolve) =>
        setTimeout(resolve, retryDelaysMs[attempt])
      );
    }

    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: requestBody,
    });

    if (response.ok) {
      break;
    }

    lastErrorText = await response.text();
    const isTransient = response.status === 429 || response.status === 503;
    if (!isTransient || attempt === retryDelaysMs.length - 1) {
      if (response.status === 503) {
        throw new Error(
          `Gemini (${model}) is temporarily overloaded (503). Please try again in a few seconds.`
        );
      }
      throw new Error(`Gemini API error (${response.status}): ${lastErrorText}`);
    }
  }

  if (!response || !response.ok) {
    throw new Error(`Gemini API error: ${lastErrorText || "Request failed."}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
  }

  return JSON.parse(rawText) as T;
}

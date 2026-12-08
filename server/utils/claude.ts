import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { extractionSchema, type Extraction } from "#shared/utils/receipt";
import { EXTRACTION_PROMPT } from "./prompt";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
type ImageType = (typeof IMAGE_TYPES)[number];

export const DEFAULT_MODEL = "claude-sonnet-5-5";

export function isAiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export function aiModel(): string {
  return process.env.AI_MODEL || DEFAULT_MODEL;
}

export async function extractWithClaude(data: Buffer, mediaType: string): Promise<Extraction> {
  const client = new Anthropic();
  const base64 = data.toString("base64");
  const document =
    mediaType === "application/pdf"
      ? ({ type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } } as const)
      : ({ type: "image", source: { type: "base64", media_type: mediaType as ImageType, data: base64 } } as const);

  const started = Date.now();
  const message = await client.messages.parse({
    model: aiModel(),
    max_tokens: 2048,
    system: EXTRACTION_PROMPT,
    messages: [{ role: "user", content: [document, { type: "text", text: "Extract this receipt." }] }],
    output_config: { format: zodOutputFormat(extractionSchema) },
  });

  console.info(
    `[extract] ${message.usage.input_tokens} in / ${message.usage.output_tokens} out, ${Date.now() - started}ms`,
  );

  if (!message.parsed_output) throw new Error("The model returned no structured result.");
  return message.parsed_output;
}

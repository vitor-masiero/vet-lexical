import { z } from "zod";

const wordExampleSchema = z.union([
  z.string().transform((texto) => ({ texto, fonte: "" })),
  z.object({ texto: z.string(), fonte: z.string().default("") }),
]);

export const wordDefinitionSchema = z.object({
  termo: z.string().default(""),
  definicao: z.string(),
  exemplos: z.array(wordExampleSchema).default([]),
  sinonimos: z.array(z.string()).default([]),
  observacao: z.string().optional().default(""),
  tagsSugeridas: z.array(z.string()).optional().default([]),
});

export type WordDefinition = z.infer<typeof wordDefinitionSchema>;

const flashcardSchema = z.object({
  frente: z.string(),
  verso: z.string(),
});

const flashcardsSchema = z.array(flashcardSchema);

export interface GeneratedFlashcard {
  front: string;
  back: string;
}

export function stripCodeFences(text: string): string {
  return text
    .replace(/```[a-z0-9_-]*[ \t]*\r?\n?/gi, "")
    .replace(/```/g, "")
    .trim();
}

export function extractJson(text: string): string {
  const cleaned = stripCodeFences(text);

  if (cleaned.startsWith("{") || cleaned.startsWith("[")) {
    const closing = cleaned.startsWith("{") ? "}" : "]";
    const end = cleaned.lastIndexOf(closing);
    return end !== -1 ? cleaned.slice(0, end + 1) : cleaned;
  }

  const firstObject = cleaned.indexOf("{");
  const firstArray = cleaned.indexOf("[");

  if (firstArray !== -1 && (firstObject === -1 || firstArray < firstObject)) {
    const end = cleaned.lastIndexOf("]");
    if (end > firstArray) return cleaned.slice(firstArray, end + 1);
  }

  if (firstObject !== -1) {
    const end = cleaned.lastIndexOf("}");
    if (end > firstObject) return cleaned.slice(firstObject, end + 1);
  }

  return cleaned;
}

export function parseWordDefinition(
  text: string,
  requestedTerm: string,
): WordDefinition {
  try {
    const parsed = JSON.parse(extractJson(text));
    const result = wordDefinitionSchema.parse(parsed);
    return {
      ...result,
      termo: result.termo.trim() || requestedTerm.trim(),
    };
  } catch {
    return {
      termo: requestedTerm.trim(),
      definicao: stripCodeFences(text),
      exemplos: [],
      sinonimos: [],
      observacao: "",
      tagsSugeridas: [],
    };
  }
}

export function parseGeneratedFlashcards(text: string): GeneratedFlashcard[] {
  const parsed = JSON.parse(extractJson(text)) as {
    cards?: unknown;
    flashcards?: unknown;
  };
  const rawArray = Array.isArray(parsed)
    ? parsed
    : (parsed?.cards ?? parsed?.flashcards);

  const cards = flashcardsSchema.parse(rawArray);
  return cards.map((c) => ({
    front: c.frente.trim(),
    back: c.verso.trim(),
  }));
}

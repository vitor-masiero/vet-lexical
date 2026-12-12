import { z } from "zod";

export const HealthResponseSchema = z
  .object({
    status: z.literal("ok"),
  })
  .strict();

export const ErrorResponseSchema = z
  .object({
    error: z.string().trim().min(1),
  })
  .strict();

export const GlossaryCreateSchema = z.object({
  term: z.string().trim().min(1).max(200),
  definition: z.string().trim().min(1),
  examples: z.array(z.string()).default([]),
  synonyms: z.array(z.string()).default([]),
  note: z.string().trim().optional().default(""),
});

export const GlossaryEntryResponseSchema = z.object({
  id: z.string().min(1),
  term: z.string().min(1),
  definition: z.string().min(1),
  examples: z.array(z.string()),
  synonyms: z.array(z.string()),
  note: z.string().nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const FlashcardCreateSchema = z.object({
  front: z.string().trim().min(1).max(1000),
  back: z.string().trim().min(1).max(2000),
  source: z.enum(["manual", "glossary", "ai"]).optional().default("manual"),
  glossaryEntryId: z.string().optional(),
});

export const FlashcardResponseSchema = z.object({
  id: z.string().min(1),
  front: z.string().min(1),
  back: z.string().min(1),
  source: z.enum(["manual", "glossary", "ai"]),
  glossaryEntryId: z.string().nullable(),
  createdAt: z.string().min(1),
});

export const WordSearchResponseSchema = z.object({
  termo: z.string().min(1),
  definicao: z.string().min(1),
  exemplos: z.array(
    z.object({
      texto: z.string(),
      fonte: z.string(),
    }),
  ),
  sinonimos: z.array(z.string()),
  observacao: z.string(),
});

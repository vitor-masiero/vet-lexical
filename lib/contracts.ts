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
  tags: z.array(z.string().trim().min(1).max(40)).optional().default([]),
  note: z.string().trim().optional().default(""),
});

export const GlossaryEntryResponseSchema = z.object({
  id: z.string().min(1),
  term: z.string().min(1),
  definition: z.string().min(1),
  examples: z.array(z.string()),
  synonyms: z.array(z.string()),
  tags: z.array(z.string()).default([]),
  note: z.string().nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const FlashcardCreateSchema = z.object({
  front: z.string().trim().min(1).max(1000),
  back: z.string().trim().min(1).max(2000),
  source: z.enum(["manual", "glossary", "ai"]).optional().default("manual"),
  tags: z.array(z.string().trim().min(1).max(40)).optional().default([]),
  glossaryEntryId: z.string().optional(),
});

export const FlashcardResponseSchema = z.object({
  id: z.string().min(1),
  front: z.string().min(1),
  back: z.string().min(1),
  source: z.enum(["manual", "glossary", "ai"]),
  tags: z.array(z.string()).default([]),
  easeFactor: z.number().default(2.5),
  intervalDays: z.number().int().default(0),
  repetitions: z.number().int().default(0),
  nextReviewAt: z.string().min(1).optional(),
  lastReviewedAt: z.string().nullable().optional(),
  glossaryEntryId: z.string().nullable(),
  createdAt: z.string().min(1),
});

export const FlashcardReviewSchema = z.object({
  known: z.boolean(),
});

export const StudyStatsResponseSchema = z.object({
  dueCount: z.number().int().nonnegative(),
  masteredCount: z.number().int().nonnegative(),
  totalCards: z.number().int().nonnegative(),
  reviewedToday: z.number().int().nonnegative(),
  dailyGoal: z.number().int().positive(),
  streakDays: z.number().int().nonnegative(),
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
  tagsSugeridas: z.array(z.string()).optional().default([]),
});

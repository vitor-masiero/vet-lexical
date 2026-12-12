import { describe, expect, it } from "vitest";
import {
  ErrorResponseSchema,
  FlashcardCreateSchema,
  GlossaryCreateSchema,
  HealthResponseSchema,
} from "@/lib/contracts";

describe("contracts schemas", () => {
  it("validates health response strictly", () => {
    expect(HealthResponseSchema.safeParse({ status: "ok" }).success).toBe(true);
    expect(
      HealthResponseSchema.safeParse({ status: "ok", extra: 1 }).success,
    ).toBe(false);
    expect(
      ErrorResponseSchema.safeParse({ error: "Não autorizado." }).success,
    ).toBe(true);
  });

  it("trims and enforces bounds on glossary and flashcard payloads", () => {
    const glossary = GlossaryCreateSchema.safeParse({
      term: "  Cianose  ",
      definition: " Coloração azulada das mucosas ",
    });
    expect(glossary.success).toBe(true);
    if (glossary.success) {
      expect(glossary.data.term).toBe("Cianose");
      expect(glossary.data.examples).toEqual([]);
    }

    expect(
      GlossaryCreateSchema.safeParse({ term: "   ", definition: "ok" }).success,
    ).toBe(false);
    expect(
      FlashcardCreateSchema.safeParse({
        front: "Pergunta",
        back: "Resposta",
        source: "invalid",
      }).success,
    ).toBe(false);
  });
});

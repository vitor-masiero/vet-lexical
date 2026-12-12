import { describe, expect, it } from "vitest";
import {
  ErrorResponseSchema,
  FlashcardCreateSchema,
  FlashcardResponseSchema,
  GlossaryCreateSchema,
  GlossaryEntryResponseSchema,
  HealthResponseSchema,
  WordSearchResponseSchema,
} from "@/lib/contracts";

describe("contracts schemas", () => {
  it("validates health and error responses strictly", () => {
    expect(HealthResponseSchema.safeParse({ status: "ok" }).success).toBe(true);
    expect(HealthResponseSchema.safeParse({ status: "bad" }).success).toBe(
      false,
    );
    expect(
      HealthResponseSchema.safeParse({ status: "ok", extra: 1 }).success,
    ).toBe(false);

    expect(
      ErrorResponseSchema.safeParse({ error: "Não autorizado." }).success,
    ).toBe(true);
    expect(ErrorResponseSchema.safeParse({ error: "   " }).success).toBe(false);
    expect(
      ErrorResponseSchema.safeParse({ error: "x", extra: true }).success,
    ).toBe(false);
  });

  it("trims and enforces bounds on glossary create and response schemas", () => {
    const glossary = GlossaryCreateSchema.safeParse({
      term: "  Cianose  ",
      definition: " Coloração azulada das mucosas ",
    });
    expect(glossary.success).toBe(true);
    if (glossary.success) {
      expect(glossary.data.term).toBe("Cianose");
      expect(glossary.data.definition).toBe("Coloração azulada das mucosas");
      expect(glossary.data.examples).toEqual([]);
      expect(glossary.data.synonyms).toEqual([]);
      expect(glossary.data.note).toBe("");
    }

    expect(
      GlossaryCreateSchema.safeParse({ term: "   ", definition: "ok" }).success,
    ).toBe(false);
    expect(
      GlossaryCreateSchema.safeParse({
        term: "a".repeat(201),
        definition: "ok",
      }).success,
    ).toBe(false);
    expect(
      GlossaryCreateSchema.safeParse({ term: "ok", definition: "" }).success,
    ).toBe(false);

    expect(
      GlossaryEntryResponseSchema.safeParse({
        id: "g-1",
        term: "Cianose",
        definition: "Coloração azulada",
        examples: ["ex 1"],
        synonyms: ["sin 1"],
        note: null,
        createdAt: "2026-12-12T00:00:00.000Z",
        updatedAt: "2026-12-12T00:00:00.000Z",
      }).success,
    ).toBe(true);
    expect(
      GlossaryEntryResponseSchema.safeParse({
        id: "",
        term: "Cianose",
        definition: "Coloração azulada",
        examples: [],
        synonyms: [],
        note: null,
        createdAt: "2026-12-12T00:00:00.000Z",
        updatedAt: "2026-12-12T00:00:00.000Z",
      }).success,
    ).toBe(false);
    expect(GlossaryEntryResponseSchema.safeParse({}).success).toBe(false);
  });

  it("enforces flashcard create/response schemas and enum variants", () => {
    const defaultSource = FlashcardCreateSchema.parse({
      front: "  Frente  ",
      back: "  Verso  ",
    });
    expect(defaultSource.source).toBe("manual");
    expect(defaultSource.front).toBe("Frente");
    expect(defaultSource.back).toBe("Verso");

    for (const source of ["manual", "glossary", "ai"] as const) {
      expect(
        FlashcardCreateSchema.safeParse({ front: "P", back: "R", source })
          .success,
      ).toBe(true);
      expect(
        FlashcardResponseSchema.safeParse({
          id: "c-1",
          front: "Pergunta longa",
          back: "Resposta longa",
          source,
          glossaryEntryId: source === "glossary" ? "g-1" : null,
          createdAt: "2026-12-12T00:00:00.000Z",
        }).success,
      ).toBe(true);
    }

    expect(
      FlashcardCreateSchema.safeParse({
        front: "a".repeat(1001),
        back: "ok",
      }).success,
    ).toBe(false);
    expect(
      FlashcardCreateSchema.safeParse({
        front: "ok",
        back: "b".repeat(2001),
      }).success,
    ).toBe(false);
    expect(
      FlashcardCreateSchema.safeParse({
        front: "Pergunta",
        back: "Resposta",
        source: "invalid",
      }).success,
    ).toBe(false);
    expect(
      FlashcardResponseSchema.safeParse({
        id: "",
        front: "P",
        back: "R",
        source: "manual",
        glossaryEntryId: null,
        createdAt: "2026-12-12T00:00:00.000Z",
      }).success,
    ).toBe(false);
    expect(FlashcardResponseSchema.safeParse({}).success).toBe(false);
  });

  it("validates word search response contract strictly", () => {
    expect(
      WordSearchResponseSchema.safeParse({
        termo: "Cianose",
        definicao: "Coloração azulada das mucosas.",
        exemplos: [{ texto: "Exemplo clínico", fonte: "Merck" }],
        sinonimos: ["mucosa cianótica"],
        observacao: "",
      }).success,
    ).toBe(true);

    expect(
      WordSearchResponseSchema.safeParse({
        termo: "",
        definicao: "Def",
        exemplos: [],
        sinonimos: [],
        observacao: "",
      }).success,
    ).toBe(false);
    expect(
      WordSearchResponseSchema.safeParse({
        termo: "Cianose",
        definicao: "Def",
        exemplos: [{}],
        sinonimos: [],
        observacao: "",
      }).success,
    ).toBe(false);
    expect(WordSearchResponseSchema.safeParse({}).success).toBe(false);
  });
});

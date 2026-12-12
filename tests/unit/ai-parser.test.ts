import { describe, expect, it } from "vitest";
import {
  extractJson,
  parseGeneratedFlashcards,
  parseWordDefinition,
  stripCodeFences,
} from "@/lib/ai-parser";

describe("ai-parser", () => {
  it("strips markdown code fences cleanly", () => {
    expect(stripCodeFences('```json\n{"a":1}\n```')).toBe('{"a":1}');
    expect(stripCodeFences("```text\nhello\n```")).toBe("hello");
  });

  it("extracts JSON object or array surrounded by prose", () => {
    expect(
      extractJson('Aqui está:\n```json\n{"termo":"Cianose"}\n```\nFim.'),
    ).toBe('{"termo":"Cianose"}');
    expect(extractJson('Resultado: [{"frente":"Q","verso":"A"}] pronto.')).toBe(
      '[{"frente":"Q","verso":"A"}]',
    );
  });

  it("parses valid word definition JSON and falls back cleanly on plain text", () => {
    const parsed = parseWordDefinition(
      '{"termo":"Dispneia","definicao":"Dificuldade respiratória.","exemplos":["Cão com dispneia."],"sinonimos":["falta de ar"],"observacao":""}',
      "dispneia",
    );
    expect(parsed.termo).toBe("Dispneia");
    expect(parsed.exemplos).toEqual([
      { texto: "Cão com dispneia.", fonte: "" },
    ]);

    const fallback = parseWordDefinition("Texto livre sem JSON", "  Anorexia ");
    expect(fallback).toEqual({
      termo: "Anorexia",
      definicao: "Texto livre sem JSON",
      exemplos: [],
      sinonimos: [],
      observacao: "",
    });
  });

  it("parses generated flashcards from array or wrapped object and rejects invalid payloads", () => {
    const fromArray = parseGeneratedFlashcards(
      '[{"frente":" O que é? ","verso":" Definição "}]',
    );
    expect(fromArray).toEqual([{ front: "O que é?", back: "Definição" }]);

    const fromWrapped = parseGeneratedFlashcards(
      '{"flashcards":[{"frente":"P1","verso":"R1"}]}',
    );
    expect(fromWrapped).toEqual([{ front: "P1", back: "R1" }]);

    expect(() => parseGeneratedFlashcards("invalido")).toThrow();
  });
});

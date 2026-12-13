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
    expect(stripCodeFences("  sem cercas  ")).toBe("sem cercas");
  });

  it("extracts JSON object or array surrounded by prose and handles unclosed payloads", () => {
    expect(extractJson('{"a":1}')).toBe('{"a":1}');
    expect(extractJson("[1,2]")).toBe("[1,2]");
    expect(
      extractJson('Aqui está:\n```json\n{"termo":"Cianose"}\n```\nFim.'),
    ).toBe('{"termo":"Cianose"}');
    expect(extractJson('Resultado: [{"frente":"Q","verso":"A"}] pronto.')).toBe(
      '[{"frente":"Q","verso":"A"}]',
    );
    expect(extractJson('{"incompleto": 1')).toBe('{"incompleto": 1');
    expect(extractJson("texto puro")).toBe("texto puro");
  });

  it("parses valid word definition JSON and falls back cleanly on plain text", () => {
    const parsed = parseWordDefinition(
      '{"termo":"  ","definicao":"Dificuldade respiratória.","exemplos":["Cão com dispneia.",{"texto":"Outro exemplo","fonte":"Merck"}],"sinonimos":["falta de ar"],"observacao":"nota"}',
      "  Dispneia  ",
    );
    expect(parsed).toEqual({
      termo: "Dispneia",
      definicao: "Dificuldade respiratória.",
      exemplos: [
        { texto: "Cão com dispneia.", fonte: "" },
        { texto: "Outro exemplo", fonte: "Merck" },
      ],
      sinonimos: ["falta de ar"],
      observacao: "nota",
      tagsSugeridas: [],
    });

    const defaults = parseWordDefinition('{"definicao":"Def"}', "Termo");
    expect(defaults).toEqual({
      termo: "Termo",
      definicao: "Def",
      exemplos: [],
      sinonimos: [],
      observacao: "",
      tagsSugeridas: [],
    });

    const fallback = parseWordDefinition(
      "```markdown\nTexto livre sem JSON\n```",
      "  Anorexia ",
    );
    expect(fallback).toEqual({
      termo: "Anorexia",
      definicao: "Texto livre sem JSON",
      exemplos: [],
      sinonimos: [],
      observacao: "",
      tagsSugeridas: [],
    });
  });

  it("parses generated flashcards from array or wrapped object and rejects invalid payloads", () => {
    const fromArray = parseGeneratedFlashcards(
      '[{"frente":" O que é? ","verso":" Definição "}]',
    );
    expect(fromArray).toEqual([{ front: "O que é?", back: "Definição" }]);

    const fromCards = parseGeneratedFlashcards(
      '{"cards":[{"frente":" P0 ","verso":" R0 "}]}',
    );
    expect(fromCards).toEqual([{ front: "P0", back: "R0" }]);

    const fromWrapped = parseGeneratedFlashcards(
      '{"flashcards":[{"frente":"P1","verso":"R1"}]}',
    );
    expect(fromWrapped).toEqual([{ front: "P1", back: "R1" }]);

    expect(() => parseGeneratedFlashcards("invalido")).toThrow();
    expect(() => parseGeneratedFlashcards("{}")).toThrow();
  });
});

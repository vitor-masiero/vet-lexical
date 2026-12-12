import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  extractJson,
  parseGeneratedFlashcards,
  parseWordDefinition,
  stripCodeFences,
} from "@/lib/ai-parser";
import { FlashcardCreateSchema, GlossaryCreateSchema } from "@/lib/contracts";

const nonEmptyTrimmed = (max: number) =>
  fc
    .string({ minLength: 1, maxLength: max })
    .filter((value) => value.trim().length > 0);

describe("domain property-based invariants", () => {
  it("extractJson round-trips JSON objects wrapped in markdown fences and prose", () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 40 }),
        fc.string({ minLength: 1, maxLength: 80 }),
        (termo, definicao) => {
          const payload = JSON.stringify({ termo, definicao });
          const wrapped = `Prefixo\n\`\`\`json\n${payload}\n\`\`\`\nSufixo`;
          const extracted = extractJson(wrapped);
          expect(JSON.parse(extracted)).toEqual({ termo, definicao });
        },
      ),
      { numRuns: 100 },
    );
  });

  it("stripCodeFences is idempotent", () => {
    fc.assert(
      fc.property(fc.string(), (text) => {
        const once = stripCodeFences(text);
        expect(stripCodeFences(once)).toBe(once);
      }),
      { numRuns: 100 },
    );
  });

  it("parseWordDefinition never throws and falls back with trimmed term on non-JSON prose", () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 1, maxLength: 100 })
          .filter((s) => !s.includes("{") && !s.includes("[")),
        nonEmptyTrimmed(40),
        (raw, term) => {
          const parsed = parseWordDefinition(raw, term);
          expect(parsed.termo).toBe(term.trim());
          expect(Array.isArray(parsed.exemplos)).toBe(true);
          expect(Array.isArray(parsed.sinonimos)).toBe(true);
        },
      ),
      { numRuns: 100 },
    );
  });

  it("parseGeneratedFlashcards trims and preserves count for valid card arrays", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            frente: nonEmptyTrimmed(80),
            verso: nonEmptyTrimmed(120),
          }),
          { minLength: 1, maxLength: 10 },
        ),
        (cards) => {
          const parsed = parseGeneratedFlashcards(JSON.stringify(cards));
          expect(parsed).toHaveLength(cards.length);
          for (let i = 0; i < cards.length; i += 1) {
            expect(parsed[i]?.front).toBe(cards[i]?.frente.trim());
            expect(parsed[i]?.back).toBe(cards[i]?.verso.trim());
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  it("GlossaryCreateSchema and FlashcardCreateSchema reject whitespace-only strings", () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[ \t\n\r]{0,20}$/),
        nonEmptyTrimmed(60),
        (blank, valid) => {
          expect(
            GlossaryCreateSchema.safeParse({ term: blank, definition: valid })
              .success,
          ).toBe(false);
          expect(
            FlashcardCreateSchema.safeParse({ front: blank, back: valid })
              .success,
          ).toBe(false);
        },
      ),
      { numRuns: 100 },
    );
  });
});

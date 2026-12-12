import { expect, test } from "@playwright/test";
import {
  ErrorResponseSchema,
  FlashcardResponseSchema,
  GlossaryEntryResponseSchema,
  HealthResponseSchema,
  WordSearchResponseSchema,
} from "../../lib/contracts";

const SEED_EMAIL = process.env.SEED_EMAIL ?? "test@vetlexical.local";
const SEED_PASSWORD = process.env.SEED_PASSWORD ?? "VetLexical123!";

test("GET /api/health conforms to strict health contract", async ({
  request,
}) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect(HealthResponseSchema.safeParse(await response.json()).success).toBe(
    true,
  );
});

test("protected endpoints reject unauthenticated requests with 401 error contract", async ({
  request,
}) => {
  for (const call of [
    () => request.get("/api/glossary"),
    () => request.post("/api/glossary", { data: {} }),
    () => request.get("/api/flashcards"),
    () => request.post("/api/words/search", { data: { term: "cianose" } }),
  ]) {
    const res = await call();
    expect(res.status()).toBe(401);
    expect(ErrorResponseSchema.safeParse(await res.json()).success).toBe(true);
  }
});

test("auth, glossary, AI word search, and flashcard routes obey 2xx and 4xx contracts", async ({
  request,
}) => {
  const badLogin = await request.post("/api/auth/login", {
    data: { email: "not-an-email", password: "" },
  });
  expect(badLogin.status()).toBe(400);
  expect(ErrorResponseSchema.safeParse(await badLogin.json()).success).toBe(
    true,
  );

  const wrongPassword = await request.post("/api/auth/login", {
    data: { email: SEED_EMAIL, password: "wrong-password" },
  });
  expect(wrongPassword.status()).toBe(401);
  expect(
    ErrorResponseSchema.safeParse(await wrongPassword.json()).success,
  ).toBe(true);

  const login = await request.post("/api/auth/login", {
    data: { email: SEED_EMAIL, password: SEED_PASSWORD },
  });
  expect(login.status()).toBe(200);

  // Word search contract (mocked deterministically in test env)
  const searchBad = await request.post("/api/words/search", {
    data: { term: "   " },
  });
  expect(searchBad.status()).toBe(400);
  expect(ErrorResponseSchema.safeParse(await searchBad.json()).success).toBe(
    true,
  );

  const searchOk = await request.post("/api/words/search", {
    data: { term: "Cianose" },
  });
  expect(searchOk.status()).toBe(200);
  expect(
    WordSearchResponseSchema.safeParse(await searchOk.json()).success,
  ).toBe(true);

  // Glossary CRUD + 400/404 contracts
  const badGlossary = await request.post("/api/glossary", {
    data: { term: "" },
  });
  expect(badGlossary.status()).toBe(400);
  expect(ErrorResponseSchema.safeParse(await badGlossary.json()).success).toBe(
    true,
  );

  const createdGlossary = await request.post("/api/glossary", {
    data: {
      term: "Cianose",
      definition: "Coloração azulada das mucosas por hipóxia.",
      examples: ["Paciente apresentou cianose discreta."],
      synonyms: ["mucosa cianótica"],
      note: "Avaliar oxigenação.",
    },
  });
  expect(createdGlossary.status()).toBe(201);
  const glossaryJson = GlossaryEntryResponseSchema.parse(
    await createdGlossary.json(),
  );

  const missingGlossary = await request.delete("/api/glossary/non-existent-id");
  expect(missingGlossary.status()).toBe(404);
  expect(
    ErrorResponseSchema.safeParse(await missingGlossary.json()).success,
  ).toBe(true);

  // Flashcards from glossary + generate + bulk + delete contracts
  const fromGlossary = await request.post(
    `/api/flashcards/from-glossary/${glossaryJson.id}`,
  );
  expect(fromGlossary.status()).toBe(201);
  const card = FlashcardResponseSchema.parse(await fromGlossary.json());

  const delCard = await request.delete(`/api/flashcards/${card.id}`);
  expect(delCard.status()).toBe(200);

  const missingCard = await request.delete(`/api/flashcards/${card.id}`);
  expect(missingCard.status()).toBe(404);
  expect(ErrorResponseSchema.safeParse(await missingCard.json()).success).toBe(
    true,
  );
});

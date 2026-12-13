import { expect, test } from "@playwright/test";

const SEED_EMAIL = process.env.SEED_EMAIL ?? "test@vetlexical.local";
const SEED_PASSWORD = process.env.SEED_PASSWORD ?? "VetLexical123!";

test("authenticated user searches term, saves to glossary, creates and studies flashcard", async ({
  page,
}) => {
  await page.goto("/buscar");
  await expect(page).toHaveURL(/\/login$/);

  await page.getByLabel("E-mail").fill(SEED_EMAIL);
  await page.getByLabel("Senha").fill(SEED_PASSWORD);
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page).toHaveURL(/\/buscar$/);
  await page
    .getByPlaceholder("Digite uma palavra (ex.: cianose)")
    .fill("Cianose");
  await page.getByRole("button", { name: "Pesquisar" }).click();

  await expect(page.getByText("Definição com IA")).toBeVisible();
  await expect(page.getByRole("button", { name: /Semiologia/ })).toBeVisible();
  await page.getByRole("button", { name: "Salvar no glossário" }).click();
  await expect(
    page.getByRole("button", { name: "Salvo no glossário" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Glossário", exact: true }).click();
  await expect(page).toHaveURL(/\/glossario$/);
  await expect(page.getByText("Cianose").first()).toBeVisible();
  await page.getByRole("button", { name: "Semiologia", exact: true }).click();
  await expect(page.getByText("Cianose").first()).toBeVisible();

  await page.getByRole("link", { name: "Flashcards", exact: true }).click();
  await expect(page).toHaveURL(/\/flashcards$/);
  await expect(page.getByLabel("Painel de progresso")).toBeVisible();
  await page.getByRole("tab", { name: "Criar", exact: true }).click();
  await page
    .getByPlaceholder("Frente — pergunta, frase ou palavra")
    .fill("O que é cianose?");
  await page
    .getByPlaceholder("Verso — resposta")
    .fill("Coloração azulada das mucosas.");
  await page.getByRole("button", { name: "Adicionar card" }).click();
  await expect(page.getByText("Flashcard criado!")).toBeVisible();

  await page.getByRole("tab", { name: "Estudar", exact: true }).click();
  await expect(page.getByText("O que é cianose?")).toBeVisible();
  await page.getByRole("button", { name: "Ver a resposta" }).click();
  await expect(page.getByText("Coloração azulada das mucosas.")).toBeVisible();
  await page.getByRole("button", { name: "Sei", exact: true }).click();
  await expect(page.getByText("Sessão concluída!")).toBeVisible();
});

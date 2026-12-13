import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const apiDir = join(root, "app", "api");
const docsPath = join(root, "docs", "api-contracts.md");
const contractTestPath = join(
  root,
  "tests",
  "contract",
  "api.contract.spec.ts",
);

function findRouteFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...findRouteFiles(full));
    } else if (entry === "route.ts") {
      results.push(full);
    }
  }
  return results;
}

function toApiRoutePath(filePath) {
  const rel = relative(apiDir, dirname(filePath)).replaceAll("\\", "/");
  return rel ? `/api/${rel}` : "/api";
}

function routeMatchesFile(routePath, content) {
  if (content.includes(routePath)) return true;
  // Permite correspondência de rotas dinâmicas como /api/glossary/${id} ou /api/flashcards/${card.id}/review
  const regexPattern = routePath
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\\\[[^\]]+\\\]/g, "[^`\"'\\s/]+");
  return new RegExp(regexPattern).test(content);
}

const docs = readFileSync(docsPath, "utf8");
const contractTests = readFileSync(contractTestPath, "utf8");

const routes = findRouteFiles(apiDir).map(toApiRoutePath).sort();
const failures = [];

for (const route of routes) {
  if (!docs.includes(route)) {
    failures.push(`Rota sem documentação em docs/api-contracts.md: ${route}`);
  }
  if (!routeMatchesFile(route, contractTests)) {
    failures.push(
      `Rota sem cobertura em tests/contract/api.contract.spec.ts: ${route}`,
    );
  }
}

if (failures.length > 0) {
  console.error("Falha no gate de contratos de API:");
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
}

console.log(
  `API contract gate OK: ${routes.length} rotas documentadas e cobertas.`,
);

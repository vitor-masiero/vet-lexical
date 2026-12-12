import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, openSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const port = process.env.TEST_PORT ?? "3102";
const dbUser = "postgres";
const dbPass = "vet_test_password";
const dbUrl =
  process.env.DATABASE_URL ??
  `postgresql://${dbUser}:${dbPass}@127.0.0.1:5439/vet_lexical_test`;

const env = {
  ...process.env,
  DATABASE_URL: dbUrl,
  AUTH_SECRET:
    process.env.AUTH_SECRET ?? "vet-lexical-ephemeral-test-secret-key",
  SEED_EMAIL: process.env.SEED_EMAIL ?? "test@vetlexical.local",
  SEED_PASSWORD: process.env.SEED_PASSWORD ?? "VetLexical123!",
  VET_LEXICAL_AI_MOCK: "true",
  ALLOW_INSECURE_COOKIES: "true",
  ...(!process.env.DOCKER_HOST && existsSync("/var/run/docker.sock")
    ? { DOCKER_HOST: "unix:///var/run/docker.sock" }
    : {}),
};

execFileSync(
  "docker",
  ["compose", "-f", "docker-compose.test.yml", "up", "-d", "--wait"],
  { cwd: root, env, stdio: "inherit" },
);

execFileSync("pnpm", ["exec", "prisma", "db", "push", "--accept-data-loss"], {
  cwd: root,
  env,
  stdio: "inherit",
});

execFileSync("pnpm", ["db:reset"], { cwd: root, env, stdio: "inherit" });

if (!existsSync(join(root, ".next", "BUILD_ID"))) {
  execFileSync("pnpm", ["build"], { cwd: root, env, stdio: "inherit" });
}

const workDir = join(root, ".workstation");
mkdirSync(workDir, { recursive: true });
const logFd = openSync(join(workDir, "test-server.log"), "w");

const child = spawn(
  "pnpm",
  ["exec", "next", "start", "-H", "0.0.0.0", "-p", port],
  {
    cwd: root,
    env,
    detached: true,
    stdio: ["ignore", logFd, logFd],
  },
);
child.unref();

if (!child.pid) {
  throw new Error("Failed to start Next.js test server");
}
writeFileSync(join(workDir, "test-server.pid"), String(child.pid));
console.log(`Started test server PID ${child.pid} on port ${port}`);

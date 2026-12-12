import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pidFile = join(root, ".workstation", "test-server.pid");

if (existsSync(pidFile)) {
  const pid = Number.parseInt(readFileSync(pidFile, "utf8").trim(), 10);
  if (Number.isFinite(pid)) {
    try {
      process.kill(-pid, "SIGTERM");
    } catch {
      try {
        process.kill(pid, "SIGTERM");
      } catch {
        // Server already exited.
      }
    }
  }
  rmSync(pidFile, { force: true });
}

const env = {
  ...process.env,
  ...(!process.env.DOCKER_HOST && existsSync("/var/run/docker.sock")
    ? { DOCKER_HOST: "unix:///var/run/docker.sock" }
    : {}),
};

execFileSync(
  "docker",
  ["compose", "-f", "docker-compose.test.yml", "down", "-v"],
  { cwd: root, env, stdio: "inherit" },
);

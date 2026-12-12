const url = process.env.READINESS_URL ?? "http://127.0.0.1:3102/api/health";
const timeoutMs = Number.parseInt(
  process.env.READINESS_TIMEOUT_MS ?? "60000",
  10,
);
const deadline = Date.now() + timeoutMs;

while (Date.now() < deadline) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
    if (response.ok) {
      const body = await response.json();
      if (body.status === "ok") {
        console.log(`Ready: ${url}`);
        process.exit(0);
      }
    }
  } catch {
    // Server still booting.
  }

  await new Promise((resolve) => setTimeout(resolve, 500));
}

console.error(`Application did not become ready within ${timeoutMs}ms: ${url}`);
process.exit(1);

import { expect, test } from "@playwright/test";

const SEED_EMAIL = process.env.SEED_EMAIL ?? "test@vetlexical.local";
const SEED_PASSWORD = process.env.SEED_PASSWORD ?? "VetLexical123!";

test("health endpoint reports ok and auth state tracks login/logout", async ({
  request,
}) => {
  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toEqual({ status: "ok" });

  const anonMe = await request.get("/api/auth/me");
  expect(anonMe.status()).toBe(200);
  expect(await anonMe.json()).toEqual({ authenticated: false });

  const login = await request.post("/api/auth/login", {
    data: { email: SEED_EMAIL, password: SEED_PASSWORD },
  });
  expect(login.status()).toBe(200);
  expect(await login.json()).toEqual({ ok: true });

  const authMe = await request.get("/api/auth/me");
  expect(authMe.status()).toBe(200);
  expect(await authMe.json()).toEqual({ authenticated: true });

  const logout = await request.post("/api/auth/logout");
  expect(logout.status()).toBe(200);
  const afterLogout = await request.get("/api/auth/me");
  expect(await afterLogout.json()).toEqual({ authenticated: false });
});

import { describe, expect, it } from "vitest";
import {
  calculateNextReview,
  calculateStudyStats,
  normalizeTags,
} from "@/lib/srs";

describe("SRS (SM-2 binário)", () => {
  it("agenda intervalos crescentes quando o usuário acerta", () => {
    const now = new Date("2026-12-13T12:00:00.000Z");

    const r1 = calculateNextReview(
      { easeFactor: 2.5, intervalDays: 0, repetitions: 0 },
      true,
      now,
    );
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);
    expect(r1.easeFactor).toBe(2.55);

    const r2 = calculateNextReview(r1, true, now);
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(3);

    const r3 = calculateNextReview(r2, true, now);
    expect(r3.repetitions).toBe(3);
    expect(r3.intervalDays).toBeGreaterThanOrEqual(7);
  });

  it("reseta repetições e reduz easeFactor com piso 1.3 ao errar", () => {
    const now = new Date("2026-12-13T12:00:00.000Z");
    const r = calculateNextReview(
      { easeFactor: 1.4, intervalDays: 10, repetitions: 4 },
      false,
      now,
    );
    expect(r.repetitions).toBe(0);
    expect(r.intervalDays).toBe(1);
    expect(r.easeFactor).toBe(1.3);
    expect(r.nextReviewAt.toISOString()).toBe("2026-12-14T12:00:00.000Z");
  });

  it("calcula estatísticas de progresso, streak e cards pendentes", () => {
    const now = new Date("2026-12-13T15:00:00.000Z");
    const cards = [
      { nextReviewAt: new Date("2026-12-12T10:00:00.000Z"), repetitions: 0 },
      { nextReviewAt: new Date("2026-12-13T14:00:00.000Z"), repetitions: 2 },
      { nextReviewAt: new Date("2026-12-15T10:00:00.000Z"), repetitions: 3 },
    ];
    const logs = [
      { reviewedAt: new Date("2026-12-13T10:00:00.000Z") },
      { reviewedAt: new Date("2026-12-13T11:00:00.000Z") },
      { reviewedAt: new Date("2026-12-12T18:00:00.000Z") },
      { reviewedAt: new Date("2026-12-11T09:00:00.000Z") },
    ];

    const stats = calculateStudyStats(cards, logs, now, 10);
    expect(stats.dueCount).toBe(2);
    expect(stats.masteredCount).toBe(2);
    expect(stats.totalCards).toBe(3);
    expect(stats.reviewedToday).toBe(2);
    expect(stats.streakDays).toBe(3);
    expect(stats.dailyGoal).toBe(10);
  });

  it("normaliza tags removendo vazios e duplicadas sem perder capitalização", () => {
    expect(
      normalizeTags([
        " Semiologia ",
        "semiologia",
        "",
        "Anatomia",
        "Anatomia ",
      ]),
    ).toEqual(["Semiologia", "Anatomia"]);
  });
});

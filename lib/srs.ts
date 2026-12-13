export interface SrsState {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
}

export interface SrsResult extends SrsState {
  nextReviewAt: Date;
  lastReviewedAt: Date;
}

export interface StudyStats {
  dueCount: number;
  masteredCount: number;
  totalCards: number;
  reviewedToday: number;
  dailyGoal: number;
  streakDays: number;
}

const MS_PER_DAY = 86_400_000;
const MIN_EASE_FACTOR = 1.3;
const MAX_EASE_FACTOR = 2.8;

/**
 * Calcula o próximo estado de repetição espaçada (SM-2 adaptado para 2 botões:
 * "Revisar" = known: false, "Acertei" = known: true).
 */
export function calculateNextReview(
  state: SrsState,
  known: boolean,
  now: Date = new Date(),
): SrsResult {
  const currentEase = Number.isFinite(state.easeFactor)
    ? state.easeFactor
    : 2.5;
  const currentReps = Math.max(0, Math.floor(state.repetitions));
  const currentInterval = Math.max(0, Math.floor(state.intervalDays));

  if (!known) {
    const easeFactor = Math.max(
      MIN_EASE_FACTOR,
      Number((currentEase - 0.2).toFixed(2)),
    );
    const intervalDays = 1;
    return {
      easeFactor,
      intervalDays,
      repetitions: 0,
      lastReviewedAt: now,
      nextReviewAt: new Date(now.getTime() + intervalDays * MS_PER_DAY),
    };
  }

  const repetitions = currentReps + 1;
  let intervalDays: number;
  if (currentReps === 0) {
    intervalDays = 1;
  } else if (currentReps === 1) {
    intervalDays = 3;
  } else {
    intervalDays = Math.max(
      currentInterval + 1,
      Math.round(currentInterval * currentEase),
    );
  }

  const easeFactor = Math.min(
    MAX_EASE_FACTOR,
    Number((currentEase + 0.05).toFixed(2)),
  );

  return {
    easeFactor,
    intervalDays,
    repetitions,
    lastReviewedAt: now,
    nextReviewAt: new Date(now.getTime() + intervalDays * MS_PER_DAY),
  };
}

function toDayKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function calculateStudyStats(
  cards: ReadonlyArray<{ nextReviewAt: Date; repetitions: number }>,
  logs: ReadonlyArray<{ reviewedAt: Date }>,
  now: Date = new Date(),
  dailyGoal = 10,
): StudyStats {
  const dueCount = cards.filter(
    (c) => c.nextReviewAt.getTime() <= now.getTime(),
  ).length;
  const masteredCount = cards.filter((c) => c.repetitions >= 2).length;

  const todayKey = toDayKey(now);
  const logDays = new Set<string>();
  let reviewedToday = 0;

  for (const log of logs) {
    const key = toDayKey(log.reviewedAt);
    logDays.add(key);
    if (key === todayKey) {
      reviewedToday++;
    }
  }

  let streakDays = 0;
  let cursor = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );

  // Se ainda não estudou hoje, mantém a sequência ativa a partir de ontem.
  if (!logDays.has(toDayKey(cursor))) {
    cursor = new Date(cursor.getTime() - MS_PER_DAY);
  }

  while (logDays.has(toDayKey(cursor))) {
    streakDays++;
    cursor = new Date(cursor.getTime() - MS_PER_DAY);
  }

  return {
    dueCount,
    masteredCount,
    totalCards: cards.length,
    reviewedToday,
    dailyGoal,
    streakDays,
  };
}

export function normalizeTags(tags: ReadonlyArray<string>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }
  return result.slice(0, 8);
}

"use client";

import type { StudyStats } from "@/lib/types";

interface ProgressPanelProps {
  stats: StudyStats;
}

export function ProgressPanel({ stats }: ProgressPanelProps) {
  const goalPct = Math.min(
    100,
    Math.round((stats.reviewedToday / Math.max(1, stats.dailyGoal)) * 100),
  );
  const masteryPct =
    stats.totalCards > 0
      ? Math.round((stats.masteredCount / stats.totalCards) * 100)
      : 0;

  return (
    <section
      aria-label="Painel de progresso"
      className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
    >
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Para hoje
        </p>
        <p className="mt-1 text-2xl font-bold text-rose-600 dark:text-rose-400">
          {stats.dueCount}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {stats.dueCount === 1 ? "card pendente" : "cards pendentes"}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Meta diária
        </p>
        <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">
          {stats.reviewedToday}
          <span className="text-sm font-medium text-slate-400">
            /{stats.dailyGoal}
          </span>
        </p>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-rose-500 transition-all duration-300"
            style={{ width: `${goalPct}%` }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Sequência
        </p>
        <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
          {stats.streakDays}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {stats.streakDays === 1 ? "dia seguido" : "dias seguidos"}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Dominados
        </p>
        <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
          {masteryPct}%
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {stats.masteredCount} de {stats.totalCards} cards
        </p>
      </div>
    </section>
  );
}

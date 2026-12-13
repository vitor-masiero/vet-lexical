import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { calculateStudyStats } from "@/lib/srs";

export const dynamic = "force-dynamic";

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const since = new Date(Date.now() - 60 * 86_400_000);

  const [cards, logs] = await Promise.all([
    prisma.flashcard.findMany({
      select: { nextReviewAt: true, repetitions: true },
    }),
    prisma.studyReviewLog.findMany({
      where: { reviewedAt: { gte: since } },
      select: { reviewedAt: true },
    }),
  ]);

  return NextResponse.json(calculateStudyStats(cards, logs));
}

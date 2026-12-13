import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { FlashcardReviewSchema } from "@/lib/contracts";
import { calculateNextReview } from "@/lib/srs";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  const parsed = FlashcardReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Informe o resultado da revisão (known)." },
      { status: 400 },
    );
  }

  const existing = await prisma.flashcard.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Card não encontrado." },
      { status: 404 },
    );
  }

  const next = calculateNextReview(
    {
      easeFactor: existing.easeFactor,
      intervalDays: existing.intervalDays,
      repetitions: existing.repetitions,
    },
    parsed.data.known,
  );

  const [updated] = await prisma.$transaction([
    prisma.flashcard.update({
      where: { id },
      data: {
        easeFactor: next.easeFactor,
        intervalDays: next.intervalDays,
        repetitions: next.repetitions,
        nextReviewAt: next.nextReviewAt,
        lastReviewedAt: next.lastReviewedAt,
      },
    }),
    prisma.studyReviewLog.create({
      data: {
        flashcardId: id,
        known: parsed.data.known,
        intervalDays: next.intervalDays,
        reviewedAt: next.lastReviewedAt,
      },
    }),
  ]);

  return NextResponse.json(updated);
}

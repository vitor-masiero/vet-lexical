import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { FlashcardCreateSchema } from "@/lib/contracts";
import { normalizeTags } from "@/lib/srs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const dueOnly = searchParams.get("due") === "true";
  const tag = searchParams.get("tag")?.trim() ?? "";

  const cards = await prisma.flashcard.findMany({
    where: {
      ...(dueOnly ? { nextReviewAt: { lte: new Date() } } : {}),
      ...(tag ? { tags: { has: tag } } : {}),
    },
    orderBy: dueOnly
      ? [{ nextReviewAt: "asc" }, { createdAt: "desc" }]
      : { createdAt: "desc" },
  });

  return NextResponse.json(cards);
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  const parsed = FlashcardCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Frente e verso são obrigatórios." },
      { status: 400 },
    );
  }

  const card = await prisma.flashcard.create({
    data: {
      front: parsed.data.front,
      back: parsed.data.back,
      source: parsed.data.source,
      tags: normalizeTags(parsed.data.tags),
      glossaryEntryId: parsed.data.glossaryEntryId ?? null,
    },
  });

  return NextResponse.json(card, { status: 201 });
}

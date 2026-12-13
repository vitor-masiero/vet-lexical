import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { GlossaryCreateSchema } from "@/lib/contracts";
import { normalizeTags } from "@/lib/srs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const tag = searchParams.get("tag")?.trim() ?? "";

  const entries = await prisma.glossaryEntry.findMany({
    where: {
      ...(q
        ? {
            OR: [
              { term: { contains: q, mode: "insensitive" } },
              { definition: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(tag ? { tags: { has: tag } } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(entries);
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

  const parsed = GlossaryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Termo e definição são obrigatórios." },
      { status: 400 },
    );
  }

  const entry = await prisma.glossaryEntry.create({
    data: {
      term: parsed.data.term,
      definition: parsed.data.definition,
      examples: parsed.data.examples,
      synonyms: parsed.data.synonyms,
      tags: normalizeTags(parsed.data.tags),
      note: parsed.data.note || null,
    },
  });

  return NextResponse.json(entry, { status: 201 });
}

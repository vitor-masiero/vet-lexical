import "dotenv/config";
import { hash } from "bcryptjs";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://postgres:vet_test_password@127.0.0.1:5439/vet_lexical_test";
const email = process.env.SEED_EMAIL ?? "test@vetlexical.local";
const password = process.env.SEED_PASSWORD ?? "VetLexical123!";

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "Flashcard", "GlossaryEntry", "User" RESTART IDENTITY CASCADE',
  );
  const passwordHash = await hash(password, 10);
  await prisma.user.create({
    data: { email, passwordHash },
  });
}

main()
  .catch((error) => {
    console.error("Failed to reset test database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

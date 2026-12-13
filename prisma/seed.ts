import "dotenv/config";
import { hash } from "bcryptjs";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL!;
const isLocal =
  (connectionString.includes("127.0.0.1") ||
    connectionString.includes("localhost")) &&
  !connectionString.includes("neon.tech");

const prisma = isLocal
  ? new PrismaClient({
      adapter: new PrismaPg(new Pool({ connectionString })),
    })
  : new PrismaClient({
      adapter: new PrismaNeon({ connectionString }),
    });

async function main() {
  const email = process.env.SEED_EMAIL;
  const password = process.env.SEED_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Defina SEED_EMAIL e SEED_PASSWORD no .env para criar a conta de acesso.",
    );
  }

  const passwordHash = await hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });

  console.log(`✔ Usuário "${email}" criado/atualizado com sucesso.`);
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

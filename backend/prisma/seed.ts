import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const WORK_TYPES: { name: string; unit: string }[] = [
  { name: "Кладка перегородок", unit: "м³" },
  { name: "Монтаж опалубки", unit: "м²" },
  { name: "Заливка бетона", unit: "м³" },
  { name: "Армирование", unit: "т" },
  { name: "Штукатурные работы", unit: "м²" },
  { name: "Устройство кровли", unit: "м²" },
  { name: "Устройство стяжки пола", unit: "м²" },
  { name: "Демонтаж конструкций", unit: "м³" },
  { name: "Земляные работы", unit: "м³" },
  { name: "Монтаж металлоконструкций", unit: "т" },
];

async function main() {
  for (const wt of WORK_TYPES) {
    await prisma.workType.upsert({
      where: { name: wt.name },
      update: { unit: wt.unit },
      create: wt,
    });
  }
  const count = await prisma.workType.count();
  console.log(`Seed complete. WorkType count: ${count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

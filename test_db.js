const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const eq = await prisma.equipment.findFirst();
  console.log("Before:", eq);
  if (!eq) return;

  const updated = await prisma.equipment.update({
    where: { id: eq.id },
    data: { description: "Updated description " + Date.now() }
  });
  console.log("After:", updated);
}
main().catch(console.error).finally(() => prisma.$disconnect());

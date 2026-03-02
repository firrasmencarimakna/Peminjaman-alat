import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 10);
  const petugasPassword = await bcrypt.hash("petugas123", 10);
  const peminjamPassword = await bcrypt.hash("peminjam123", 10);

  // 1. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@mail.com" },
    update: {},
    create: {
      email: "admin@mail.com",
      name: "Super Admin",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  // 2. Create Petugas
  const petugas = await prisma.user.upsert({
    where: { email: "petugas@mail.com" },
    update: {},
    create: {
      email: "petugas@mail.com",
      name: "Petugas Lapangan",
      password: petugasPassword,
      role: "PETUGAS",
    },
  });

  // 3. Create Peminjam
  const peminjam = await prisma.user.upsert({
    where: { email: "peminjam@mail.com" },
    update: {},
    create: {
      email: "peminjam@mail.com",
      name: "Budi Peminjam",
      password: peminjamPassword,
      role: "PEMINJAM",
    },
  });

  console.log({ admin, petugas, peminjam });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
